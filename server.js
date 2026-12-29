const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// In-memory game state for real-time multiplayer
let onlinePlayers = {};
let maintenanceMode = false;
let worldRaidBoss = { hp: 50000, maxHp: 50000, lastAttacker: '없음' };
let worldChat = [];

const fpsQueue = [];
const fpsRooms = new Map();
const fpsRoomBySocket = new Map();
const fpsOnlineByNickname = new Map();
const fpsInvites = new Map();
const mafiaRooms = new Map();
const stealArena = { spawns: [], players: new Map() };
const fpsMaps = {
  arena: ['1111111111111111','1000000000000001','1020000100003001','1000000100000001','1001100000110001','1000000000000001','1000030002000001','1000000000000001','1000001100000001','1000000000000001','1002000000300001','1000000000000001','1000110001100001','1000000000000001','1000000000000001','1111111111111111'],
  crossroads: ['1111111111111111','1000000000000001','1001100000000001','1001100000000001','1000000000000001','1111100000111111','1111100000111111','1000000000000001','1000000000000001','1111100000111111','1111100000111111','1000000000000001','1001100000000001','1001100000000001','1000000000000001','1111111111111111'],
  station: ['1111111111111111','1000000000000001','1000001100000001','1000001100000001','1000000000000001','1110000000000111','1000000000000001','1000110000110001','1000110000110001','1000000000000001','1110000000000111','1000000000000001','1000001100000001','1000001100000001','1000000000000001','1111111111111111']
};
const adminPasswords = new Set(String(process.env.ADMIN_PASSWORDS || '').split(',').map(value => value.trim()).filter(Boolean));
const adminAnnouncements = [];
function fpsWall(x, y, mapId = 'arena') {
  const fpsMap = fpsMaps[mapId] || fpsMaps.arena;
  const mx = Math.floor(x), my = Math.floor(y);
  return mx < 0 || my < 0 || mx >= 16 || my >= 16 || fpsMap[my][mx] !== '0';
}
function fpsRayClear(x, y, angle, distance, mapId = 'arena') {
  for (let d = 0.12; d < distance; d += 0.08) {
    if (fpsWall(x + Math.cos(angle) * d, y + Math.sin(angle) * d, mapId)) return false;
  }
  return true;
}
function leaveFpsRoom(socket, reason = 'opponent_left') {
  const roomId = fpsRoomBySocket.get(socket.id);
  if (!roomId) return;
  const room = fpsRooms.get(roomId);
  fpsRoomBySocket.delete(socket.id);
  if (!room) return;
  const other = room.players.find(p => p.id !== socket.id);
  if (other && !room.matchFinished) {
    io.to(other.id).emit('fps:opponent-left', { reason });
    fpsRoomBySocket.delete(other.id);
  }
  room.players.forEach(p => io.sockets.sockets.get(p.id)?.leave(roomId));
  fpsRooms.delete(roomId);
}
function mafiaPublicState(room, message = '') {
  return { roomId: room.id, hostId: room.hostId, phase: room.phase, round: room.round, deadline: room.deadline, message, players: room.players.map(p => ({ id: p.id, nickname: p.nickname, alive: p.alive })) };
}
function mafiaBroadcast(room, message = '') { const state = mafiaPublicState(room, message); for (const p of room.players) io.to(p.id).emit('mafia:state', { ...state, selfId: p.id }); }
function mafiaCheckWin(room) {
  const alive = room.players.filter(p => p.alive), mafia = alive.filter(p => p.role === 'mafia').length, crew = alive.length - mafia;
  if (mafia === 0 || mafia >= crew) {
    room.phase = 'finished'; clearTimeout(room.timer); room.deadline = 0;
    io.to(room.id).emit('mafia:result', { winner: mafia === 0 ? 'crew' : 'mafia', players: room.players.map(p => ({ id: p.id, nickname: p.nickname, alive: p.alive, role: p.role })) });
    mafiaBroadcast(room, mafia === 0 ? '마피아가 모두 색출됐어.' : '마피아 수가 시민 수 이상이 됐어.');
    return true;
  }
  return false;
}
function mafiaBeginDiscussion(room, message) {
  if (room.phase === 'finished') return;
  clearTimeout(room.timer); room.phase = 'discussion'; room.votes = new Map(); room.deadline = Date.now() + 35000;
  mafiaBroadcast(room, message || '회의 시간! 의심되는 사람에게 투표해.');
  room.timer = setTimeout(() => mafiaResolveVote(room), 35000);
}
function mafiaResolveVote(room) {
  if (!room || room.phase !== 'discussion') return;
  clearTimeout(room.timer); const tally = new Map();
  for (const target of room.votes.values()) if (target && target !== 'skip') tally.set(target, (tally.get(target) || 0) + 1);
  const ranked = [...tally.entries()].sort((a,b) => b[1] - a[1]), tied = ranked.length > 1 && ranked[0][1] === ranked[1][1];
  const expelled = ranked.length && !tied ? room.players.find(p => p.id === ranked[0][0] && p.alive) : null;
  if (expelled) expelled.alive = false;
  io.to(room.id).emit('mafia:vote-result', { expelled: expelled ? { id: expelled.id, nickname: expelled.nickname, role: expelled.role } : null, message: expelled ? `${expelled.nickname} 퇴출 · 역할 ${expelled.role === 'mafia' ? '마피아' : '시민'}` : '표가 같거나 스킵이 많아 아무도 퇴출되지 않았어.' });
  if (mafiaCheckWin(room)) return;
  room.round++; room.phase = 'task'; room.votes = new Map(); room.deadline = Date.now() + 60000;
  mafiaBroadcast(room, '새 라운드 시작! 마피아는 기회를 노리고 시민은 수상한 행동을 살펴봐.');
  room.timer = setTimeout(() => mafiaBeginDiscussion(room, '라운드가 끝났어. 회의하고 투표해.'), 60000);
}
function mafiaLeave(socket) {
  const roomId = socket.data.mafiaRoom; if (!roomId) return;
  const room = mafiaRooms.get(roomId); socket.data.mafiaRoom = null; socket.leave(roomId);
  if (!room) return;
  room.players = room.players.filter(p => p.id !== socket.id); room.votes.delete(socket.id);
  if (!room.players.length) { clearTimeout(room.timer); mafiaRooms.delete(roomId); io.emit('mafia:rooms', [...mafiaRooms.values()].filter(r => r.phase === 'lobby').map(r => ({ id: r.id, host: r.players[0]?.nickname, count: r.players.length }))); return; }
  if (room.hostId === socket.id) room.hostId = room.players[0].id;
  if (room.phase !== 'lobby') { const player = room.players.find(p => p.id === socket.id); if (player) player.alive = false; }
  mafiaBroadcast(room, '플레이어가 방을 나갔어.'); mafiaCheckWin(room);
  io.emit('mafia:rooms', [...mafiaRooms.values()].filter(r => r.phase === 'lobby').map(r => ({ id: r.id, host: r.players[0]?.nickname, count: r.players.length })));
}
function createFpsRoom(first, second, mapId = 'arena') {
  mapId = fpsMaps[mapId] ? mapId : 'arena';
  const roomId = `fps_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const players = [{ ...first, slot: 0 }, { ...second, slot: 1 }];
  const room = { id: roomId, mapId, players, score: [0, 0], round: 1, hp: [100, 100], positions: [null, null], lastFire: [0, 0], ready: new Set(), finished: false, matchFinished: false };
  fpsRooms.set(roomId, room);
  players.forEach(p => { fpsRoomBySocket.set(p.id, roomId); io.sockets.sockets.get(p.id)?.join(roomId); });
  players.forEach(p => io.to(p.id).emit('fps:matched', { roomId, mapId, slot: p.slot, opponentNickname: players[1 - p.slot].nickname, score: room.score, round: room.round }));
  return room;
}
function broadcastStealState() {
  const players = [...stealArena.players.values()].map(p => ({ id: p.id, nickname: p.nickname, carryingId: p.carryingId, progress: p.progress, shielding: p.shielding }));
  io.to('steal-arena').emit('steal:state', { spawns: stealArena.spawns, players });
}
function finishStealCarry(player) {
  const spawn = stealArena.spawns.find(item => item.id === player.carryingId);
  if (!spawn) { player.carryingId = null; player.progress = 0; return; }
  const weapon = { ...spawn };
  stealArena.spawns = stealArena.spawns.filter(item => item.id !== spawn.id);
  player.carryingId = null; player.progress = 0; player.shielding = false;
  io.to(player.id).emit('steal:won', { weapon });
  broadcastStealState();
}
setInterval(() => {
  let changed = false;
  for (const player of stealArena.players.values()) {
    if (!player.carryingId) continue;
    player.progress = Math.min(100, player.progress + 9);
    const spawn = stealArena.spawns.find(item => item.id === player.carryingId);
    if (spawn) spawn.carrierProgress = player.progress;
    changed = true;
    if (player.progress >= 100) finishStealCarry(player);
  }
  if (changed) broadcastStealState();
}, 650);
function makeFpsWinReward() {
  const roll = Math.random() * 100;
  const tier = roll < .3 ? '영원한' : roll < 1.5 ? '시크릿' : roll < 4 ? '코스믹' : roll < 9 ? '신화' : roll < 21 ? '레전더리' : roll < 42 ? '희긔' : roll < 68 ? '드문' : '일반';
  const base = ['수호자의 소총', '아레나 돌격총', '승리의 카빈'][Math.floor(Math.random() * 3)];
  const stats = { 일반: { atk: 18, price: 250 }, 드문: { atk: 23, price: 500 }, 희긔: { atk: 30, price: 900 }, 레전더리: { atk: 42, price: 1800 }, 신화: { atk: 58, price: 3500 }, 코스믹: { atk: 76, price: 7000 }, 시크릿: { atk: 100, price: 15000 }, 영원한: { atk: 135, price: 30000 } }[tier];
  return { id: `fps_win_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, name: base, type: 'weapon', tier, atk: stats.atk, price: stats.price };
}
function finishFpsRound(room, slot) {
  if (!room || room.finished) return;
  room.finished = true;
  room.score[slot]++;
  const matchFinished = room.score[0] + room.score[1] >= 5;
  room.matchFinished = matchFinished;
  io.to(room.id).emit('fps:round', { scores: room.score, winner: slot, round: room.round, finished: matchFinished });
  if (matchFinished) {
    const winner = room.players[slot], reward = makeFpsWinReward();
    io.to(winner.id).emit('fps:match-result', { won: true, opponentNickname: room.players[1 - slot].nickname, reward });
    io.to(room.players[1 - slot].id).emit('fps:match-result', { won: false, opponentNickname: winner.nickname });
  }
}

io.on('connection', (socket) => {
  socket.emit('admin:maintenance-state', { active: maintenanceMode, onlineCount: Object.keys(onlinePlayers).length });
  console.log(`[연결됨] 클라이언트 접속: ${socket.id}`);

  socket.on('steal:join', (data = {}) => {
    if (maintenanceMode) { socket.emit('steal:error', { message: '서버 임시 점검 중에는 멀티플레이에 참가할 수 없습니다.' }); return; }
    const nickname = String(data.nickname || '모험가').replace(/[<>]/g, '').trim().slice(0, 20) || '모험가';
    if (!stealArena.spawns.length && Array.isArray(data.spawns)) stealArena.spawns = data.spawns.slice(0, 8).map(item => ({ ...item, carrier: null, carrierProgress: 0 }));
    stealArena.players.set(socket.id, { id: socket.id, nickname, carryingId: null, progress: 0, shielding: false });
    socket.join('steal-arena');
    broadcastStealState();
  });
  socket.on('steal:leave', () => {
    const player = stealArena.players.get(socket.id);
    if (player?.carryingId) {
      const spawn = stealArena.spawns.find(item => item.id === player.carryingId);
      if (spawn) { spawn.carrier = null; spawn.carrierIsHuman = false; spawn.carrierProgress = 0; }
    }
    stealArena.players.delete(socket.id); socket.leave('steal-arena'); broadcastStealState();
  });
  socket.on('steal:start', (data = {}) => {
    const player = stealArena.players.get(socket.id), spawn = stealArena.spawns.find(item => item.id === String(data.spawnId || ''));
    if (!player || player.carryingId || !spawn || spawn.carrier) return;
    player.carryingId = spawn.id; player.progress = 12; player.shielding = false;
    spawn.carrier = player.nickname; spawn.carrierIsHuman = true; spawn.carrierProgress = 12; broadcastStealState();
  });
  socket.on('steal:dash', () => {
    const player = stealArena.players.get(socket.id); if (!player?.carryingId) return;
    player.progress = Math.min(100, player.progress + 16);
    const spawn = stealArena.spawns.find(item => item.id === player.carryingId); if (spawn) spawn.carrierProgress = player.progress;
    if (player.progress >= 100) finishStealCarry(player); else broadcastStealState();
  });
  socket.on('steal:shield', () => { const player = stealArena.players.get(socket.id); if (player?.carryingId) { player.shielding = !player.shielding; broadcastStealState(); } });
  socket.on('steal:drop', () => {
    const player = stealArena.players.get(socket.id); if (!player?.carryingId) return;
    const spawn = stealArena.spawns.find(item => item.id === player.carryingId);
    if (spawn) { spawn.carrier = null; spawn.carrierIsHuman = false; spawn.carrierProgress = 0; }
    player.carryingId = null; player.progress = 0; player.shielding = false; broadcastStealState();
  });
  socket.on('steal:intercept', (data = {}) => {
    const player = stealArena.players.get(socket.id), spawn = stealArena.spawns.find(item => item.id === String(data.spawnId || ''));
    if (!player || player.carryingId || !spawn?.carrier || spawn.carrier === player.nickname || Math.random() > 0.72) return;
    const old = [...stealArena.players.values()].find(item => item.nickname === spawn.carrier);
    if (old?.shielding) { old.shielding = false; broadcastStealState(); return; }
    if (old) { old.carryingId = null; old.progress = 0; old.shielding = false; }
    player.carryingId = spawn.id; player.progress = 25; player.shielding = true;
    spawn.carrier = player.nickname; spawn.carrierIsHuman = true; spawn.carrierProgress = 25; broadcastStealState();
  });
  socket.on('steal:refill', (data = {}) => {
    if (!stealArena.players.has(socket.id) || stealArena.spawns.length >= 8 || !data.spawn || typeof data.spawn !== 'object') return;
    if (stealArena.spawns.some(item => item.id === data.spawn.id)) return;
    stealArena.spawns.push({ ...data.spawn, carrier: null, carrierProgress: 0 }); broadcastStealState();
  });

  socket.on('mafia:list', () => socket.emit('mafia:rooms', [...mafiaRooms.values()].filter(r => r.phase === 'lobby').map(r => ({ id: r.id, host: r.players[0]?.nickname, count: r.players.length }))));
  socket.on('mafia:resume', () => { const room = mafiaRooms.get(socket.data.mafiaRoom); if (room) { const self = room.players.find(p => p.id === socket.id); if (self) { socket.emit('mafia:role', { role: self.role || 'crew', roomId: room.id }); socket.emit('mafia:state', { ...mafiaPublicState(room), selfId: socket.id }); } } });
  socket.on('mafia:create', (data = {}) => {
    mafiaLeave(socket);
    const nickname = String(data.nickname || '모험가').replace(/[<>]/g, '').trim().slice(0, 20) || '모험가';
    const id = `mafia_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const room = { id, hostId: socket.id, phase: 'lobby', round: 0, deadline: 0, players: [{ id: socket.id, nickname, alive: true, role: null }], votes: new Map(), timer: null, meetingUsed: new Set() };
    mafiaRooms.set(id, room); socket.data.mafiaRoom = id; socket.join(id); mafiaBroadcast(room, '방이 열렸어. 친구들이 들어오면 시작해.');
    io.emit('mafia:rooms', [...mafiaRooms.values()].filter(r => r.phase === 'lobby').map(r => ({ id: r.id, host: r.players[0]?.nickname, count: r.players.length })));
  });
  socket.on('mafia:join', (data = {}) => {
    const room = mafiaRooms.get(String(data.roomId || ''));
    if (!room || room.phase !== 'lobby' || room.players.length >= 10) { socket.emit('mafia:error', { message: '참가할 수 없는 방이야.' }); return; }
    mafiaLeave(socket); const nickname = String(data.nickname || '모험가').replace(/[<>]/g, '').trim().slice(0, 20) || '모험가';
    room.players.push({ id: socket.id, nickname, alive: true, role: null }); socket.data.mafiaRoom = room.id; socket.join(room.id); mafiaBroadcast(room, `${nickname} 참가!`);
    io.emit('mafia:rooms', [...mafiaRooms.values()].filter(r => r.phase === 'lobby').map(r => ({ id: r.id, host: r.players[0]?.nickname, count: r.players.length })));
  });
  socket.on('mafia:start', () => {
    const room = mafiaRooms.get(socket.data.mafiaRoom); if (!room || room.hostId !== socket.id || room.phase !== 'lobby') return;
    if (room.players.length < 3) { socket.emit('mafia:error', { message: '최소 3명이 있어야 시작할 수 있어.' }); return; }
    const shuffled = room.players.slice().sort(() => Math.random() - .5), mafiaCount = room.players.length >= 7 ? 2 : 1;
    shuffled.forEach((p, i) => { p.role = i < mafiaCount ? 'mafia' : 'crew'; p.alive = true; io.to(p.id).emit('mafia:role', { role: p.role, roomId: room.id }); });
    room.phase = 'task'; room.round = 1; room.votes = new Map(); room.meetingUsed = new Set(); room.deadline = Date.now() + 60000;
    mafiaBroadcast(room, '게임 시작! 마피아는 한 명을 제거하거나 시민은 회의를 소집해.');
    room.timer = setTimeout(() => mafiaBeginDiscussion(room, '라운드가 끝났어. 회의하고 투표해.'), 60000);
    io.emit('mafia:rooms', [...mafiaRooms.values()].filter(r => r.phase === 'lobby').map(r => ({ id: r.id, host: r.players[0]?.nickname, count: r.players.length })));
  });
  socket.on('mafia:kill', (data = {}) => {
    const room = mafiaRooms.get(socket.data.mafiaRoom), killer = room?.players.find(p => p.id === socket.id), target = room?.players.find(p => p.id === String(data.targetId || ''));
    if (!room || room.phase !== 'task' || !killer?.alive || killer.role !== 'mafia' || !target?.alive || target.role === 'mafia') return;
    target.alive = false; mafiaBeginDiscussion(room, `${target.nickname}가 탈락했어. 회의하고 범인을 찾아봐.`);
  });
  socket.on('mafia:meeting', () => {
    const room = mafiaRooms.get(socket.data.mafiaRoom), caller = room?.players.find(p => p.id === socket.id);
    if (!room || room.phase !== 'task' || !caller?.alive || room.meetingUsed.has(socket.id)) return;
    room.meetingUsed.add(socket.id); mafiaBeginDiscussion(room, `${caller.nickname}가 긴급 회의를 소집했어.`);
  });
  socket.on('mafia:vote', (data = {}) => {
    const room = mafiaRooms.get(socket.data.mafiaRoom), voter = room?.players.find(p => p.id === socket.id), targetId = String(data.targetId || 'skip');
    if (!room || room.phase !== 'discussion' || !voter?.alive || room.votes.has(socket.id)) return;
    if (targetId !== 'skip' && !room.players.some(p => p.id === targetId && p.alive)) return;
    room.votes.set(socket.id, targetId); socket.emit('mafia:vote-ack');
    if (room.votes.size >= room.players.filter(p => p.alive).length) mafiaResolveVote(room);
    else mafiaBroadcast(room, `${room.votes.size}/${room.players.filter(p => p.alive).length}명 투표 완료.`);
  });
  socket.on('mafia:chat', (data = {}) => {
    const room = mafiaRooms.get(socket.data.mafiaRoom), sender = room?.players.find(p => p.id === socket.id);
    const text = String(data.text || '').replace(/[<>]/g, '').trim().slice(0, 240);
    if (!room || !sender || !text || sender.alive === false && room.phase !== 'finished') return;
    io.to(room.id).emit('mafia:chat', { nickname: sender.nickname, text, time: Date.now() });
  });
  socket.on('mafia:leave', () => mafiaLeave(socket));

  socket.on('player_join', (playerData) => {
    if (maintenanceMode && !socket.data.isAdmin) {
      socket.emit('admin:maintenance-state', { active: true, onlineCount: 0 });
      return;
    }
    onlinePlayers[socket.id] = {
      id: socket.id,
      nickname: playerData.nickname || '모험자',
      level: playerData.level || 1,
      job: playerData.job || '초보자',
      location: playerData.location || '마을 광장',
      subLocation: playerData.subLocation || '중앙 광장',
      hp: playerData.hp || 80,
      maxHp: playerData.maxHp || 80,
      gold: playerData.gold || 0
    };
    io.emit('update_online_players', Object.values(onlinePlayers));
    console.log(`[모험자 입장] ${onlinePlayers[socket.id].nickname} (Lv.${onlinePlayers[socket.id].level} ${onlinePlayers[socket.id].job}) - 위치: [${onlinePlayers[socket.id].location}]`);
  });

  // Location move & encounter update
  socket.on('player_move', (moveData) => {
    if (maintenanceMode && !socket.data.isAdmin) return;
    if (!onlinePlayers[socket.id]) {
      onlinePlayers[socket.id] = { id: socket.id };
    }
    const prevLoc = onlinePlayers[socket.id].location;
    const prevSub = onlinePlayers[socket.id].subLocation;

    onlinePlayers[socket.id] = {
      ...onlinePlayers[socket.id],
      nickname: moveData.nickname || onlinePlayers[socket.id].nickname || '모험자',
      level: moveData.level || onlinePlayers[socket.id].level || 1,
      job: moveData.job || onlinePlayers[socket.id].job || '초보자',
      location: moveData.location || '마을 광장',
      subLocation: moveData.subLocation || '중앙 광장',
      hp: moveData.hp !== undefined ? moveData.hp : onlinePlayers[socket.id].hp,
      maxHp: moveData.maxHp || onlinePlayers[socket.id].maxHp,
      gold: moveData.gold !== undefined ? moveData.gold : onlinePlayers[socket.id].gold
    };

    const me = onlinePlayers[socket.id];
    io.emit('update_online_players', Object.values(onlinePlayers));

    // Broadcast to others in the same location
    socket.broadcast.emit('player_moved_location', {
      player: me,
      previousLocation: prevLoc,
      previousSubLocation: prevSub
    });
  });

  // Interaction: Greeting
  socket.on('send_greet', (data) => {
    const targetSocketId = data.targetId;
    const payload = {
      from: data.fromNickname,
      targetNickname: data.targetNickname,
      location: data.location
    };
    if (targetSocketId && io.sockets.sockets.get(targetSocketId)) {
      io.to(targetSocketId).emit('receive_greet', payload);
    }
    socket.broadcast.emit('receive_greet', payload);
  });

  // Interaction: Friendly Sparring / Duel
  socket.on('send_duel_hit', (data) => {
    const targetSocketId = data.targetId;
    const payload = {
      attacker: data.attacker,
      targetNickname: data.targetNickname,
      damage: data.damage,
      location: data.location
    };
    if (targetSocketId && io.sockets.sockets.get(targetSocketId)) {
      io.to(targetSocketId).emit('receive_duel_hit', payload);
    }
    socket.broadcast.emit('receive_duel_hit', payload);
  });

  // Interaction: Gift Item / Gold
  socket.on('send_gift', (data) => {
    const targetSocketId = data.targetId;
    const payload = {
      from: data.from,
      targetNickname: data.targetNickname,
      item: data.item,
      gold: data.gold,
      location: data.location
    };
    if (targetSocketId && io.sockets.sockets.get(targetSocketId)) {
      io.to(targetSocketId).emit('receive_gift', payload);
    }
    socket.broadcast.emit('receive_gift', payload);
  });

  // Chat message
  socket.on('chat_message', (msgData) => {
    const item = { sender: msgData.sender || '모험자', text: msgData.text, time: Date.now() };
    worldChat.unshift(item);
    if (worldChat.length > 20) worldChat = worldChat.slice(0, 20);
    io.emit('update_world_chat', worldChat);
  });

  // World Raid Boss
  socket.on('attack_raid', (data) => {
    const dmg = data.damage || 100;
    worldRaidBoss.hp = Math.max(0, worldRaidBoss.hp - dmg);
    worldRaidBoss.lastAttacker = data.nickname || '모험자';

    io.emit('update_raid', worldRaidBoss);
    io.emit('raid_attack_log', { nickname: data.nickname, damage: dmg });

    if (worldRaidBoss.hp <= 0) {
      io.emit('raid_defeated', { lastAttacker: worldRaidBoss.lastAttacker });
      worldRaidBoss.hp = 50000; // Reset for next round
    }
  });

  socket.on('fps:register', (data = {}) => {
    const nickname = String(data.nickname || '').trim().replace(/[<>]/g, '').slice(0, 20);
    if (!nickname) return;
    const priorNickname = socket.data.fpsNickname;
    if (priorNickname && priorNickname !== nickname && fpsOnlineByNickname.get(priorNickname) === socket.id) fpsOnlineByNickname.delete(priorNickname);
    const previous = fpsOnlineByNickname.get(nickname);
    if (previous && previous !== socket.id) fpsOnlineByNickname.delete(nickname);
    socket.data.fpsNickname = nickname;
    fpsOnlineByNickname.set(nickname, socket.id);
  });

  socket.on('admin:authenticate', (data = {}) => {
    const password = String(data.password || '');
    socket.data.isAdmin = adminPasswords.has(password);
    socket.emit('admin:auth-result', { ok: !!socket.data.isAdmin });
    if (socket.data.isAdmin) socket.emit('admin:history', adminAnnouncements.slice());
  });

  socket.on('admin:logout', () => { socket.data.isAdmin = false; });

  socket.on('admin:history-request', () => {
    socket.emit('admin:history', adminAnnouncements.slice());
  });

  socket.on('admin:command', (data = {}, acknowledge = () => {}) => {
    const reply = typeof acknowledge === 'function' ? acknowledge : () => {};
    if (!socket.data.isAdmin) { reply({ ok: false, message: '운영자 인증이 필요합니다.' }); return; }
    const raw = String(data.command || '').trim().slice(0, 500), parts = raw.replace(/^\//, '').split(/\s+/), command = (parts.shift() || '').toLowerCase(), arg = parts.join(' ').trim();
    if (command === 'maintenance' || command === '점검') {
      const action = (parts[0] || '').toLowerCase();
      if (!['on', 'off'].includes(action)) { reply({ ok: false, message: '사용법: /maintenance on 또는 /maintenance off' }); return; }
      maintenanceMode = action === 'on';
      const onlineCount = maintenanceMode ? 0 : Object.keys(onlinePlayers).length;
      io.emit('admin:maintenance-state', { active: maintenanceMode, onlineCount });
      if (maintenanceMode) io.emit('update_online_players', []);
      else io.emit('update_online_players', Object.values(onlinePlayers));
      reply({ ok: true, message: maintenanceMode ? '전 서버 임시 점검을 시작했어. 표시 동접자는 0명이야.' : `전 서버 점검을 해제했어. 현재 접속자는 ${onlineCount}명이야.` });
      return;
    }
    if (command === 'help') { reply({ ok: true, message: '명령: /status, /broadcast 메시지, /heal, /givegold 수량, /givedia 수량, /event 1|2|3' }); return; }
    if (command === 'status') { reply({ ok: true, message: `현재 접속 RPG ${Object.keys(onlinePlayers).length}명 · FPS 대전 ${fpsRooms.size}개 · 운영자 공지 ${adminAnnouncements.length}개` }); return; }
    if (command === 'broadcast') {
      const message = arg.replace(/[<>]/g, '').slice(0, 400); if (!message) { reply({ ok: false, message: '사용법: /broadcast 공지 내용' }); return; }
      io.emit('admin:command-effect', { type: 'broadcast', message, author: String(socket.data.fpsNickname || '운영자').slice(0, 24) });
      reply({ ok: true, message: `전 접속자에게 공지를 보냈어: ${message}` }); return;
    }
    if (command === 'heal') { io.emit('admin:command-effect', { type: 'heal' }); reply({ ok: true, message: '현재 접속 중인 플레이어의 체력과 마나를 회복했어.' }); return; }
    if (command === 'givegold' || command === 'givedia') {
      const amount = Number(parts[0]); const max = command === 'givegold' ? 100000 : 5000;
      if (!Number.isSafeInteger(amount) || amount < 1 || amount > max) { reply({ ok: false, message: `수량은 1~${max} 사이 정수로 입력해.` }); return; }
      io.emit('admin:command-effect', { type: command, amount }); reply({ ok: true, message: `현재 접속 중인 플레이어에게 ${amount}${command === 'givegold' ? 'G' : ' 다이아'} 지급 완료.` }); return;
    }
    if (command === 'event') {
      const id = parts[0]; const events = { '1': '크리스마스 전리품 3배 축제', '2': '황금 고블린 대습격 · 골드 5배', '3': '버닝 타임 · 경험치 3배' };
      if (!events[id]) { reply({ ok: false, message: '사용법: /event 1|2|3' }); return; }
      io.emit('admin:command-effect', { type: 'event', id, name: events[id] }); reply({ ok: true, message: `${events[id]} 이벤트를 현재 접속자에게 적용했어.` }); return;
    }
    reply({ ok: false, message: '알 수 없는 명령이야. /help로 명령 목록을 확인해.' });
  });

  socket.on('admin:publish', (data = {}, acknowledge = () => {}) => {
    if (!socket.data.isAdmin) { acknowledge({ ok: false, message: '운영자 인증이 필요합니다.' }); return; }
    const title = String(data.title || '').trim().slice(0, 100);
    const body = String(data.body || '').trim().slice(0, 2000);
    if (!title || !body) { acknowledge({ ok: false, message: '제목과 내용을 입력해 주세요.' }); return; }
    const announcement = {
      id: `admin_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title,
      body,
      author: String(socket.data.fpsNickname || data.author || '운영자').replace(/[<>]/g, '').slice(0, 24),
      time: Date.now()
    };
    adminAnnouncements.unshift(announcement);
    if (adminAnnouncements.length > 100) adminAnnouncements.length = 100;
    io.emit('admin:announcement', announcement);
    acknowledge({ ok: true, announcement });
  });

  socket.on('fps:list-online', () => {
    socket.emit('fps:online-list', [...fpsOnlineByNickname.entries()].filter(([, id]) => id !== socket.id && io.sockets.sockets.has(id)).map(([nickname]) => nickname).sort((a, b) => a.localeCompare(b, 'ko')));
  });

  socket.on('fps:challenge', (data = {}) => {
    const targetNick = String(data.targetNickname || '').trim().slice(0, 20);
    const targetId = fpsOnlineByNickname.get(targetNick);
    if (!targetId || !io.sockets.sockets.has(targetId)) { socket.emit('fps:challenge-error', { message: '현재 접속 중인 플레이어를 찾을 수 없습니다.' }); return; }
    if (targetId === socket.id || fpsRoomBySocket.has(socket.id) || fpsRoomBySocket.has(targetId)) { socket.emit('fps:challenge-error', { message: '본인 또는 이미 대전 중인 플레이어에게는 초대할 수 없습니다.' }); return; }
    if (!socket.data.fpsNickname) { socket.emit('fps:challenge-error', { message: 'FPS 온라인 연결이 준비되지 않았습니다.' }); return; }
    const inviteId = `fi_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const invite = { id: inviteId, fromId: socket.id, toId: targetId, senderNick: socket.data.fpsNickname, createdAt: Date.now() };
    fpsInvites.set(inviteId, invite);
    io.to(targetId).emit('fps:challenge-invite', { id: inviteId, senderNick: invite.senderNick, sentAt: Date.now() });
    socket.emit('fps:challenge-sent', { inviteId, targetNickname: targetNick });
    setTimeout(() => { if (fpsInvites.get(inviteId) === invite) { fpsInvites.delete(inviteId); io.to(invite.fromId).emit('fps:challenge-declined', { targetNickname: targetNick, expired: true }); } }, 60000);
  });

  socket.on('fps:challenge-accept', (data = {}) => {
    const invite = fpsInvites.get(String(data.inviteId || ''));
    if (!invite || invite.toId !== socket.id) return;
    const challenger = io.sockets.sockets.get(invite.fromId);
    if (!challenger || fpsRoomBySocket.has(socket.id) || fpsRoomBySocket.has(challenger.id)) { fpsInvites.delete(invite.id); socket.emit('fps:challenge-error', { message: '도전자가 오프라인이거나 이미 대전 중입니다.' }); return; }
    fpsInvites.delete(invite.id);
    const queued = fpsQueue.findIndex(p => p.id === challenger.id || p.id === socket.id);
    if (queued >= 0) fpsQueue.splice(queued, 1);
    createFpsRoom({ id: challenger.id, nickname: challenger.data.fpsNickname || invite.senderNick }, { id: socket.id, nickname: socket.data.fpsNickname || '모험가' });
  });

  socket.on('fps:challenge-decline', (data = {}) => {
    const invite = fpsInvites.get(String(data.inviteId || ''));
    if (!invite || invite.toId !== socket.id) return;
    fpsInvites.delete(invite.id);
    io.to(invite.fromId).emit('fps:challenge-declined', { targetNickname: socket.data.fpsNickname || '상대방' });
  });

  socket.on('fps:queue', (data = {}) => {
    if (fpsRoomBySocket.has(socket.id)) return;
    const nickname = String(data.nickname || '플레이어').replace(/[<>]/g, '').slice(0, 20);
    const mapId = fpsMaps[data.mapId] ? data.mapId : 'arena';
    const prior = fpsQueue.findIndex(p => p.id === socket.id);
    if (prior >= 0) fpsQueue.splice(prior, 1);
    const opponentIndex = fpsQueue.findIndex(p => p.id !== socket.id && p.mapId === mapId && io.sockets.sockets.has(p.id));
    if (opponentIndex < 0) {
      fpsQueue.push({ id: socket.id, nickname, mapId });
      socket.emit('fps:queued', { waiting: true });
      return;
    }
    const opponent = fpsQueue.splice(opponentIndex, 1)[0];
    createFpsRoom({ id: opponent.id, nickname: opponent.nickname }, { id: socket.id, nickname }, mapId);
  });

  socket.on('fps:cancel-queue', () => {
    const index = fpsQueue.findIndex(p => p.id === socket.id);
    if (index >= 0) fpsQueue.splice(index, 1);
  });

  socket.on('fps:update', (data = {}) => {
    const room = fpsRooms.get(fpsRoomBySocket.get(socket.id));
    if (!room || room.finished) return;
    const slot = room.players.findIndex(p => p.id === socket.id);
    if (slot < 0 || Date.now() - (socket.data.fpsLastUpdate || 0) < 25) return;
    socket.data.fpsLastUpdate = Date.now();
    const x = Number(data.x), y = Number(data.y), angle = Number(data.angle);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(angle) || fpsWall(x, y, room.mapId)) return;
    const previous = room.positions[slot];
    if (previous && Math.hypot(x - previous.x, y - previous.y) > 0.42) return;
    room.positions[slot] = { x: Math.max(0.35, Math.min(14.65, x)), y: Math.max(0.35, Math.min(14.65, y)), angle: angle % (Math.PI * 2), sliding: !!data.sliding, jumping: !!data.jumping };
    const other = room.players[1 - slot];
    if (other) io.to(other.id).emit('fps:opponent', { ...room.positions[slot], hp: room.hp[slot] });
  });

  socket.on('fps:emote', (data = {}) => {
    const room = fpsRooms.get(fpsRoomBySocket.get(socket.id));
    if (!room) return;
    const emote = ['wave', 'gg', 'dance'].includes(data.emote) ? data.emote : null;
    if (!emote) return;
    const slot = room.players.findIndex(p => p.id === socket.id);
    if (slot >= 0) io.to(room.players[1 - slot].id).emit('fps:opponent-emote', { emote });
  });

  socket.on('fps:fire', (data = {}) => {
    const room = fpsRooms.get(fpsRoomBySocket.get(socket.id));
    if (!room || room.finished) return;
    const slot = room.players.findIndex(p => p.id === socket.id), now = Date.now();
    const weaponId = String(data.weaponId || ''), profiles = {
      assault: { delay: 140, range: 9, spread: data.aim ? .045 : .14, damage: 32 }, burst: { delay: 520, range: 10, spread: data.aim ? .035 : .10, damage: 52 }, sniper: { delay: 900, range: 14, spread: data.aim ? .10 : .035, damage: 100 },
      pistol: { delay: 260, range: 8, spread: .17, damage: 30 }, energy_pistol: { delay: 190, range: 10, spread: .08, damage: 42 }, shotgun: { delay: 650, range: 5, spread: .48, damage: 62 }, revolver: { delay: 600, range: 9, spread: .12, damage: 68 }, exogun: { delay: 300, range: 10, spread: .12, damage: 48 },
      scythe: { delay: 420, range: 2.5, spread: .72, damage: 82 }, spear: { delay: 500, range: 2.8, spread: .42, damage: 65 }, spear_throw: { delay: 850, range: 8, spread: .18, damage: 48 }, fists: { delay: 280, range: 1.8, spread: .62, damage: 32 }, fist_combo: { delay: 120, range: 2.2, spread: .5, damage: 38 }
    };
    const profile = profiles[weaponId] || profiles.assault;
    if (slot < 0 || now - room.lastFire[slot] < profile.delay) return;
    room.lastFire[slot] = now;
    const weapon = Math.max(1, Math.min(5, Math.floor(Number(data.weapon) || 4)));
    const own = room.positions[slot], target = room.positions[1 - slot];
    if (!own || !target) return;
    const dx = target.x - own.x, dy = target.y - own.y, distance = Math.hypot(dx, dy);
    const targetAngle = Math.atan2(dy, dx), delta = Math.atan2(Math.sin(targetAngle - own.angle), Math.cos(targetAngle - own.angle));
    const hit = distance < profile.range && Math.abs(delta) < profile.spread && fpsRayClear(own.x, own.y, own.angle, distance, room.mapId);
    const targetSlot = 1 - slot;
    if (hit) room.hp[targetSlot] = Math.max(0, room.hp[targetSlot] - profile.damage);
    io.to(socket.id).emit('fps:fire-result', { hit, enemyHp: room.hp[targetSlot] });
    if (hit) io.to(room.players[targetSlot].id).emit('fps:health', { hp: room.hp[targetSlot] });
    if (room.hp[targetSlot] <= 0) finishFpsRound(room, slot);
  });

  socket.on('fps:utility', (data = {}) => {
    const room = fpsRooms.get(fpsRoomBySocket.get(socket.id));
    if (!room || room.finished) return;
    const slot = room.players.findIndex(p => p.id === socket.id), targetSlot = 1 - slot, kind = String(data.kind || ''), own = room.positions[slot];
    if (slot < 0 || !own || Date.now() - (socket.data.fpsUtilityAt || 0) < 850) return;
    socket.data.fpsUtilityAt = Date.now();
    if (kind === 'medkit') { room.hp[slot] = Math.min(100, room.hp[slot] + 65); io.to(socket.id).emit('fps:heal', { hp: room.hp[slot] }); }
    else if (kind === 'horn') io.to(socket.id).emit('fps:horn');
    else if (kind === 'smoke') { io.to(socket.id).emit('fps:utility-feedback', { kind: 'smoke' }); io.to(room.players[targetSlot].id).emit('fps:opponent-utility', { kind: 'smoke' }); }
    else if (kind === 'warpstone') {
      let x = own.x, y = own.y;
      for (let d = 2.2; d >= .5; d -= .2) { const nx = own.x + Math.cos(own.angle) * d, ny = own.y + Math.sin(own.angle) * d; if (!fpsWall(nx, ny, room.mapId)) { x = nx; y = ny; break; } }
      room.positions[slot] = { ...own, x, y }; io.to(socket.id).emit('fps:warp', { x, y }); io.to(room.players[targetSlot].id).emit('fps:opponent', { ...room.positions[slot], hp: room.hp[slot] });
    }
    else if (kind === 'grenade') {
      const target = room.positions[targetSlot]; if (!target) return;
      const dx = target.x - own.x, dy = target.y - own.y, distance = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
      if (distance <= 5 && fpsRayClear(own.x, own.y, angle, distance, room.mapId)) { room.hp[targetSlot] = Math.max(0, room.hp[targetSlot] - 45); io.to(room.players[targetSlot].id).emit('fps:health', { hp: room.hp[targetSlot] }); if (room.hp[targetSlot] <= 0) finishFpsRound(room, slot); }
    }
  });

  socket.on('fps:ability', (data = {}) => {
    const room = fpsRooms.get(fpsRoomBySocket.get(socket.id));
    if (!room || room.finished || data.kind !== 'dash') return;
    if (Date.now() - (socket.data.fpsDashAt || 0) < 1600) return;
    socket.data.fpsDashAt = Date.now();
    const slot = room.players.findIndex(p => p.id === socket.id), own = room.positions[slot]; if (slot < 0 || !own) return;
    const x = own.x + Math.cos(own.angle) * 1.35, y = own.y + Math.sin(own.angle) * 1.35;
    if (!fpsWall(x, y, room.mapId)) { room.positions[slot] = { ...own, x, y }; io.to(socket.id).emit('fps:ability-result', { x, y }); io.to(room.players[1 - slot].id).emit('fps:opponent', { ...room.positions[slot], hp: room.hp[slot] }); }
  });

  socket.on('fps:ready', () => {
    const room = fpsRooms.get(fpsRoomBySocket.get(socket.id));
    if (!room || !room.finished) return;
    room.ready.add(socket.id);
    if (room.ready.size < 2) return;
    room.round++;
    room.finished = false;
    room.ready.clear();
    room.hp = [100, 100];
    room.positions = [null, null];
    room.lastFire = [0, 0];
    room.players.forEach(p => io.to(p.id).emit('fps:round-start', { round: room.round, scores: room.score, slot: p.slot }));
  });

  socket.on('fps:leave', () => leaveFpsRoom(socket));

  socket.on('disconnect', () => {
    const stealPlayer = stealArena.players.get(socket.id);
    if (stealPlayer?.carryingId) {
      const spawn = stealArena.spawns.find(item => item.id === stealPlayer.carryingId);
      if (spawn) { spawn.carrier = null; spawn.carrierIsHuman = false; spawn.carrierProgress = 0; }
    }
    if (stealArena.players.delete(socket.id)) broadcastStealState();
    mafiaLeave(socket);
    if (socket.data.fpsNickname && fpsOnlineByNickname.get(socket.data.fpsNickname) === socket.id) fpsOnlineByNickname.delete(socket.data.fpsNickname);
    for (const [inviteId, invite] of fpsInvites) {
      if (invite.fromId === socket.id || invite.toId === socket.id) {
        fpsInvites.delete(inviteId);
        if (invite.fromId === socket.id) io.to(invite.toId).emit('fps:challenge-declined', { targetNickname: invite.senderNick, expired: true });
      }
    }
    const queueIndex = fpsQueue.findIndex(p => p.id === socket.id);
    if (queueIndex >= 0) fpsQueue.splice(queueIndex, 1);
    leaveFpsRoom(socket, 'disconnect');
    console.log(`[해제됨] 클라이언트 접속 해제: ${socket.id}`);
    if (onlinePlayers[socket.id]) {
      console.log(`[모험자 퇴장] ${onlinePlayers[socket.id].nickname}`);
      delete onlinePlayers[socket.id];
      io.emit('update_online_players', Object.values(onlinePlayers));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 환상RPG 멀티플레이어 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
