(function(){
  const FPS_MAPS={
    arena:['1111111111111111','1000000000000001','1020000100003001','1000000100000001','1001100000110001','1000000000000001','1000030002000001','1000000000000001','1000001100000001','1000000000000001','1002000000300001','1000000000000001','1000110001100001','1000000000000001','1000000000000001','1111111111111111'],
    crossroads:['1111111111111111','1000000000000001','1002200000000001','1002200000000001','1000000000000001','1111300000311111','1111300000311111','1000000000000001','1000000000000001','1111200000211111','1111200000211111','1000000000000001','1003300000000001','1003300000000001','1000000000000001','1111111111111111'],
    station:['1111111111111111','1000000000000001','1000003300000001','1000003300000001','1000000000000001','1220000000000221','1000000000000001','1000130000310001','1000130000310001','1000000000000001','1220000000000221','1000000000000001','1000002200000001','1000002200000001','1000000000000001','1111111111111111'],
    volcano:['1111111111111111','1000000000000001','1000200000030001','1000200110030001','1000000000000001','1020002003000201','1000000000000001','1001100230011001','1001100320011001','1000000000000001','1030003002000301','1000000000000001','1000300110020001','1000300000020001','1000000000000001','1111111111111111']
  };
  const FPS_MAP_THEMES={
    arena:{
      id:'arena', icon:'❄️', name:'크리스탈 아레나', badge:'ICE CITADEL',
      desc:'빙결 수정과 눈발이 흩날리는 밝은 설원 성채. 중앙 엄폐물과 긴 저격 시야가 강점입니다.',
      tactic:'저격총 · 크리스탈 스코프 추천',
      sky:['#0f3b66','#5ba8d8','#e0f7ff'],
      floor:['#5c7c94','#182738'],
      grid:'rgba(186,242,255,.22)',
      fog:'rgba(205,244,255,',
      walls:{'1':[0.56,0.72,0.88],'2':[0.86,0.97,1.08],'3':[0.28,0.58,0.98]},
      accentStrip:'rgba(180,248,255,.55)',
      particle:'snow',
      minimapBg:'#0b1c2e',
      minimapWall:{'1':'#60a5fa','2':'#e0f2fe','3':'#22d3ee'},
      horizonType:'peaks',
      headGrad:'linear-gradient(135deg,#0c4a6e,#0284c7,#0f172a)',
      border:'#38bdf8'
    },
    crossroads:{
      id:'crossroads', icon:'🌅', name:'교차로', badge:'SUNSET HIGHWAY',
      desc:'황혼의 노을과 붉은 모래바람이 부는 사막 시가지 교차로. 중거리 돌격과 리볼버 결투의 성지입니다.',
      tactic:'돌격소총 · 리볼버 · 전술 카모 추천',
      sky:['#3a1929','#bf5b32','#f7c66e'],
      floor:['#614a39','#211915'],
      grid:'rgba(255,202,120,.16)',
      fog:'rgba(235,160,104,',
      walls:{'1':[0.82,0.60,0.44],'2':[0.96,0.48,0.22],'3':[0.40,0.50,0.62]},
      accentStrip:'rgba(255,190,92,.42)',
      particle:'dust',
      minimapBg:'#231712',
      minimapWall:{'1':'#d6a076','2':'#fb923c','3':'#64748b'},
      horizonType:'mesa',
      headGrad:'linear-gradient(135deg,#7c2d12,#c2410c,#1f1916)',
      border:'#fb923c'
    },
    station:{
      id:'station', icon:'🌃', name:'스테이션 배틀그라운드', badge:'NEON TERMINAL',
      desc:'자정의 네온 사인과 빗방울이 스치는 사이버 지하철 터미널. 빠른 슬라이딩과 근접 기습이 핵심입니다.',
      tactic:'에너지 권총 · 쇼티 · 낫/스피어 추천',
      sky:['#050716','#161f3d','#2f1f54'],
      floor:['#283244','#090d16'],
      grid:'rgba(56,189,248,.22)',
      fog:'rgba(42,30,86,',
      walls:{'1':[0.34,0.40,0.52],'2':[0.82,0.26,0.92],'3':[0.18,0.82,0.96]},
      accentStrip:'rgba(244,114,182,.68)',
      particle:'rain',
      minimapBg:'#090d1a',
      minimapWall:{'1':'#475569','2':'#e879f9','3':'#22d3ee'},
      horizonType:'skyline',
      headGrad:'linear-gradient(135deg,#1e1b4b,#581c87,#0f172a)',
      border:'#c084fc'
    },
    volcano:{
      id:'volcano', icon:'🌋', name:'용암 요새', badge:'OBSIDIAN FORGE',
      desc:'불티가 치솟는 흑요석 화산 요새(신규 지역!). 좁은 회랑과 중앙 용광로 기둥에서 치열한 난전이 벌어집니다.',
      tactic:'쇼티 · 용암 화염 · 지옥불 브레이커 추천',
      sky:['#180404','#6e180f','#f06a0c'],
      floor:['#422018','#120806'],
      grid:'rgba(255,112,32,.24)',
      fog:'rgba(180,58,18,',
      walls:{'1':[0.36,0.28,0.28],'2':[0.98,0.34,0.14],'3':[1.05,0.72,0.18]},
      accentStrip:'rgba(255,160,36,.72)',
      particle:'ember',
      minimapBg:'#1c0b08',
      minimapWall:{'1':'#57534e','2':'#ef4444','3':'#f59e0b'},
      horizonType:'volcano',
      headGrad:'linear-gradient(135deg,#450a0a,#b91c1c,#1c0b08)',
      border:'#f97316'
    }
  };
  let selectedMapId='arena', MAP=FPS_MAPS.arena, SIZE=MAP.length;
  const FOV=Math.PI/2.7, DIAMOND_SKIN='crystal_sniper';
  let state=null, raf=0, last=0, keys={}, canvas=null, ctx=null, fpsSkinTargetWeapon='sniper', fpsSkinFilterMode='matched', fpsMuted=false;
  let audioCtx=null;
  let weatherParticles=[];
  const $=id=>document.getElementById(id);
  const fpsSocket=window.io?window.io():null;
  const liveFPSInvites=[];
  let fpsPresenceTimer=0;

  function theme(id=selectedMapId){return FPS_MAP_THEMES[id]||FPS_MAP_THEMES.arena;}
  function ensureAudio(){
    if(fpsMuted)return null;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return null;
      if(!audioCtx)audioCtx=new AC();
      if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
      return audioCtx;
    }catch(e){return null;}
  }
  function playFpsSfx(kind){
    const ac=ensureAudio();if(!ac)return;
    try{
      const now=ac.currentTime,osc=ac.createOscillator(),gain=ac.createGain();
      osc.connect(gain);gain.connect(ac.destination);
      if(kind==='sniper'){osc.type='sawtooth';osc.frequency.setValueAtTime(520,now);osc.frequency.exponentialRampToValueAtTime(58,now+.22);gain.gain.setValueAtTime(.14,now);gain.gain.exponentialRampToValueAtTime(.001,now+.24);osc.start(now);osc.stop(now+.25);}
      else if(kind==='shotgun'){osc.type='triangle';osc.frequency.setValueAtTime(220,now);osc.frequency.exponentialRampToValueAtTime(38,now+.2);gain.gain.setValueAtTime(.18,now);gain.gain.exponentialRampToValueAtTime(.001,now+.22);osc.start(now);osc.stop(now+.23);}
      else if(kind==='plasma'){osc.type='sine';osc.frequency.setValueAtTime(980,now);osc.frequency.exponentialRampToValueAtTime(260,now+.12);gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.001,now+.13);osc.start(now);osc.stop(now+.14);}
      else if(kind==='melee'){osc.type='triangle';osc.frequency.setValueAtTime(320,now);osc.frequency.exponentialRampToValueAtTime(90,now+.09);gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.001,now+.1);osc.start(now);osc.stop(now+.11);}
      else if(kind==='hit'){osc.type='square';osc.frequency.setValueAtTime(1180,now);osc.frequency.exponentialRampToValueAtTime(620,now+.055);gain.gain.setValueAtTime(.065,now);gain.gain.exponentialRampToValueAtTime(.001,now+.06);osc.start(now);osc.stop(now+.065);}
      else if(kind==='streak'){[523,659,784,1046].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.07,now+i*.06);g.gain.exponentialRampToValueAtTime(.001,now+i*.06+.18);o.start(now+i*.06);o.stop(now+i*.06+.2);});osc.disconnect();gain.disconnect();}
      else if(kind==='win'){[440,554,659,880].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.08,now+i*.08);g.gain.exponentialRampToValueAtTime(.001,now+i*.08+.28);o.start(now+i*.08);o.stop(now+i*.08+.3);});osc.disconnect();gain.disconnect();}
      else if(kind==='hurt'){osc.type='sawtooth';osc.frequency.setValueAtTime(160,now);osc.frequency.exponentialRampToValueAtTime(65,now+.14);gain.gain.setValueAtTime(.11,now);gain.gain.exponentialRampToValueAtTime(.001,now+.15);osc.start(now);osc.stop(now+.16);}
      else{osc.type='square';osc.frequency.setValueAtTime(340,now);osc.frequency.exponentialRampToValueAtTime(95,now+.08);gain.gain.setValueAtTime(.08,now);gain.gain.exponentialRampToValueAtTime(.001,now+.09);osc.start(now);osc.stop(now+.1);}
    }catch(e){}
  }
  function toggleFPSMute(){fpsMuted=!fpsMuted;const btn=$('fps-mute-btn');if(btn)btn.textContent=fpsMuted?'🔇 음소거':'🔊 효과음';}

  function initWeatherParticles(){
    weatherParticles=[];
    for(let i=0;i<36;i++){
      weatherParticles.push({x:Math.random()*900,y:Math.random()*520,s:1+Math.random()*2.5,vx:(Math.random()-.5)*28,vy:16+Math.random()*38,a:.35+Math.random()*.5});
    }
  }
  function updateAndDrawWeather(c,w,h,t,dt){
    if(!weatherParticles.length)initWeatherParticles();
    const kind=t.particle||'snow';
    c.save();
    for(const p of weatherParticles){
      if(kind==='ember'){p.y-=p.vy*dt*1.3;p.x+=Math.sin(p.y*.04)*22*dt+p.vx*dt*.3;if(p.y<0){p.y=h+8;p.x=Math.random()*w;}}
      else if(kind==='rain'){p.y+=p.vy*dt*6.2;p.x-=35*dt;if(p.y>h){p.y=-10;p.x=Math.random()*(w+120);}}
      else if(kind==='dust'){p.x+=p.vy*dt*1.9;p.y+=Math.sin(p.x*.02)*14*dt;if(p.x>w){p.x=-8;p.y=Math.random()*h;}}
      else{p.y+=p.vy*dt*1.1;p.x+=Math.sin(p.y*.03)*18*dt+p.vx*dt*.2;if(p.y>h){p.y=-8;p.x=Math.random()*w;}}
      if(kind==='rain'){c.strokeStyle=`rgba(125,211,252,${p.a*.65})`;c.lineWidth=1.2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-6,p.y+18);c.stroke();}
      else if(kind==='ember'){c.fillStyle=`rgba(255,${120+Math.floor(p.a*120)},36,${p.a})`;c.beginPath();c.arc(p.x,p.y,p.s,0,Math.PI*2);c.fill();}
      else if(kind==='dust'){c.fillStyle=`rgba(253,210,148,${p.a*.55})`;c.fillRect(p.x,p.y,p.s*2.2,p.s*.9);}
      else{c.fillStyle=`rgba(235,250,255,${p.a*.85})`;c.beginPath();c.arc(p.x,p.y,p.s,0,Math.PI*2);c.fill();}
    }
    c.restore();
  }

  function registerFpsPresence(){if(!fpsSocket||typeof player==='undefined'||!player||!player.nickname)return;fpsSocket.emit('fps:register',{nickname:player.nickname});}
  if(fpsSocket){
    fpsSocket.on('admin:maintenance-state',s=>window.onFPSMaintenanceState&&window.onFPSMaintenanceState(s));
    fpsSocket.on('admin:auth-result',data=>window.onFPSAdminAuthResult&&window.onFPSAdminAuthResult(data));
    fpsSocket.on('admin:announcement',data=>window.onFPSAdminAnnouncement&&window.onFPSAdminAnnouncement(data));
    fpsSocket.on('admin:command-effect',data=>window.onFPSAdminCommandEffect&&window.onFPSAdminCommandEffect(data));
  }
  function showFPSInvite(invite){
    const old=$('fps-live-invite-toast');if(old)old.remove();
    const box=document.createElement('div');box.id='fps-live-invite-toast';box.style.cssText='position:fixed;z-index:99999;right:16px;top:16px;max-width:360px;padding:14px;background:#0f172a;border:1px solid #38bdf8;border-radius:12px;box-shadow:0 12px 36px #0009;color:#e0f2fe';
    box.innerHTML=`<b>🎯 FPS 대전 우편</b><p style="margin:8px 0">${String(invite.senderNick).replace(/[<>&"']/g,'')}님이 실제 FPS 대전을 신청했습니다.</p><button class="fps-primary" onclick="acceptLiveFPSInvite('${invite.id}')">수락하고 대전</button> <button onclick="declineLiveFPSInvite('${invite.id}')">거절</button>`;document.body.appendChild(box);
  }
  function acceptLiveFPSInvite(id){const invite=liveFPSInvites.find(x=>x.id===id);if(!invite||!fpsSocket)return;fpsSocket.emit('fps:challenge-accept',{inviteId:id});removeFPSInvite(id);toast(`${invite.senderNick}님의 FPS 대전을 수락했습니다.`);}
  function declineLiveFPSInvite(id){if(fpsSocket)fpsSocket.emit('fps:challenge-decline',{inviteId:id});removeFPSInvite(id);}
  function removeFPSInvite(id){const i=liveFPSInvites.findIndex(x=>x.id===id);if(i>=0)liveFPSInvites.splice(i,1);const box=$('fps-live-invite-toast');if(box)box.remove();if(typeof renderMailbox==='function'&&document.querySelector('#content-area h3')?.textContent.includes('우편함'))renderMailbox();}
  function requestOnlineFPSPlayers(){if(fpsSocket)fpsSocket.emit('fps:list-online');}
  function sendFPSChallenge(nickname){if(!fpsSocket)return toast('온라인 서버에 연결할 수 없습니다.');fpsSocket.emit('fps:challenge',{targetNickname:nickname});const s=$('fps-queue-status');if(s)s.textContent=`${nickname}님에게 FPS 대전 신청 우편을 보냈습니다. 상대가 수락하면 매치가 시작됩니다.`;}
  if(fpsSocket){
    fpsSocket.on('connect',()=>registerFpsPresence());
    fpsSocket.on('mafia:rooms',rooms=>window.onMafiaRooms&&window.onMafiaRooms(rooms));
    fpsSocket.on('mafia:state',game=>window.onMafiaState&&window.onMafiaState(game));
    fpsSocket.on('mafia:role',data=>window.onMafiaRole&&window.onMafiaRole(data));
    fpsSocket.on('mafia:chat',data=>window.onMafiaChat&&window.onMafiaChat(data));
    fpsSocket.on('mafia:result',data=>window.onMafiaResult&&window.onMafiaResult(data));
    fpsSocket.on('mafia:vote-result',data=>window.onMafiaVoteResult&&window.onMafiaVoteResult(data));
    fpsSocket.on('mafia:error',data=>window.onMafiaError&&window.onMafiaError(data));
    fpsSocket.on('admin:history',items=>{if(window.onFPSAdminHistory)window.onFPSAdminHistory(items);});
    fpsSocket.on('fps:online-list',names=>{const box=$('fps-online-list');if(!box)return;box.innerHTML=names.length?names.map(n=>`<button class="fps-online-player" onclick="sendFPSChallenge(decodeURIComponent('${encodeURIComponent(String(n))}'))">🟢 ${String(n).replace(/[<>&"']/g,'')} · FPS 초대</button>`).join(' '):'<span class="fps-note">현재 초대할 수 있는 온라인 플레이어가 없습니다.</span>';});
    fpsSocket.on('fps:challenge-invite',invite=>{if(liveFPSInvites.some(x=>x.id===invite.id))return;liveFPSInvites.push(invite);showFPSInvite(invite);if(typeof renderMailbox==='function'&&document.querySelector('#content-area h3')?.textContent.includes('우편함'))renderMailbox();});
    fpsSocket.on('fps:challenge-sent',data=>toast(`${data.targetNickname}님에게 대전 신청을 보냈습니다.`));
    fpsSocket.on('fps:challenge-declined',data=>toast(data.expired?`${data.targetNickname}님이 오프라인이 되었거나 응답 시간이 끝났습니다.`:`${data.targetNickname}님이 FPS 초대를 거절했습니다.`));
    fpsSocket.on('fps:challenge-error',data=>toast(data.message||'FPS 초대를 처리하지 못했습니다.'));
    fpsSocket.on('connect_error',()=>{const e=$('fps-queue-status');if(e)e.textContent='서버에 연결할 수 없습니다. AI 연습은 계속할 수 있습니다.';});
    fpsSocket.on('fps:queued',()=>{const e=$('fps-queue-status');if(e)e.textContent='상대를 찾는 중입니다. 다른 플레이어가 대기열에 들어오면 자동으로 시작합니다.';});
    fpsSocket.on('fps:matched',data=>startFantasyFPS('online',data));
    fpsSocket.on('fps:opponent',data=>{if(state&&state.mode==='online')state.enemy={...state.enemy,...data};});
    fpsSocket.on('fps:opponent-emote',data=>{if(state&&state.mode==='online')popEmote(data.emote,true);});
    fpsSocket.on('fps:health',data=>{if(state&&state.mode==='online'){if(data.hp<state.hp){state.hurtFlash=.32;playFpsSfx('hurt');}state.hp=data.hp;$('fps-hp').textContent=Math.max(0,Math.ceil(data.hp));}});
    fpsSocket.on('fps:fire-result',data=>{if(state&&state.mode==='online'){state.enemy.hp=data.enemyHp;if(data.hit){registerHitEffect(data.damage||0,false);}}});
    fpsSocket.on('fps:heal',data=>{if(state&&state.mode==='online'){state.hp=data.hp;$('fps-hp').textContent=Math.ceil(state.hp);}});
    fpsSocket.on('fps:warp',data=>{if(state&&state.mode==='online'&&Number.isFinite(data.x)&&Number.isFinite(data.y)){state.x=data.x;state.y=data.y;}});
    fpsSocket.on('fps:horn',()=>{if(state&&state.mode==='online')state.speedBoostUntil=Date.now()+10000;});
    fpsSocket.on('fps:ability-result',data=>{if(state&&state.mode==='online'&&Number.isFinite(data.x)&&Number.isFinite(data.y)){state.x=data.x;state.y=data.y;}});
    fpsSocket.on('fps:opponent-utility',data=>{if(state&&state.mode==='online'&&data.kind==='smoke')state.enemySmokeUntil=Date.now()+4500;});
    fpsSocket.on('fps:utility-feedback',data=>{if(state&&state.mode==='online'&&data.kind==='smoke')state.smokeUntil=Date.now()+4500;});
    fpsSocket.on('fps:round',data=>onlineRound(data));
    fpsSocket.on('fps:match-result',data=>{
      if(!data.won||!data.reward||typeof player==='undefined'||!player)return;
      player.fpsRewardGuns=Array.isArray(player.fpsRewardGuns)?player.fpsRewardGuns:[];
      const reward={...data.reward,uid:data.reward.id};player.fpsRewardGuns.push(reward);player.fpsEquippedRewardGun=reward.id;save();
      const result=$('fps-result');if(result)result.insertAdjacentHTML('beforeend',`<div class="fps-result-card"><h3>🏆 승리 보상 획득!</h3><p>${reward.tier} · ${reward.name} · 공격력 ${reward.atk}</p><p>영원한 등급까지 등장하는 FPS 승리 무기입니다. 장비실에서 보유 목록을 확인하세요.</p></div>`);
      toast(`FPS 승리 보상: [${reward.tier}] ${reward.name} 획득!`);
    });
    fpsSocket.on('fps:round-start',data=>{if(state&&state.mode==='online'){state.round=data.round;state.score=state.slot===0?data.scores:[data.scores[1],data.scores[0]];state.done=false;state.hp=100;state.enemy.hp=100;state.x=state.slot===0?2.5:12.4;state.y=state.slot===0?1.5:13.5;state.a=state.slot===0?Math.atan2(12,9.9):Math.atan2(-12,-9.9);$('fps-round').textContent=data.round;$('fps-score-a').textContent=state.score[0];$('fps-score-b').textContent=state.score[1];$('fps-hp').textContent='100';$('fps-result').innerHTML='';}});
    fpsSocket.on('fps:opponent-left',()=>{if(state&&state.mode==='online'){state.done=true;$('fps-result').innerHTML='<div class="fps-result-card"><h2>상대 플레이어가 나갔습니다.</h2><button onclick="exitFantasyFPS()">로비로</button></div>';}});
  }
  fpsPresenceTimer=setInterval(registerFpsPresence,4000);

  // 무기 설정(컨셉·로어)에 완벽히 맞춘 14종 테마 스킨
  const FPS_SKINS=[
    {id:'crystal_sniper',name:'화이트 크리스탈',weapons:['sniper'],effect:'crystal',icon:'💎',price:4999,lore:'빙결 성채의 만년 수정으로 깎아 만든 얼음 저격총. 조준경에 수정 파편이 피어납니다.',primary:'#e8f7ff',light:'#ffffff',accent:'#8be4ff',glow:'#67e8f9'},
    {id:'frost_ghost',name:'설원 유령',weapons:['sniper'],effect:'frost',icon:'❄️',price:180,lore:'눈보라 속에 스며드는 무광 설원 위장 스코프. 냉철한 원샷원킬의 상징입니다.',primary:'#60a5fa',light:'#e0f2fe',accent:'#1e3a8a',glow:'#93c5fd'},
    {id:'ember_rifle',name:'용암 화염',weapons:['assault','burst'],effect:'flame',icon:'🔥',price:180,lore:'용암 요새 열기로 과열된 총열에서 주황빛 불티가 튀어 오르는 돌격 도색입니다.',primary:'#e45b35',light:'#ffd166',accent:'#9a2a12',glow:'#fb923c'},
    {id:'tactical_camo',name:'전술 카모',weapons:['assault','burst'],effect:'tactical',icon:'🪖',price:150,lore:'교차로 사막 시가지 작전용 밀리터리 카모 패턴. 군더더기 없는 실전형 코팅입니다.',primary:'#6b705c',light:'#cb997e',accent:'#3a5a40',glow:'#a3b18a'},
    {id:'mint_pistol',name:'민트 네온',weapons:['pistol','energy_pistol'],effect:'neon',icon:'💠',price:150,lore:'스테이션 야간 플랫폼에서 은은하게 빛나는 사이버 민트 발광 라인입니다.',primary:'#2ec4b6',light:'#b8fff9',accent:'#0f766e',glow:'#5eead4'},
    {id:'gold_sheriff',name:'황금 보안관',weapons:['revolver','pistol'],effect:'gold',icon:'🤠',price:180,lore:'황혼의 교차로를 지키던 전설 보안관의 황동 각인 프레임입니다.',primary:'#d9a036',light:'#fef08a',accent:'#78350f',glow:'#facc15'},
    {id:'plasma_overload',name:'플라즈마 오버로드',weapons:['energy_pistol','exogun'],effect:'plasma',icon:'⚡',price:220,lore:'무한 에너지 코어를 과충전해 푸른 아크 번개가 흐르는 첨단 병기 외형입니다.',primary:'#0ea5e9',light:'#cffafe',accent:'#1d4ed8',glow:'#38bdf8'},
    {id:'cosmic_core',name:'코스믹 코어',weapons:['exogun','energy_pistol'],effect:'cosmic',icon:'🌌',price:250,lore:'외계 성운과 은하핵을 응축한 보라·청록빛 하이테크 코팅입니다.',primary:'#6366f1',light:'#f0abfc',accent:'#312e81',glow:'#a855f7'},
    {id:'inferno_breaker',name:'지옥불 브레이커',weapons:['shotgun'],effect:'flame',icon:'💥',price:180,lore:'근거리에서 방어벽마저 녹여버리는 화산 쇳물 도색 중장갑 산탄총입니다.',primary:'#dc2626',light:'#fed7aa',accent:'#450a0a',glow:'#f97316'},
    {id:'iron_crusher',name:'강철 파쇄기',weapons:['shotgun','revolver'],effect:'iron',icon:'⚙️',price:150,lore:'중공업 강철 리벳을 덧댄 투박하고 묵직한 산업용 프레임입니다.',primary:'#64748b',light:'#e2e8f0',accent:'#1e293b',glow:'#94a3b8'},
    {id:'violet_blade',name:'보이드 바이올렛',weapons:['scythe','spear'],effect:'void',icon:'🔮',price:180,lore:'차원의 틈을 가르는 공허 에너지가 칼날을 감싸는 암흑 병기입니다.',primary:'#8b5cf6',light:'#ede9fe',accent:'#4c1d95',glow:'#c084fc'},
    {id:'crimson_reaper',name:'진홍 사신',weapons:['scythe','spear'],effect:'crimson',icon:'🩸',price:200,lore:'대시할 때마다 붉은 잔상을 남기는 사신의 의식용 블레이드입니다.',primary:'#be123c',light:'#fecdd3',accent:'#4c0519',glow:'#fb7185'},
    {id:'golden_monk',name:'황금 투신',weapons:['fists'],effect:'gold',icon:'🥊',price:180,lore:'이단점프 연계 타격에 금빛 파동을 실어 보내는 무투가의 성스러운 권갑입니다.',primary:'#eab308',light:'#fef9c3',accent:'#854d0e',glow:'#fde047'},
    {id:'jade_guard',name:'비취 수호자',weapons:['medkit','horn','smoke','warpstone','grenade'],effect:'jade',icon:'💚',price:150,lore:'아군의 생존을 돕는 전술 유틸리티에 옥빛 성광 코팅을 입혔습니다.',primary:'#10b981',light:'#d1fae5',accent:'#065f46',glow:'#34d399'},
    {id:'newyear_sunrise',name:'2027 황금 해돋이',weapons:['sniper','assault','burst','spear'],effect:'gold',icon:'🌅',price:220,lore:'2027년 새해 첫 일출의 찬란한 황금·진홍 빛을 담은 한정 기념 스킨입니다.',primary:'#f59e0b',light:'#fef3c7',accent:'#991b1b',glow:'#fbbf24'},
    {id:'newyear_firework',name:'2027 불꽃놀이 축제',weapons:['pistol','revolver','energy_pistol','exogun','shotgun','scythe','fists'],effect:'cosmic',icon:'🎆',price:220,lore:'자정 카운트다운 불꽃이 사방으로 터지는 보라·골드·시안 신년 한정 스킨입니다.',primary:'#a855f7',light:'#fde047',accent:'#1e1b4b',glow:'#f472b6'}
  ];
  function skinMatchesWeapon(skin,weaponId){return !!(skin&&Array.isArray(skin.weapons)&&skin.weapons.includes(weaponId));}

  const FPS_EMOTES=[{id:'wave',name:'인사'}, {id:'gg',name:'굿 게임'}, {id:'dance',name:'댄스'}];
  const FPS_WRAPS=[{id:'black_wrap',name:'전술 블랙',color:'#29333b'}, {id:'cobalt_wrap',name:'코발트',color:'#2875d0'}, {id:'ember_wrap',name:'화염',color:'#d95335'}, {id:'mint_wrap',name:'민트',color:'#28ae91'}];
  const FPS_FINISHERS=[{id:'clean_finish',name:'깔끔한 승리'}, {id:'crystal_finish',name:'크리스탈 버스트'}, {id:'shadow_finish',name:'그림자 마무리'}];
  const LOADOUT_OPTIONS={
    primary:[{id:'assault',name:'돌격소총'},{id:'burst',name:'점사소총'}],
    sniper:[{id:'sniper',name:'저격소총'}],
    secondary:[{id:'pistol',name:'권총'},{id:'energy_pistol',name:'에너지 권총 · ∞탄'},{id:'shotgun',name:'쇼티'},{id:'revolver',name:'리볼버'},{id:'exogun',name:'엑소건 · 649💎'}],
    melee:[{id:'scythe',name:'낫 · 대시'},{id:'spear',name:'스피어 · 던지기'},{id:'fists',name:'주먹 · 이단점프'}],
    utility:[{id:'grenade',name:'수류탄'},{id:'smoke',name:'연막탄'},{id:'warpstone',name:'워프스톤'},{id:'medkit',name:'구급상자 · HP +65'},{id:'horn',name:'전쟁의 뿔 · 10초 가속'}]
  };
  const WEAPON_NAMES={assault:'돌격소총',burst:'점사소총',sniper:'저격소총',pistol:'권총',energy_pistol:'에너지 권총 ∞탄',shotgun:'쇼티',revolver:'리볼버',exogun:'엑소건',scythe:'낫',spear:'스피어',fists:'주먹',grenade:'수류탄',smoke:'연막탄',warpstone:'워프스톤',medkit:'구급상자',horn:'전쟁의 뿔'};
  const WEAPON_ICONS={assault:'🔫',burst:'🔫',sniper:'🎯',pistol:'🔫',energy_pistol:'⚡',shotgun:'💥',revolver:'🤠',exogun:'🌌',scythe:'🌙',spear:'🔱',fists:'🥊',grenade:'💣',smoke:'💨',warpstone:'🔮',medkit:'➕',horn:'📯'};

  function weaponSvgPreview(weaponId,skin){
    const p=skin?skin.primary:'#475569',l=skin?skin.light:'#cbd5e1',a=skin?skin.accent:'#1e293b',g=skin?skin.glow:'#38bdf8';
    if(weaponId==='sniper')return `<svg viewBox="0 0 110 42" width="96" height="36"><rect x="4" y="21" width="22" height="10" rx="2" fill="${a}"/><rect x="24" y="18" width="52" height="9" rx="2" fill="${p}" stroke="${l}" stroke-width="1"/><rect x="74" y="20" width="32" height="4" fill="${l}"/><rect x="34" y="10" width="28" height="7" rx="2" fill="${a}" stroke="${g}" stroke-width="1.2"/><circle cx="48" cy="13.5" r="2.2" fill="${g}"/></svg>`;
    if(weaponId==='assault'||weaponId==='burst')return `<svg viewBox="0 0 110 42" width="96" height="36"><rect x="6" y="20" width="18" height="9" rx="2" fill="${a}"/><rect x="22" y="17" width="56" height="10" rx="2" fill="${p}" stroke="${l}" stroke-width="1"/><rect x="78" y="19" width="22" height="5" fill="${l}"/><polygon points="48,27 56,27 52,39 44,39" fill="${a}" stroke="${g}" stroke-width="1"/><rect x="36" y="12" width="22" height="5" rx="1" fill="${g}"/></svg>`;
    if(weaponId==='shotgun')return `<svg viewBox="0 0 110 42" width="96" height="36"><polygon points="8,24 28,20 28,31 12,35" fill="${a}"/><rect x="26" y="16" width="68" height="9" rx="2" fill="${p}" stroke="${l}" stroke-width="1"/><rect x="48" y="24" width="26" height="6" rx="2" fill="${g}" opacity=".85"/><rect x="92" y="15" width="8" height="11" fill="${l}"/></svg>`;
    if(weaponId==='revolver'||weaponId==='pistol')return `<svg viewBox="0 0 110 42" width="96" height="36"><polygon points="34,20 46,20 42,38 30,38" fill="${a}"/><rect x="32" y="14" width="44" height="9" rx="2" fill="${p}" stroke="${l}" stroke-width="1"/>${weaponId==='revolver'?`<circle cx="48" cy="18.5" r="5" fill="${g}" stroke="${a}" stroke-width="1.5"/>`:''}<rect x="74" y="14" width="6" height="4" fill="${g}"/></svg>`;
    if(weaponId==='energy_pistol'||weaponId==='exogun')return `<svg viewBox="0 0 110 42" width="96" height="36"><polygon points="28,22 40,22 36,37 24,37" fill="${a}"/><path d="M26,14 L72,12 L84,18 L72,24 L26,23 Z" fill="${p}" stroke="${g}" stroke-width="1.5"/><circle cx="52" cy="18" r="5.5" fill="${l}" stroke="${g}" stroke-width="2"/><rect x="82" y="15" width="14" height="6" rx="3" fill="${g}"/></svg>`;
    if(weaponId==='scythe')return `<svg viewBox="0 0 110 42" width="96" height="36"><line x1="18" y1="38" x2="72" y2="8" stroke="${a}" stroke-width="4" stroke-linecap="round"/><path d="M68,9 Q96,6 98,28 Q84,14 63,16 Z" fill="${p}" stroke="${g}" stroke-width="1.5"/></svg>`;
    if(weaponId==='spear')return `<svg viewBox="0 0 110 42" width="96" height="36"><line x1="10" y1="21" x2="78" y2="21" stroke="${a}" stroke-width="4" stroke-linecap="round"/><polygon points="76,13 102,21 76,29 82,21" fill="${p}" stroke="${g}" stroke-width="1.5"/></svg>`;
    if(weaponId==='fists')return `<svg viewBox="0 0 110 42" width="96" height="36"><rect x="20" y="11" width="26" height="22" rx="7" fill="${p}" stroke="${g}" stroke-width="1.8"/><rect x="64" y="11" width="26" height="22" rx="7" fill="${p}" stroke="${g}" stroke-width="1.8"/><line x1="25" y1="19" x2="41" y2="19" stroke="${l}" stroke-width="2"/><line x1="69" y1="19" x2="85" y2="19" stroke="${l}" stroke-width="2"/></svg>`;
    return `<svg viewBox="0 0 110 42" width="96" height="36"><rect x="36" y="8" width="38" height="26" rx="6" fill="${p}" stroke="${g}" stroke-width="1.8"/><rect x="46" y="14" width="18" height="14" rx="3" fill="${l}"/></svg>`;
  }

  function ensureFpsCosmetics(){
    if(typeof player==='undefined'||!player)return;
    let changed=false;
    if(!Array.isArray(player.fpsSkins)){player.fpsSkins=[];changed=true;}
    if(!player.fpsWeaponSkins||typeof player.fpsWeaponSkins!=='object'||Array.isArray(player.fpsWeaponSkins)){player.fpsWeaponSkins={};changed=true;}
    if(!Array.isArray(player.fpsRewardGuns)){player.fpsRewardGuns=[];changed=true;}
    if(!player.fpsLoadout||typeof player.fpsLoadout!=='object'){player.fpsLoadout={primary:'assault',sniper:'sniper',secondary:'pistol',melee:'fists',utility:'medkit'};changed=true;}
    for(const [slot,items] of Object.entries(LOADOUT_OPTIONS))if(!items.some(x=>x.id===player.fpsLoadout[slot])){player.fpsLoadout[slot]=items[0].id;changed=true;}
    if(!Array.isArray(player.fpsOwnedWeapons)){player.fpsOwnedWeapons=['assault','burst','sniper','pistol','shotgun','revolver','scythe','spear','fists','grenade','smoke','warpstone','medkit','horn'];changed=true;}
    if(player.fpsEquippedRewardGun&&!player.fpsRewardGuns.some(g=>g.id===player.fpsEquippedRewardGun)){player.fpsEquippedRewardGun=null;changed=true;}
    if(!Array.isArray(player.fpsWraps)){player.fpsWraps=['black_wrap','cobalt_wrap','ember_wrap','mint_wrap'];changed=true;}
    if(!Array.isArray(player.fpsEmotes)){player.fpsEmotes=FPS_EMOTES.map(x=>x.id);changed=true;}
    if(!Array.isArray(player.fpsFinishers)){player.fpsFinishers=FPS_FINISHERS.map(x=>x.id);changed=true;}
    if(!player.fpsEquippedWrap||!player.fpsWraps.includes(player.fpsEquippedWrap)){player.fpsEquippedWrap=player.fpsWraps[0]||'black_wrap';changed=true;}
    if(!player.fpsEquippedEmote||!player.fpsEmotes.includes(player.fpsEquippedEmote)){player.fpsEquippedEmote=player.fpsEmotes[0]||'wave';changed=true;}
    if(!player.fpsEquippedFinisher||!player.fpsFinishers.includes(player.fpsEquippedFinisher)){player.fpsEquippedFinisher=player.fpsFinishers[0]||'clean_finish';changed=true;}
    if(player.fpsEquippedSkin&&!player.fpsSkins.includes(player.fpsEquippedSkin)){player.fpsEquippedSkin=null;changed=true;}
    if(player.fpsEquippedSkin&&!player.fpsWeaponSkins.sniper){player.fpsWeaponSkins.sniper=player.fpsEquippedSkin;changed=true;}
    for(const [weaponId,skinId] of Object.entries(player.fpsWeaponSkins))if(!Object.values(LOADOUT_OPTIONS).flat().some(item=>item.id===weaponId)||!player.fpsSkins.includes(skinId)){delete player.fpsWeaponSkins[weaponId];changed=true;}
    if(changed)save();
  }
  function ownsCrystal(){return !!(typeof player!=='undefined'&&player&&Array.isArray(player.fpsSkins)&&player.fpsSkins.includes(DIAMOND_SKIN));}
  function bindFpsButton(button,action){if(!button)return;button.type='button';button.removeAttribute('onclick');button.style.pointerEvents='auto';button.style.position='relative';button.style.zIndex='3';button.onclick=function(event){event.preventDefault();event.stopPropagation();action();};}
  function equippedSkin(weaponId){ensureFpsCosmetics();const target=weaponId||(state?selectedLoadoutWeapon(state.weapon||4):player&&player.fpsLoadout&&player.fpsLoadout.sniper);return FPS_SKINS.find(x=>x.id===(player&&player.fpsWeaponSkins&&player.fpsWeaponSkins[target]))||null;}
  function setFPSSkinTargetWeapon(id){fpsSkinTargetWeapon=id;renderFPSArmory();}
  function setFPSSkinFilterMode(mode){fpsSkinFilterMode=mode==='all'?'all':'matched';renderFPSArmory();}
  function equipFpsSkin(id,weaponId=fpsSkinTargetWeapon){
    ensureFpsCosmetics();
    if(!player.fpsSkins.includes(id)){toast('아직 보유하지 않은 스킨입니다.');return;}
    if(!Object.values(LOADOUT_OPTIONS).flat().some(item=>item.id===weaponId)){toast('무기를 찾을 수 없습니다.');return;}
    const skin=FPS_SKINS.find(x=>x.id===id);
    player.fpsWeaponSkins[weaponId]=id;player.fpsEquippedSkin=id;fpsSkinTargetWeapon=weaponId;save();
    const fitMsg=skinMatchesWeapon(skin,weaponId)?' (★ 설정 맞춤 보너스 효과!)':'';
    toast(`${skin?skin.name:'스킨'} · ${WEAPON_NAMES[weaponId]||weaponId} 장착 완료${fitMsg}`);
    renderFPSArmory();
  }
  function buyMatchingFPSSkin(skinId,weaponId=fpsSkinTargetWeapon){
    ensureFpsCosmetics();
    const skin=FPS_SKINS.find(x=>x.id===skinId);if(!skin)return;
    if(player.fpsSkins.includes(skinId)){equipFpsSkin(skinId,weaponId);return;}
    const cost=skin.price||180;
    if((player.diamond||0)<cost){toast(`${skin.name} 스킨은 ${cost.toLocaleString()}💎가 필요합니다.`);return;}
    player.diamond-=cost;player.fpsSkins.push(skinId);player.fpsWeaponSkins[weaponId]=skinId;player.fpsEquippedSkin=skinId;fpsSkinTargetWeapon=weaponId;save();
    toast(`${skin.icon} ${skin.name} 획득! ${WEAPON_NAMES[weaponId]||weaponId}에 바로 장착했습니다.`);
    renderFPSArmory();
  }
  function equipFpsCosmetic(kind,id){ensureFpsCosmetics();const key=kind==='wrap'?'fpsEquippedWrap':kind==='emote'?'fpsEquippedEmote':'fpsEquippedFinisher';const bag=kind==='wrap'?'fpsWraps':kind==='emote'?'fpsEmotes':'fpsFinishers';if(!player[bag].includes(id)){toast('보유 중인 꾸미기만 장착할 수 있습니다.');return;}player[key]=id;save();toast('꾸미기 장착 완료');renderFPSArmory();}
  function equipFpsRewardGun(id){ensureFpsCosmetics();const gun=player.fpsRewardGuns.find(g=>g.id===id);if(!gun)return;player.fpsEquippedRewardGun=id;save();toast(`[${gun.tier}] ${gun.name} 장착 완료`);renderFPSArmory();}
  function equipFPSLoadout(slot,id){ensureFpsCosmetics();if(id==='exogun'&&!player.fpsOwnedWeapons.includes(id)){buyFPSExoGun();return;}if(id==='energy_pistol'&&!player.fpsOwnedWeapons.includes(id)){buyFPSEnergyPistol();return;}if(!player.fpsOwnedWeapons.includes(id)){toast('보유하지 않은 무기입니다.');return;}player.fpsLoadout[slot]=id;fpsSkinTargetWeapon=id;save();toast(`${(LOADOUT_OPTIONS[slot]||[]).find(x=>x.id===id)?.name||id} 장착 완료`);renderFPSArmory();}
  function buyFPSExoGun(){ensureFpsCosmetics();if(player.fpsOwnedWeapons.includes('exogun'))return equipFPSLoadout('secondary','exogun');if((player.diamond||0)<649){toast('엑소건은 649 다이아가 필요합니다.');return;}player.diamond-=649;player.fpsOwnedWeapons.push('exogun');player.fpsLoadout.secondary='exogun';save();toast('엑소건을 구매해 보조 무기에 장착했습니다.');renderFPSArmory();}
  function buyFPSEnergyPistol(){ensureFpsCosmetics();if(player.fpsOwnedWeapons.includes('energy_pistol'))return equipFPSLoadout('secondary','energy_pistol');if((player.diamond||0)<1999){toast('에너지 권총은 1,999 다이아가 필요합니다.');return;}player.diamond-=1999;player.fpsOwnedWeapons.push('energy_pistol');player.fpsLoadout.secondary='energy_pistol';save();toast('에너지 권총 구매 완료 · 탄약 무한');renderFPSArmory();}

  function renderFPSArmory(){
    ensureFpsCosmetics();stop();const area=$('content-area');if(!area)return;
    const weaponOptions=Object.values(LOADOUT_OPTIONS).flat();
    const targetWeapon=weaponOptions.some(item=>item.id===fpsSkinTargetWeapon)?fpsSkinTargetWeapon:(fpsSkinTargetWeapon=player.fpsLoadout.sniper||'sniper');
    const targetSkin=player.fpsWeaponSkins[targetWeapon]||null;
    const filteredSkins=fpsSkinFilterMode==='all'?FPS_SKINS:FPS_SKINS.filter(s=>skinMatchesWeapon(s,targetWeapon));
    const displaySkins=filteredSkins.length?filteredSkins:FPS_SKINS;
    const weaponSkinCards=displaySkins.map(item=>{
      const owned=player.fpsSkins.includes(item.id),active=targetSkin===item.id,isMatch=skinMatchesWeapon(item,targetWeapon);
      const fitLabel=isMatch?'<span class="fps-fit-badge">★ 설정 맞춤</span>':'';
      const costText=(item.price||180).toLocaleString()+'💎 구매';
      return `<article class="fps-cosmetic-card ${active?'equipped':''} ${isMatch?'lore-match':''}">
        ${fitLabel}
        <div class="fps-cosmetic-preview fps-weapon-svg-box" style="--skin-color:${item.primary};--skin-light:${item.light};border:1px solid ${item.glow}">${weaponSvgPreview(targetWeapon,item)}</div>
        <b>${item.icon||'🎨'} ${item.name}</b>
        <span class="fps-skin-lore">${item.lore||''}</span>
        <span>${active?'이 무기에 장착 중':owned?'보유 중':'미보유'}</span>
        ${owned
          ? `<button onclick="equipFpsSkin('${item.id}','${targetWeapon}')">${active?'장착됨':'이 무기에 장착'}</button>`
          : `<button class="fps-primary" onclick="buyMatchingFPSSkin('${item.id}','${targetWeapon}')">${costText}</button>`}
      </article>`;
    }).join('');
    const cards=(items,owned,equipped,kind)=>items.map(item=>{const has=owned.includes(item.id),active=equipped===item.id;return `<article class="fps-cosmetic-card ${active?'equipped':''}"><div class="fps-cosmetic-preview" style="--skin-color:${item.primary||item.color||'#64748b'};--skin-light:${item.light||'#cbd5e1'}">${kind==='wrap'?'◩':kind==='emote'?'🙂':'✨'}</div><b>${item.name}</b><span>${active?'장착 중':has?'보유':'미보유'}</span><button ${has?'':'disabled'} onclick="equipFpsCosmetic('${kind}','${item.id}')">${active?'장착됨':has?'장착':'잠김'}</button></article>`;}).join('');
    const gunCards=player.fpsRewardGuns.length?player.fpsRewardGuns.map(g=>`<article class="fps-cosmetic-card ${player.fpsEquippedRewardGun===g.id?'equipped':''}"><div class="fps-cosmetic-preview">🔫</div><b>${g.name}</b><span>${g.tier} · 공격력 ${g.atk}</span><button onclick="equipFpsRewardGun('${g.id}')">${player.fpsEquippedRewardGun===g.id?'장착 중':'장착'}</button></article>`).join(''):'<p class="fps-note">실제 플레이어 대전에서 승리하면 총을 획득합니다. 최고 보상은 영원한 등급입니다.</p>';
    const loadoutCards=Object.entries(LOADOUT_OPTIONS).map(([slot,items])=>`<div class="fps-panel"><h3>${({primary:'주무기 · 돌격/점사',sniper:'주무기 · 저격소총',secondary:'보조 무기',melee:'근접 무기',utility:'유틸리티'})[slot]}</h3><div class="fps-cosmetic-grid">${items.map(item=>{const owned=player.fpsOwnedWeapons.includes(item.id),active=player.fpsLoadout[slot]===item.id,wSkin=FPS_SKINS.find(s=>s.id===player.fpsWeaponSkins[item.id]);return `<article class="fps-cosmetic-card ${active?'equipped':''}"><div class="fps-cosmetic-preview fps-weapon-svg-box" style="--skin-color:${wSkin?wSkin.primary:'#334155'};--skin-light:${wSkin?wSkin.light:'#94a3b8'}">${weaponSvgPreview(item.id,wSkin)}</div><b>${WEAPON_ICONS[item.id]||''} ${item.name}</b><span>${active?'장착 중':owned?'보유':'잠김'}${wSkin?` · ${wSkin.icon}`:''}</span><button ${(item.id==='exogun'||item.id==='energy_pistol')&&!owned?'class="fps-primary"':''} onclick="${item.id==='exogun'&&!owned?'buyFPSExoGun()':item.id==='energy_pistol'&&!owned?'buyFPSEnergyPistol()':`equipFPSLoadout('${slot}','${item.id}')`}">${item.id==='exogun'&&!owned?'649💎 구매':item.id==='energy_pistol'&&!owned?'1,999💎 구매 · ∞탄':active?'장착 중':'장착'}</button></article>`;}).join('')}</div></div>`).join('');
    area.innerHTML=`<section class="fps-shell"><header class="fps-head" style="background:${theme().headGrad};border-color:${theme().border}"><div><small>FPS ARMORY · LORE SKINS</small><h2>장비실 · 무기 설정 맞춤 스킨</h2><p>무기마다 고유한 설정(빙결·화염·플라즈마·공허·황금)에 맞는 스킨과 실루엣이 적용됩니다.</p></div><button onclick="openFantasyFPS()">← FPS 로비</button></header>${loadoutCards}<div class="fps-panel"><h3>대전 승리 무기</h3><div class="fps-cosmetic-grid">${gunCards}</div></div><div class="fps-panel"><h3>무기별 설정 맞춤 스킨 (16종)</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;"><label>스킨을 입힐 무기 <select id="fps-skin-target" onchange="setFPSSkinTargetWeapon(this.value)">${weaponOptions.map(item=>`<option value="${item.id}" ${item.id===targetWeapon?'selected':''}>${WEAPON_ICONS[item.id]||''} ${item.name}</option>`).join('')}</select></label><button class="${fpsSkinFilterMode==='matched'?'fps-primary':''}" onclick="setFPSSkinFilterMode('matched')">★ 설정 맞춤만</button><button class="${fpsSkinFilterMode==='all'?'fps-primary':''}" onclick="setFPSSkinFilterMode('all')">전체 스킨 (16)</button></div><p class="fps-note">현재 선택: <b>${WEAPON_NAMES[targetWeapon]||targetWeapon}</b> · 장착 스킨: ${targetSkin?`<b>${(FPS_SKINS.find(x=>x.id===targetSkin)||{}).name||targetSkin}</b>`:'기본'}</p><div class="fps-cosmetic-grid">${weaponSkinCards}</div></div><div class="fps-panel"><h3>무기 랩</h3><div class="fps-cosmetic-grid">${cards(FPS_WRAPS,player.fpsWraps,player.fpsEquippedWrap,'wrap')}</div></div><div class="fps-panel"><h3>이모트</h3><div class="fps-cosmetic-grid">${cards(FPS_EMOTES,player.fpsEmotes,player.fpsEquippedEmote,'emote')}</div><button class="fps-primary" onclick="previewFPSEmote()">장착 이모트 미리보기</button></div><div class="fps-panel"><h3>피니셔</h3><div class="fps-cosmetic-grid">${cards(FPS_FINISHERS,player.fpsFinishers,player.fpsEquippedFinisher,'finisher')}</div><p class="fps-note">장착한 피니셔는 매치 승리 화면에 표시됩니다.</p></div></section>`;
    const back=area.querySelector('.fps-head button');bindFpsButton(back,lobby);
  }
  function previewFPSEmote(){ensureFpsCosmetics();const names={wave:'👋 인사!',gg:'🤝 굿 게임!',dance:'🕺 댄스!'};toast(names[player.fpsEquippedEmote]||'이모트 미리보기');}
  function emoteLabel(id){return ({wave:'👋 인사!',gg:'🤝 굿 게임!',dance:'🕺 댄스!'})[id]||'🙂';}
  function popEmote(id,remote=false){const el=$(remote?'fps-opponent-emote':'fps-emote-pop');if(!el)return;el.textContent=emoteLabel(id);el.classList.remove('show');void el.offsetWidth;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1300);}
  function triggerFPSEmote(){if(!state||state.done||Date.now()-(state.lastEmote||0)<1200)return;state.lastEmote=Date.now();ensureFpsCosmetics();popEmote(player.fpsEquippedEmote);if(state.mode==='online'&&fpsSocket)fpsSocket.emit('fps:emote',{emote:player.fpsEquippedEmote});}
  function save(){if(window.saveGame) saveGame();}

  function renderMapPreviewHtml(id){
    const t=theme(id);
    return `<div class="fps-map-preview" style="background:linear-gradient(135deg,${t.sky[0]},${t.sky[1]} 65%,${t.floor[0]});border-color:${t.border}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><b>${t.icon} ${t.name}</b><span class="fps-map-badge">${t.badge}</span></div>
      <p style="margin:6px 0 4px;font-size:12.5px;color:#f8fafc;opacity:.92">${t.desc}</p>
      <small style="color:#fde68a">💡 ${t.tactic}</small>
    </div>`;
  }
  function lobby(){
    stop();
    const area=$('content-area'); if(!area)return;
    ensureFpsCosmetics();
    if(player&&player.fpsMapId&&FPS_MAPS[player.fpsMapId]){selectedMapId=player.fpsMapId;MAP=FPS_MAPS[selectedMapId];SIZE=MAP.length;}
    const t=theme(selectedMapId);
    const mapBtns=Object.values(FPS_MAP_THEMES).map(m=>`<button type="button" class="fps-map-btn ${m.id===selectedMapId?'active':''}" style="border-color:${m.border}" onclick="selectFPSMap('${m.id}')">${m.icon} ${m.name}</button>`).join('');
    area.innerHTML=`<section class="fps-shell"><header class="fps-head" id="fps-lobby-head" style="background:${t.headGrad};border-color:${t.border}"><div><small>FANTASY ARENA · 3D FPS (${t.badge})</small><h2 id="fps-lobby-title">${t.icon} ${t.name}</h2><p>4개 지역별 전용 비주얼·날씨·미니맵과 무기 설정 맞춤 스킨을 체험하세요.</p></div><button onclick="renderTown()">← 마을로</button></header>
    <div class="fps-lobby-grid"><article class="fps-panel"><h3>매치 로비</h3><p>AI와 5라운드 대전하거나 사격 훈련장에서 킬스트릭 콤보와 효과음을 테스트하세요.</p><div class="fps-map-grid">${mapBtns}</div><div id="fps-map-preview-box">${renderMapPreviewHtml(selectedMapId)}</div><p style="margin-top:8px"><b>이동</b> WASD · <b>조준</b> 마우스/←→ · <b>발사</b> 클릭 · <b>점프</b> Space · <b>슬라이딩</b> C/Shift · <b>무기</b> 1–5</p><button class="fps-primary" onclick="startFantasyFPS('ai')">🤖 AI 연습</button> <button class="fps-primary" onclick="startFantasyFPS('training')">🎯 사격 훈련장</button> <button class="fps-primary" onclick="queueFPSOnline()">🌐 자동 매칭</button> <button onclick="cancelFPSQueue()">대기 취소</button><p id="fps-queue-status" class="fps-note"></p><h4>온라인 플레이어에게 초대 우편</h4><p class="fps-note">접속 중인 사람에게만 실시간 FPS 대전 신청을 보냅니다.</p><button onclick="requestOnlineFPSPlayers()">온라인 목록 새로고침</button><div id="fps-online-list" class="fps-note">온라인 목록 불러오는 중…</div></article>
    <article class="fps-panel"><h3>장비 · 설정 맞춤 스킨 상점</h3><p>각 무기의 설정(빙결/화염/플라즈마/공허/황금/2027 새해)에 맞는 16종의 전용 스킨을 만나보세요.</p><div class="fps-shop-row"><span>기본 무기 세트</span><button onclick="buyFPSLoadout()">10,000G 구매</button></div><div class="fps-shop-row"><span>에너지 권총 · 탄약 무한</span><button onclick="buyFPSEnergyPistol()">1,999💎 구매</button></div><div class="fps-shop-row"><span>화이트 크리스탈 저격총 스킨</span><button class="fps-crystal" onclick="buyCrystalSniper()">4,999💎 구매</button></div><div class="fps-shop-row"><span>스킨 케이스 (16종 랜덤 · 다이아)</span><button onclick="openFPSSkinCase()">250💎 열기</button></div><p class="fps-note">스킨 케이스는 게임 안 다이아로 열립니다. 외부 결제는 연결되어 있지 않습니다.</p><div id="fps-owned-skins">${ownsCrystal()?'💎 크리스탈 저격총 보유':'보유 스킨 없음'}</div><p class="fps-note">저격총은 주무기 슬롯의 선택 옵션이며 라운드 사이에 교체할 수 있습니다.</p><button class="fps-primary" onclick="openFPSArmory()">🧰 장비실 · 맞춤 스킨/이모트 장착</button></article></div>
    <div class="fps-panel fps-map-note"><b>⚡ 신규 업데이트</b> · 지역별 날씨 파티클(눈·모래바람·네온비·불티), 라이브 미니맵, Web Audio 무기 타격음, 연속 명중 킬스트릭 & 골드/경험치 보상이 적용되었습니다!</div></section>`;
    const shop=area.querySelector('.fps-lobby-grid .fps-panel:nth-child(2)');
    if(shop){
      const actions=[buyFPSLoadout,buyFPSEnergyPistol,buyCrystalSniper,openFPSSkinCase];
      shop.querySelectorAll('.fps-shop-row button').forEach(function(button,index){bindFpsButton(button,actions[index]||function(){});});
      bindFpsButton(shop.querySelector('button[onclick="openFPSArmory()"]'),renderFPSArmory);
      const crystalButton=shop.querySelector('.fps-crystal');
      if(crystalButton&&ownsCrystal())crystalButton.textContent='보유 중 · 장비실에서 착용';
    }
    const ownedLabel=$('fps-owned-skins');
    if(ownedLabel){const active=equippedSkin();ownedLabel.textContent=player.fpsSkins.length?`보유 스킨 ${player.fpsSkins.length}/${FPS_SKINS.length}개 · 장착: ${active?active.name:'없음'}`:'보유 스킨 없음';}
    requestOnlineFPSPlayers();
  }
  function buyFPSLoadout(){
    if(typeof player==='undefined'||!player)return;
    if((player.gold||0)<10000){toast('기본 무기 세트는 10,000G가 필요합니다.');return;}
    player.gold-=10000; player.fpsLoadoutOwned=true; save(); toast('기본 무기 세트를 획득했습니다.'); lobby();
  }
  function buyCrystalSniper(){
    if(typeof player==='undefined'||!player)return;
    if(ownsCrystal()){toast('장비실에서 크리스탈 저격총 스킨을 착용할 수 있습니다.');renderFPSArmory();return;}
    if((player.diamond||0)<4999){toast('다이아가 부족합니다. (4,999💎 필요)');return;}
    player.diamond-=4999; player.fpsSkins=player.fpsSkins||[]; player.fpsWeaponSkins=player.fpsWeaponSkins||{}; player.fpsSkins.push(DIAMOND_SKIN); player.fpsWeaponSkins.sniper=DIAMOND_SKIN; player.fpsEquippedSkin=DIAMOND_SKIN; fpsSkinTargetWeapon='sniper'; save(); toast('화이트 크리스탈 스킨을 획득해 저격총에 장착했습니다.'); renderFPSArmory();
  }
  function openFPSSkinCase(){
    if(typeof player==='undefined'||!player)return;
    if((player.diamond||0)<250){toast('케이스를 열려면 250💎가 필요합니다.');return;}
    player.diamond-=250; player.fpsSkins=player.fpsSkins||[];
    const available=FPS_SKINS.filter(x=>!player.fpsSkins.includes(x.id));
    if(!available.length){player.diamond+=250;save();toast('모든 케이스 스킨을 보유 중이라 다이아를 돌려드렸습니다.');renderFPSArmory();return;}
    const skin=available[Math.floor(Math.random()*available.length)];
    player.fpsSkins.push(skin.id);player.fpsWeaponSkins=player.fpsWeaponSkins||{};
    const autoTarget=(skin.weapons&&skin.weapons[0])||fpsSkinTargetWeapon;
    player.fpsWeaponSkins[autoTarget]=skin.id;player.fpsEquippedSkin=skin.id;fpsSkinTargetWeapon=autoTarget;
    save(); toast(`케이스 결과: ${skin.icon} ${skin.name} 획득! (${WEAPON_NAMES[autoTarget]||autoTarget} 자동 장착)`); renderFPSArmory();
  }
  function queueFPSOnline(){
    if(!fpsSocket){toast('온라인 대전 서버 연결을 사용할 수 없습니다.');return;}
    const status=$('fps-queue-status');if(status)status.textContent='서버에 연결하는 중…';
    fpsSocket.emit('fps:queue',{nickname:typeof player!=='undefined'&&player&&player.nickname||'플레이어',mapId:selectedMapId});
  }
  function selectFPSMap(id){
    if(!FPS_MAPS[id])return;
    selectedMapId=id;MAP=FPS_MAPS[id];SIZE=MAP.length;initWeatherParticles();
    if(typeof player!=='undefined'&&player){player.fpsMapId=id;save();}
    const t=theme(id);
    const preview=$('fps-map-preview-box');if(preview)preview.innerHTML=renderMapPreviewHtml(id);
    const title=$('fps-lobby-title');if(title)title.textContent=`${t.icon} ${t.name}`;
    const head=$('fps-lobby-head');if(head){head.style.background=t.headGrad;head.style.borderColor=t.border;}
    document.querySelectorAll('.fps-map-btn').forEach(btn=>btn.classList.toggle('active',btn.getAttribute('onclick')?.includes(`'${id}'`)));
  }
  function cancelFPSQueue(){if(fpsSocket)fpsSocket.emit('fps:cancel-queue');const status=$('fps-queue-status');if(status)status.textContent='대기열에서 나왔습니다.';}
  function startFantasyFPS(mode='ai',match=null){
    selectedMapId=FPS_MAPS[match?.mapId]?match.mapId:(FPS_MAPS[player?.fpsMapId]?player.fpsMapId:selectedMapId);
    MAP=FPS_MAPS[selectedMapId];SIZE=MAP.length;initWeatherParticles();
    stop();ensureFpsCosmetics(); const area=$('content-area'); if(!area)return;
    const t=theme(selectedMapId);
    const slot=match?match.slot:0;
    state={mode,roomId:match&&match.roomId,slot,opponentNickname:match&&match.opponentNickname||'연습 AI',x:slot===0?2.5:12.4,y:slot===0?1.5:13.5,a:slot===0?Math.atan2(12,9.9):Math.atan2(-12,-9.9),hp:100,enemy:slot===0?{x:12.4,y:13.5,hp:100}:{x:2.5,y:1.5,hp:100},score:match?(slot===0?match.score:[match.score[1],match.score[0]]):[0,0],round:match&&match.round||1,aim:false,flash:0,done:false,owned:!!(player&&player.fpsLoadoutOwned),jumpZ:0,jumpV:0,onGround:true,slideLeft:0,lastOnlineUpdate:0,enemyFireLeft:.8,enemyStrafe:1,trainingHits:0,trainingShots:0,hitCombo:0,roundStreak:0,hitFlash:0,hurtFlash:0,dmgFloats:[],streakBanner:'',streakBannerUntil:0};
    if(mode==='training'){state.x=2.5;state.y=1.5;state.a=0;state.enemy={x:6.5,y:1.5,hp:60,training:true};}
    area.innerHTML=`<section class="fps-shell"><div class="fps-hud" style="border:1px solid ${t.border}"><button onclick="exitFantasyFPS()">나가기</button><b>${t.icon} ${t.name}</b><b>${mode==='training'?'사격 훈련장':'ROUND'} <span id="fps-round">${state.round}</span>${mode==='training'?' · 표적 명중 <span id="fps-training-hits">0</span>':' / 5'}</b><span>나 <strong id="fps-score-a">${state.score[0]}</strong> : <strong id="fps-score-b">${state.score[1]}</strong> ${mode==='online'?state.opponentNickname:mode==='training'?'이동 표적':'AI'}</span><span>HP <b id="fps-hp">100</b></span><span id="fps-combo-badge" class="fps-combo-badge"></span><span id="fps-weapon-label">주무기</span><button id="fps-mute-btn" onclick="toggleFPSMute()">${fpsMuted?'🔇 음소거':'🔊 효과음'}</button><button onclick="triggerFPSEmote()">이모트 · B</button></div><div class="fps-stage" style="border-color:${t.border}"><canvas id="fps-canvas" width="900" height="520" tabindex="0"></canvas><div class="fps-crosshair" id="fps-crosshair">+</div><div class="fps-hit" id="fps-hit"></div><div id="fps-emote-pop" class="fps-emote-pop"></div><div id="fps-opponent-emote" class="fps-emote-pop opponent"></div><div class="fps-touch-controls"><button onpointerdown="fpsHold('w',true)" onpointerup="fpsHold('w',false)" onpointercancel="fpsHold('w',false)">앞</button><button onpointerdown="fpsHold('a',true)" onpointerup="fpsHold('a',false)" onpointercancel="fpsHold('a',false)">◀</button><button onpointerdown="fpsHold('s',true)" onpointerup="fpsHold('s',false)" onpointercancel="fpsHold('s',false)">뒤</button><button onpointerdown="fpsHold('d',true)" onpointerup="fpsHold('d',false)" onpointercancel="fpsHold('d',false)">▶</button><button onpointerdown="fpsHold('arrowleft',true)" onpointerup="fpsHold('arrowleft',false)" onpointercancel="fpsHold('arrowleft',false)">↶</button><button onpointerdown="fpsHold('arrowright',true)" onpointerup="fpsHold('arrowright',false)" onpointercancel="fpsHold('arrowright',false)">↷</button><button onpointerdown="fpsJump()">점프</button><button onpointerdown="fpsHold('shift',true)" onpointerup="fpsHold('shift',false)" onpointercancel="fpsHold('shift',false)">슬라이드</button><button onpointerdown="fpsShoot()">발사</button><button onpointerdown="fpsUtility()">유틸</button><button onpointerdown="fpsSpecial()">특수</button><button onpointerdown="fpsMelee()">근접 F</button></div></div><p class="fps-controls">WASD 이동 · 마우스/←→ 회전 · 클릭 발사 · Space 점프 · C/Shift 슬라이딩 · 우클릭 조준 · 1–5 무기 · F 근접 · Q 낫 대시 · B 이모트</p><div id="fps-result"></div></section>`;
    canvas=$('fps-canvas'); ctx=canvas.getContext('2d'); canvas.focus();selectWeapon(4);
    canvas.addEventListener('click',()=>canvas.requestPointerLock&&canvas.requestPointerLock());
    document.addEventListener('pointerlockchange',lockChange); document.addEventListener('mousemove',mouseMove);
    canvas.addEventListener('contextmenu',e=>e.preventDefault()); canvas.addEventListener('mousedown',mouseDown); canvas.addEventListener('mouseup',mouseUp);
    window.addEventListener('keydown',keyDown); window.addEventListener('keyup',keyUp);
    last=performance.now(); raf=requestAnimationFrame(frame);
  }
  function lockChange(){}
  function mouseMove(e){if(state&&document.pointerLockElement===canvas){state.a+=e.movementX*.003;state.pitch=Math.max(-180,Math.min(180,(state.pitch||0)-e.movementY*.55));}}
  function mouseDown(e){if(!state)return;if(e.button===0){state.fireHeld=true;shoot();}if(e.button===2)state.aim=[1,4,5].includes(state.weapon);}
  function mouseUp(e){if(state&&e.button===0)state.fireHeld=false;if(state&&e.button===2)state.aim=false;}
  function keyDown(e){if(!state)return;const k=e.key.toLowerCase();keys[k]=true;if([' ','arrowleft','arrowright','arrowup','arrowdown'].includes(k))e.preventDefault();if(k===' '&&!e.repeat)jump();if(k==='b'&&!e.repeat)triggerFPSEmote();if((k==='c'||k==='shift')&&!e.repeat)beginSlide();if(k==='g'&&!e.repeat)useUtility();if(k==='f'&&!e.repeat)useMeleeSkill();if(k==='q'&&!e.repeat&&selectedLoadoutWeapon(2)==='scythe')scytheDash();if(k==='arrowleft')state.a-=.12;if(k==='arrowright')state.a+=.12;if('12345'.includes(k))selectWeapon(Number(k));}
  function keyUp(e){keys[e.key.toLowerCase()]=false;}
  function selectedLoadoutWeapon(slot){const map={1:'secondary',2:'melee',3:'utility',4:'primary',5:'sniper'},key=map[slot];return player&&player.fpsLoadout&&player.fpsLoadout[key]||({1:'pistol',2:'fists',3:'medkit',4:'assault',5:'sniper'})[slot];}
  function selectWeapon(n){const labels={1:'보조 · ',2:'근접 · ',3:'유틸 · ',4:'주무기 · ',5:'주무기 · '},id=selectedLoadoutWeapon(n),reward=player&&player.fpsRewardGuns&&player.fpsRewardGuns.find(g=>g.id===player.fpsEquippedRewardGun),skin=equippedSkin(id);$('fps-weapon-label').textContent=(n===4&&reward?`주무기 · ${reward.name}`:`${labels[n]||labels[4]}${WEAPON_NAMES[id]||id}`)+(skin?` [${skin.icon}${skin.name}]`:'');state.weapon=n;if(n!==5)state.aim=false;}
  function wall(x,y){const r=0.22;const c=(px,py)=>{const mx=Math.floor(px),my=Math.floor(py);return mx<0||my<0||mx>=SIZE||my>=SIZE||MAP[my][mx]!=='0';};return c(x-r,y-r)||c(x+r,y-r)||c(x-r,y+r)||c(x+r,y+r);}
  function nextOpenCell(x,y,targetX,targetY){
    const sx=Math.floor(x),sy=Math.floor(y),tx=Math.floor(targetX),ty=Math.floor(targetY),queue=[[sx,sy]],seen=new Set([`${sx},${sy}`]),first=new Map();
    for(let i=0;i<queue.length;i++){
      const [cx,cy]=queue[i];if(cx===tx&&cy===ty)return first.get(`${cx},${cy}`)||[cx,cy];
      for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+ox,ny=cy+oy,key=`${nx},${ny}`;if(seen.has(key)||wall(nx+.5,ny+.5))continue;seen.add(key);first.set(key,cx===sx&&cy===sy?[nx,ny]:(first.get(`${cx},${cy}`)||[cx,cy]));queue.push([nx,ny]);}
    }
    return null;
  }
  function clearRay(x,y,a,max=12){for(let d=.12;d<max;d+=.08){if(wall(x+Math.cos(a)*d,y+Math.sin(a)*d))return d;}return max;}

  function registerHitEffect(damage,isOneShot){
    if(!state)return;
    state.hitCombo=(state.hitCombo||0)+1;
    state.hitFlash=.2;
    playFpsSfx('hit');
    state.dmgFloats.push({text:isOneShot?`CRITICAL -${damage}!`:`-${damage}`,x:450+(Math.random()-.5)*46,y:215+(Math.random()-.5)*22,life:.85,color:isOneShot?'#fef08a':'#fde68a'});
    const badge=$('fps-combo-badge');
    if(badge)badge.textContent=state.hitCombo>=2?`🔥 ${state.hitCombo}연속 명중!`:'';
    if(isOneShot){state.streakBanner='💀 원샷 원킬! 일격 필살!';state.streakBannerUntil=Date.now()+1800;playFpsSfx('streak');}
    else if(state.hitCombo===3){state.streakBanner='⚡ 3연속 명중! 정밀 사격!';state.streakBannerUntil=Date.now()+1500;playFpsSfx('streak');}
    else if(state.hitCombo>=5){state.streakBanner=`👑 ${state.hitCombo}콤보 폭주 중!`;state.streakBannerUntil=Date.now()+1500;playFpsSfx('streak');}
    const hitEl=$('fps-hit');
    if(hitEl){hitEl.textContent=isOneShot?'HEADSHOT!':'HIT';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},220);}
  }
  function sfxForWeapon(id){
    if(id==='sniper')return 'sniper';
    if(id==='shotgun')return 'shotgun';
    if(id==='energy_pistol'||id==='exogun')return 'plasma';
    if(id==='scythe'||id==='spear'||id==='fists')return 'melee';
    return 'gun';
  }

  function shoot(){
    if(!state||state.done)return;
    const slot=state.weapon||4,id=selectedLoadoutWeapon(slot),profile={assault:{delay:150,range:9,spread:state.aim?.045:.14,damage:32},burst:{delay:520,range:10,spread:state.aim?.035:.1,damage:52},sniper:{delay:900,range:14,spread:state.aim?.1:.035,damage:100},pistol:{delay:260,range:8,spread:.17,damage:30},shotgun:{delay:650,range:5,spread:.48,damage:62},revolver:{delay:600,range:9,spread:.12,damage:68},exogun:{delay:300,range:10,spread:.12,damage:48},energy_pistol:{delay:190,range:10,spread:.08,damage:42},scythe:{delay:420,range:2,spread:.8,damage:82},spear:{delay:500,range:2.2,spread:.65,damage:65},fists:{delay:280,range:1.5,spread:.9,damage:28},grenade:{delay:800,range:8,spread:.6,damage:45},smoke:{delay:500,range:0,spread:1,damage:0},warpstone:{delay:600,range:0,spread:1,damage:0},medkit:{delay:600,range:0,spread:1,damage:0},horn:{delay:600,range:0,spread:1,damage:0}}[id]||{delay:220,range:9,spread:.14,damage:35};
    if(slot===3){useUtility();return;}
    if(Date.now()-(state.lastShot||0)<profile.delay)return;
    state.lastShot=Date.now();
    playFpsSfx(sfxForWeapon(id));
    const dist=Math.hypot(state.enemy.x-state.x,state.enemy.y-state.y),angle=Math.atan2(state.enemy.y-state.y,state.enemy.x-state.x),delta=Math.atan2(Math.sin(angle-state.a),Math.cos(angle-state.a));
    if(state.mode==='online'){fpsSocket.emit('fps:fire',{weapon:slot,weaponId:id,aim:state.aim});state.flash=5;return;}
    state.trainingShots++;
    const hit=Math.abs(delta)<profile.spread&&dist<profile.range&&clearRay(state.x,state.y,angle,dist+.1)>dist;
    if(hit){
      const isCrit=id==='sniper'||profile.damage>=80;
      state.enemy.hp-=profile.damage;
      registerHitEffect(profile.damage,isCrit);
      if(state.mode==='training'){state.trainingHits++;$('fps-training-hits').textContent=state.trainingHits;}
    }else{
      state.hitCombo=0;
      const badge=$('fps-combo-badge');if(badge)badge.textContent='';
      if($('fps-hit'))$('fps-hit').textContent='';
    }
    state.flash=5;
    if(state.enemy.hp<=0){
      if(state.mode==='training'){state.enemy={x:4.5+Math.random()*2.4,y:1.5,hp:60,training:true,moveDir:Math.random()<.5?-1:1};$('fps-hit').textContent='표적 명중!';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},500);}
      else finishRound(true);
    }
  }
  function quickMelee(combo=false){
    if(!state||state.done)return;const id=selectedLoadoutWeapon(2),profiles={scythe:{delay:420,range:2.5,arc:.72,damage:82},spear:{delay:500,range:2.8,arc:.42,damage:65},fists:{delay:280,range:1.8,arc:.62,damage:32}};
    const profile=profiles[id]||profiles.fists;
    if(id==='fists'&&!combo)state.fistComboUntil=Date.now()+900;
    if(!combo&&Date.now()-(state.lastMeleeAt||0)<profile.delay)return;state.lastMeleeAt=Date.now();state.meleeSwingUntil=Date.now()+180;state.flash=5;playFpsSfx('melee');
    if(state.mode==='online'){fpsSocket.emit('fps:fire',{weapon:2,weaponId:id==='fists'&&combo?'fist_combo':id,aim:false});return;}
    const dx=state.enemy.x-state.x,dy=state.enemy.y-state.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),delta=Math.atan2(Math.sin(angle-state.a),Math.cos(angle-state.a));
    const hit=dist<profile.range&&Math.abs(delta)<profile.arc&&clearRay(state.x,state.y,angle,dist+.1)>dist;
    if(hit){const dmg=combo?Math.round(profile.damage*1.2):profile.damage;state.enemy.hp-=dmg;registerHitEffect(dmg,combo);$('fps-hit').textContent=combo?'이단점프 타격!':'근접 명중!';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},250);if(state.mode==='training'){state.trainingHits++;$('fps-training-hits').textContent=state.trainingHits;}}
    else{$('fps-hit').textContent='빗나감';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},180);}
    if(state.enemy.hp<=0){if(state.mode==='training'){state.enemy={x:4.5+Math.random()*2.4,y:1.5,hp:60,training:true,moveDir:Math.random()<.5?-1:1};}else finishRound(true);}
  }
  function useMeleeSkill(){if(!state||state.done)return;const id=selectedLoadoutWeapon(2);if(id==='scythe')scytheDash();else if(id==='spear')throwSpear();else quickMelee();}
  function fpsMelee(){useMeleeSkill();}
  function useUtility(){
    if(!state||state.done||Date.now()<(state.utilityReadyAt||0))return;state.utilityReadyAt=Date.now()+850;const id=selectedLoadoutWeapon(3);
    if(state.mode==='online'){fpsSocket.emit('fps:utility',{kind:id,x:state.x,y:state.y,angle:state.a});return;}
    if(id==='medkit'){state.hp=Math.min(100,state.hp+65);$('fps-hp').textContent=Math.ceil(state.hp);playFpsSfx('streak');toast('구급상자 사용 · HP +65');}
    else if(id==='horn'){state.speedBoostUntil=Date.now()+10000;playFpsSfx('streak');toast('전쟁의 뿔 · 10초 동안 이동 속도 증가');}
    else if(id==='warpstone'){const nx=state.x+Math.cos(state.a)*2.2,ny=state.y+Math.sin(state.a)*2.2;if(!wall(nx,ny)){state.x=nx;state.y=ny;playFpsSfx('plasma');toast('워프스톤으로 전방 이동');}else toast('앞쪽이 막혀 워프할 수 없습니다.');}
    else if(id==='grenade'){playFpsSfx('shotgun');const d=Math.hypot(state.enemy.x-state.x,state.enemy.y-state.y),a=Math.atan2(state.enemy.y-state.y,state.enemy.x-state.x);if(d<5&&clearRay(state.x,state.y,a,d+.1)>d){state.enemy.hp-=45;registerHitEffect(45,false);toast('수류탄 명중!');if(state.enemy.hp<=0)finishRound(true);}else toast('수류탄이 빗나갔습니다.');}
    else if(id==='smoke'){state.smokeUntil=Date.now()+4500;toast('연막탄 투척 · 시야를 가립니다.');}
  }
  function throwSpear(){if(!state||state.done)return;playFpsSfx('melee');if(state.mode==='online'){fpsSocket.emit('fps:fire',{weapon:2,weaponId:'spear_throw',aim:false});state.flash=5;return;}const d=Math.hypot(state.enemy.x-state.x,state.enemy.y-state.y),a=Math.atan2(state.enemy.y-state.y,state.enemy.x-state.x),delta=Math.atan2(Math.sin(a-state.a),Math.cos(a-state.a));if(d<8&&Math.abs(delta)<.18&&clearRay(state.x,state.y,a,d+.1)>d){state.enemy.hp-=48;registerHitEffect(48,false);toast('스피어 투척 명중!');if(state.enemy.hp<=0)finishRound(true);}else toast('스피어가 빗나갔습니다.');}
  function useSpecial(){if(!state||state.weapon!==2)return;const kind=selectedLoadoutWeapon(2);if(kind==='scythe')scytheDash();else if(kind==='spear')throwSpear();else jump();}
  function scytheDash(){if(!state||state.done||Date.now()<(state.dashUntil||0))return;state.dashUntil=Date.now()+1600;playFpsSfx('melee');if(state.mode==='online'){fpsSocket.emit('fps:ability',{kind:'dash'});return;}const nx=state.x+Math.cos(state.a)*1.45,ny=state.y+Math.sin(state.a)*1.45;if(!wall(nx,ny)){state.x=nx;state.y=ny;state.slideLeft=.2;toast('낫 대시!');}}

  function grantFpsMatchRewards(won){
    if(typeof player==='undefined'||!player)return '';
    const bonusGold=won?(1200+(state.roundStreak||0)*300):250;
    const bonusExp=won?180:50;
    const bonusDia=won?15:0;
    player.gold=(player.gold||0)+bonusGold;
    player.exp=(player.exp||0)+bonusExp;
    if(bonusDia)player.diamond=(player.diamond||0)+bonusDia;
    if(typeof checkLevelUp==='function')checkLevelUp();
    save();
    return `<p style="color:#fde68a">🎁 전장 보상: +${bonusGold.toLocaleString()}G · +${bonusExp} EXP${bonusDia?` · +${bonusDia}💎`:''}</p>`;
  }

  function finishRound(won){
    if(!state||state.done)return;
    state.done=true;
    state.score[won?0:1]++;
    if(won){state.roundStreak=(state.roundStreak||0)+1;playFpsSfx('win');}else{state.roundStreak=0;}
    $('fps-score-a').textContent=state.score[0];$('fps-score-b').textContent=state.score[1];
    if(state.score[0]+state.score[1]>=5){
      const matchWon=state.score[0]>state.score[1];
      const rewardHtml=grantFpsMatchRewards(matchWon);
      $('fps-result').innerHTML=`<div class="fps-result-card"><h2>${matchWon?'승리! 🏆':'패배'}</h2><p>5라운드 최종 점수 ${state.score[0]} : ${state.score[1]}</p>${rewardHtml}<button class="fps-primary" onclick="startFantasyFPS('ai')">다시 매치</button> <button onclick="exitFantasyFPS()">로비</button></div>`;
      return;
    }
    const streakNote=won&&state.roundStreak>=2?` · 🔥 ${state.roundStreak}연승!`:'';
    $('fps-result').innerHTML=`<div class="fps-round-card">${won?`승리 +1점${streakNote}`:'패배 · 상대 +1점'} <button onclick="nextFPSRound()">다음 라운드</button></div>`;
  }
  function onlineRound(data){if(!state||state.mode!=='online')return;state.done=true;state.score=state.slot===0?data.scores:[data.scores[1],data.scores[0]];$('fps-score-a').textContent=state.score[0];$('fps-score-b').textContent=state.score[1];if(data.finished){const won=data.winner===state.slot;if(won)playFpsSfx('win');$('fps-result').innerHTML=`<div class="fps-result-card"><h2>${won?'승리! 🏆':'패배'}</h2><p>5라운드 최종 점수 ${state.score[0]} : ${state.score[1]}</p><button onclick="exitFantasyFPS()">로비로</button></div>`;}else{$('fps-result').innerHTML=`<div class="fps-round-card">${data.winner===state.slot?'라운드 승리 +1점':'라운드 패배 · 상대 +1점'}<button onclick="fpsReady()">다음 라운드 준비</button></div>`;}}
  function fpsReady(){if(fpsSocket&&state&&state.mode==='online')fpsSocket.emit('fps:ready');const e=$('fps-result');if(e)e.innerHTML='<div class="fps-round-card">상대의 준비를 기다리는 중…</div>';}
  function nextFPSRound(){clearAutoRound();if(!state)return;state.x=2.5;state.y=1.5;state.a=Math.atan2(12,9.9);state.hp=100;state.enemy={x:12.4,y:13.5,hp:100};state.enemyFireLeft=.8;state.round=state.score[0]+state.score[1]+1;state.done=false;state.hitCombo=0;$('fps-round').textContent=state.round;$('fps-hp').textContent='100';$('fps-result').innerHTML='';const badge=$('fps-combo-badge');if(badge)badge.textContent='';}
  function addIntermissionWeapons(){const result=$('fps-result');if(!result)return;result.insertAdjacentHTML('afterbegin','<div class="fps-intermission-weapons"><b>다음 라운드 무기 선택</b><button onclick="selectFPSBetweenRound(1)">보조</button><button onclick="selectFPSBetweenRound(2)">근접</button><button onclick="selectFPSBetweenRound(3)">유틸리티</button><button onclick="selectFPSBetweenRound(4)">주무기 · 돌격</button><button onclick="selectFPSBetweenRound(5)">주무기 · 저격총</button></div>');}
  
  let autoRoundTimer=0, autoRoundLeft=0;
  function clearAutoRound(){if(autoRoundTimer){clearInterval(autoRoundTimer);autoRoundTimer=0;}autoRoundLeft=0;}
  function scheduleAutoNextRound(isOnline=false){
    clearAutoRound();
    if(!state||state.score[0]+state.score[1]>=5)return;
    autoRoundLeft=3;
    const res=$('fps-result');
    const drawCount=()=>{const el=$('fps-auto-round-msg');if(el)el.textContent=`⏱️ ${autoRoundLeft}초 후 다음 라운드 자동 시작!`;};
    if(res&&!$('fps-auto-round-msg'))res.insertAdjacentHTML('beforeend',`<p id="fps-auto-round-msg" style="color:#fde047;font-weight:800;margin:6px 0 0;">⏱️ ${autoRoundLeft}초 후 다음 라운드 자동 시작!</p>`);
    autoRoundTimer=setInterval(()=>{
      autoRoundLeft--;
      if(autoRoundLeft<=0){
        clearAutoRound();
        if(!state||!state.done)return;
        if(isOnline)fpsReady();
        else nextFPSRound();
      }else drawCount();
    },1000);
  }

  const baseFinishRound=finishRound;
  finishRound=function(won){baseFinishRound(won);if(state&&state.score[0]+state.score[1]<5){addIntermissionWeapons();scheduleAutoNextRound(false);}else{clearAutoRound();if(won)showEquippedFinisher();}};
  const baseOnlineRound=onlineRound;
  onlineRound=function(data){baseOnlineRound(data);if(state&&state.score[0]+state.score[1]<5){addIntermissionWeapons();scheduleAutoNextRound(true);}else{clearAutoRound();if(state&&data.winner===state.slot)showEquippedFinisher();}};
  function selectFPSBetweenRound(n){selectWeapon(n);}
  function showEquippedFinisher(){ensureFpsCosmetics();const names={clean_finish:'깔끔한 승리',crystal_finish:'크리스탈 버스트',shadow_finish:'그림자 마무리'};const result=$('fps-result');if(result)result.insertAdjacentHTML('beforeend',`<p class="fps-finisher finisher-${player.fpsEquippedFinisher}">✨ 피니셔 발동 · ${names[player.fpsEquippedFinisher]||names.clean_finish}</p>`);}
  function jump(){if(!state||state.done)return;const doubleJump=!state.onGround&&selectedLoadoutWeapon(2)==='fists'&&Date.now()<(state.fistComboUntil||0);if(!state.onGround&&(!doubleJump||state.jumpCount>=2))return;state.jumpCount=(state.jumpCount||0)+1;state.jumpV=state.onGround?5.6:4.8;state.onGround=false;if(doubleJump)quickMelee(true);}
  function beginSlide(){if(!state||state.done||state.slideLeft>0)return;state.slideLeft=.72;state.slideDir=keys.w?1:keys.s?-1:0;if(!state.slideDir)state.slideDir=0;}
  function enemyTick(dt){
    if(state.done)return;
    const e=state.enemy,dx=state.x-e.x,dy=state.y-e.y,d=Math.max(.001,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx),visible=clearRay(e.x,e.y,angle,d+.1)>d;
    e.facing=angle;
    let vx=0,vy=0;
    if(d>4){const next=nextOpenCell(e.x,e.y,state.x,state.y);if(next){const gx=next[0]+.5-e.x,gy=next[1]+.5-e.y,gd=Math.max(.001,Math.hypot(gx,gy));vx=gx/gd;vy=gy/gd;}else{vx=dx/d;vy=dy/d;}}else if(d<2.2){vx=-dx/d;vy=-dy/d;}
    if(d<7){e.strafeTimer=(e.strafeTimer||0)-dt;if(e.strafeTimer<=0){e.strafeTimer=.8+Math.random()*1.4;e.strafeDir=Math.random()<.5?-1:1;}vx+=(-dy/d)*e.strafeDir*.65;vy+=(dx/d)*e.strafeDir*.65;}
    const mag=Math.max(1,Math.hypot(vx,vy)),speed=(d>4?1.5:1.05)*dt,nx=e.x+vx/mag*speed,ny=e.y+vy/mag*speed;
    if(!wall(nx,e.y))e.x=nx;else e.strafeDir*=-1;
    if(!wall(e.x,ny))e.y=ny;else e.strafeDir*=-1;
    if(visible&&d<10){state.enemyFireLeft-=dt;if(state.enemyFireLeft<=0){state.enemyFireLeft=.8+Math.random()*.35;e.flash=.12;state.hp=Math.max(0,state.hp-10);state.hurtFlash=.3;playFpsSfx('hurt');$('fps-hp').textContent=Math.ceil(state.hp);if(state.hp<=0)finishRound(false);}}
    e.flash=Math.max(0,(e.flash||0)-dt);
  }
  function trainingTick(dt){
    const e=state.enemy;e.moveTimer=(e.moveTimer||0)-dt;
    if(e.moveTimer<=0){e.moveTimer=.7+Math.random()*.8;e.moveDir=Math.random()<.5?-1:1;}
    const nx=e.x+e.moveDir*.8*dt;
    if(!wall(nx,e.y)&&nx>4.3&&nx<7.1)e.x=nx;else e.moveDir*=-1;
  }
  function frame(now){
    if(!state)return;const dt=Math.min(.05,(now-last)/1000);last=now;
    if(!state.done){
      if(keys.arrowleft)state.a-=dt*2.2;if(keys.arrowright)state.a+=dt*2.2;if(keys.arrowup)state.pitch=Math.min(180,(state.pitch||0)+dt*220);if(keys.arrowdown)state.pitch=Math.max(-180,(state.pitch||0)-dt*220);if(keys.arrowup)state.pitch=Math.min(180,(state.pitch||0)+dt*220);if(keys.arrowdown)state.pitch=Math.max(-180,(state.pitch||0)-dt*220);
      let f=(keys.w?1:0)-(keys.s?1:0),side=(keys.d?1:0)-(keys.a?1:0);
      if(state.slideLeft>0){state.slideLeft=Math.max(0,state.slideLeft-dt);f=state.slideDir;side*=.35;}
      const mag=Math.hypot(f,side)||1,speed=(state.slideLeft>0?4.8:Date.now()<(state.speedBoostUntil||0)?4.2:2.6)*dt,ca=Math.cos(state.a),sa=Math.sin(state.a),nx=state.x+(ca*f-sa*side)/mag*speed,ny=state.y+(sa*f+ca*side)/mag*speed;
      if(!wall(nx,state.y))state.x=nx;if(!wall(state.x,ny))state.y=ny;
      if(!state.onGround){state.jumpZ+=state.jumpV*dt;state.jumpV-=14*dt;if(state.jumpZ<=0){state.jumpZ=0;state.jumpV=0;state.onGround=true;}}
      if(state.onGround)state.jumpCount=0;
      if(state.fireHeld&&state.weapon===4&&selectedLoadoutWeapon(4)==='assault')shoot();
      if(state.mode==='ai')enemyTick(dt);
      else if(state.mode==='training')trainingTick(dt);
      else if(fpsSocket&&now-state.lastOnlineUpdate>45){state.lastOnlineUpdate=now;fpsSocket.emit('fps:update',{x:state.x,y:state.y,angle:state.a,sliding:state.slideLeft>0,jumping:!state.onGround});}
    }
    state.hitFlash=Math.max(0,(state.hitFlash||0)-dt);
    state.hurtFlash=Math.max(0,(state.hurtFlash||0)-dt);
    if(state.dmgFloats)state.dmgFloats=state.dmgFloats.filter(df=>{df.y-=38*dt;df.life-=dt;return df.life>0;});
    draw(dt);
    if(Date.now()<(state.smokeUntil||0)||Date.now()<(state.enemySmokeUntil||0)){ctx.fillStyle='rgba(190,200,210,.48)';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#0f172a';ctx.font='bold 16px sans-serif';ctx.fillText('연막 효과',canvas.width/2-35,40);}
    raf=requestAnimationFrame(frame);
  }

  function drawHorizonSilhouette(c,w,horizon,t){
    c.save();
    if(t.horizonType==='peaks'){
      c.fillStyle='rgba(210,240,255,.35)';
      c.beginPath();c.moveTo(0,horizon);
      [[80,72],[180,38],[270,84],[390,28],[510,76],[640,36],[780,68],[900,44]].forEach(([px,py])=>c.lineTo(px,horizon-py));
      c.lineTo(w,horizon);c.closePath();c.fill();
    }else if(t.horizonType==='mesa'){
      c.fillStyle='rgba(255,198,108,.45)';c.beginPath();c.arc(w*.74,horizon-42,38,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(70,32,20,.55)';
      c.fillRect(60,horizon-46,110,46);c.fillRect(240,horizon-30,150,30);c.fillRect(580,horizon-52,130,52);c.fillRect(760,horizon-34,120,34);
    }else if(t.horizonType==='skyline'){
      c.fillStyle='rgba(10,14,32,.75)';
      [[20,76,42],[72,110,36],[120,64,54],[190,94,40],[260,54,60],[540,86,48],[610,122,42],[670,70,56],[748,104,46],[810,60,64]].forEach(([x,ht,wd])=>{
        c.fillRect(x,horizon-ht,wd,ht);
        c.fillStyle=(x%4===0)?'rgba(244,114,182,.55)':'rgba(56,189,248,.5)';
        c.fillRect(x+6,horizon-ht+8,wd-12,3);
        c.fillStyle='rgba(10,14,32,.75)';
      });
    }else if(t.horizonType==='volcano'){
      c.fillStyle='rgba(255,96,24,.32)';c.beginPath();c.arc(w*.5,horizon-10,130,Math.PI,0);c.fill();
      c.fillStyle='rgba(36,12,10,.78)';
      c.beginPath();c.moveTo(0,horizon);c.lineTo(190,horizon-62);c.lineTo(380,horizon-18);c.lineTo(460,horizon-84);c.lineTo(540,horizon-84);c.lineTo(660,horizon-24);c.lineTo(820,horizon-58);c.lineTo(w,horizon);c.closePath();c.fill();
      c.fillStyle='#ff6b00';c.fillRect(468,horizon-85,64,5);
    }
    c.restore();
  }

  function drawMinimap(c,w,t){
    const size=112,pad=12,cell=size/SIZE,ox=w-size-pad,oy=pad;
    c.save();
    c.fillStyle=t.minimapBg||'rgba(15,23,42,.82)';c.globalAlpha=.88;
    c.fillRect(ox-3,oy-3,size+6,size+22);
    c.globalAlpha=1;c.strokeStyle=t.border;c.lineWidth=1.5;c.strokeRect(ox-3,oy-3,size+6,size+22);
    for(let y=0;y<SIZE;y++){
      for(let x=0;x<SIZE;x++){
        const ch=MAP[y][x];
        if(ch!=='0'){c.fillStyle=(t.minimapWall&&t.minimapWall[ch])||'#64748b';c.fillRect(ox+x*cell,oy+y*cell,cell+.4,cell+.4);}
      }
    }
    // Player FOV cone & dot
    const px=ox+state.x*cell,py=oy+state.y*cell;
    c.fillStyle='rgba(74,222,128,.25)';
    c.beginPath();c.moveTo(px,py);c.arc(px,py,18,state.a-FOV/2,state.a+FOV/2);c.closePath();c.fill();
    c.fillStyle='#4ade80';c.beginPath();c.arc(px,py,3.2,0,Math.PI*2);c.fill();
    // Enemy dot
    if(state.enemy&&state.enemy.hp>0){
      c.fillStyle=state.enemy.training?'#fde047':'#f87171';
      c.beginPath();c.arc(ox+state.enemy.x*cell,oy+state.enemy.y*cell,3.2,0,Math.PI*2);c.fill();
    }
    c.fillStyle='#e2e8f0';c.font='bold 10px sans-serif';c.textAlign='center';
    c.fillText(t.badge,ox+size/2,oy+size+13);
    c.restore();
  }

  function drawViewmodel(c,w,h,weaponId,skin,wrap,aimDown,meleeSwing){
    const primary=skin?skin.primary:'#384653';
    const light=skin?skin.light:'#94a3b8';
    const accent=skin?skin.accent:'#1e293b';
    const glow=skin?skin.glow:'rgba(255,255,255,.35)';
    const eff=skin?skin.effect:'';
    const gx=aimDown?w*.5-156:w*.64;
    const gy=aimDown?h*.965:h*.99;
    c.save();
    c.translate(gx+(meleeSwing?-38:0),gy-(state.slideLeft>0?64:0)+state.jumpZ*30);
    c.rotate(state.slideLeft>0?-.12:meleeSwing?-.42:aimDown?-.04:0);

    if(weaponId==='fists'){
      c.restore();
      c.save();
      const punch=meleeSwing?-36:0,bob=Math.sin(performance.now()*.006)*4;
      c.fillStyle=primary;c.strokeStyle=glow;c.lineWidth=3;
      // Left fist
      c.beginPath();c.roundRect?c.roundRect(w*.22,h*.77+bob+(punch*.5),108,118,24):c.rect(w*.22,h*.77+bob,108,118);c.fill();c.stroke();
      c.fillStyle=light;c.fillRect(w*.235,h*.79+bob,80,16);
      // Right fist
      c.beginPath();c.roundRect?c.roundRect(w*.66+punch,h*.74-bob+punch,116,124,24):c.rect(w*.66+punch,h*.74-bob,116,124);c.fill();c.stroke();
      c.fillStyle=light;c.fillRect(w*.675+punch,h*.76-bob+punch,84,18);
      if(eff==='gold'){c.strokeStyle='rgba(254,240,138,.75)';c.lineWidth=4;c.beginPath();c.arc(w*.72+punch,h*.81+punch,72,0,Math.PI*2);c.stroke();}
      c.restore();
      return;
    }
    if(weaponId==='scythe'){
      c.strokeStyle=accent;c.lineWidth=14;c.lineCap='round';
      c.beginPath();c.moveTo(-20,10);c.lineTo(75,-155);c.stroke();
      c.fillStyle=primary;c.strokeStyle=glow;c.lineWidth=3;
      c.beginPath();c.moveTo(72,-152);c.quadraticCurveTo(185,-168,205,-68);c.quadraticCurveTo(148,-122,64,-120);c.closePath();c.fill();c.stroke();
      c.restore();return;
    }
    if(weaponId==='spear'){
      c.strokeStyle=accent;c.lineWidth=10;c.beginPath();c.moveTo(-90,-10);c.lineTo(130,-96);c.stroke();
      c.fillStyle=primary;c.strokeStyle=glow;c.lineWidth=2.5;
      c.beginPath();c.moveTo(118,-92);c.lineTo(192,-124);c.lineTo(144,-66);c.lineTo(132,-88);c.closePath();c.fill();c.stroke();
      c.restore();return;
    }
    if(['medkit','horn','smoke','warpstone','grenade'].includes(weaponId)){
      c.fillStyle=primary;c.strokeStyle=glow;c.lineWidth=3;
      if(weaponId==='warpstone'){c.beginPath();c.moveTo(40,-145);c.lineTo(86,-80);c.lineTo(40,-16);c.lineTo(-6,-80);c.closePath();c.fill();c.stroke();}
      else if(weaponId==='horn'){c.beginPath();c.moveTo(-20,-18);c.quadraticCurveTo(50,-115,130,-112);c.lineTo(118,-62);c.quadraticCurveTo(55,-65,6,-4);c.closePath();c.fill();c.stroke();}
      else if(weaponId==='medkit'){c.fillRect(-20,-96,112,86);c.strokeRect(-20,-96,112,86);c.fillStyle='#ef4444';c.fillRect(28,-80,16,54);c.fillRect(9,-61,54,16);}
      else{c.beginPath();c.arc(38,-68,48,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=light;c.fillRect(24,-126,28,18);}
      c.restore();return;
    }

    const isSniper=weaponId==='sniper';
    const isHeavy=weaponId==='shotgun';
    const isSide=weaponId==='pistol'||weaponId==='revolver'||weaponId==='energy_pistol'||weaponId==='exogun';
    const isSciFi=weaponId==='energy_pistol'||weaponId==='exogun';
    const bodyLen=isSniper?174:isHeavy?142:isSide?92:126;

    // Base chassis
    c.fillStyle=eff==='crystal'?'#f0fbff':accent;
    c.beginPath();c.moveTo(-98,0);c.lineTo(-78,-48);c.lineTo(-32,-62);c.lineTo(bodyLen-34,-58);c.lineTo(bodyLen,-42);c.lineTo(bodyLen-4,-14);c.lineTo(58,0);c.closePath();c.fill();

    // Main painted receiver
    c.fillStyle=primary;
    c.fillRect(-32,-64,bodyLen,isHeavy?18:13);
    c.fillStyle=light;
    c.fillRect(bodyLen-36,-67,isSniper?66:isHeavy?40:32,isHeavy?10:8);
    // Muzzle
    c.fillStyle=eff==='crystal'?'#eafaff':'#0b1117';
    c.fillRect(bodyLen+(isSniper?26:-2),-69,isSniper?14:isHeavy?14:9,isHeavy?14:11);

    // Top rail / optic
    c.fillStyle=accent;c.fillRect(-24,-84,isSniper?56:isSide?22:36,22);
    c.fillStyle=glow;c.fillRect(-16,-88,isSniper?40:isSide?12:22,6);

    if(isSciFi){
      c.fillStyle=glow;c.shadowColor=glow;c.shadowBlur=14;
      c.beginPath();c.arc(28,-54,11,0,Math.PI*2);c.fill();
      c.shadowBlur=0;
      c.strokeStyle=light;c.lineWidth=2;
      c.beginPath();c.moveTo(42,-56);c.lineTo(bodyLen,-56);c.stroke();
    }
    if(weaponId==='revolver'){
      c.fillStyle=light;c.strokeStyle=accent;c.lineWidth=2;
      c.beginPath();c.arc(16,-52,14,0,Math.PI*2);c.fill();c.stroke();
    }
    if(isSniper){
      c.fillStyle=accent;c.fillRect(4,-104,54,11);
      c.fillStyle=eff==='crystal'?'#f4fdff':'#0d2630';
      c.beginPath();c.ellipse(30,-99,11,10,0,0,Math.PI*2);c.fill();
      c.fillStyle=glow;c.beginPath();c.arc(30,-99,6,0,Math.PI*2);c.fill();
    }
    // Skin themed embellishments
    if(eff==='crystal'||eff==='frost'){
      c.fillStyle=eff==='crystal'?'#ffffff':'#e0f2fe';c.strokeStyle=glow;c.lineWidth=2;
      for(const [sx,sy,sh] of [[-48,-58,22],[-8,-61,32],[35,-62,25],[77,-62,20],[110,-53,26],[22,-86,18]]){
        c.beginPath();c.moveTo(sx-8,sy+8);c.lineTo(sx,sy-sh);c.lineTo(sx+7,sy+9);c.closePath();c.fill();c.stroke();
      }
    }else if(eff==='flame'){
      c.fillStyle='#fb923c';
      for(const fx of [18,46,74]){c.beginPath();c.moveTo(fx,-64);c.lineTo(fx+8,-80);c.lineTo(fx+16,-64);c.closePath();c.fill();}
    }else if(eff==='tactical'){
      c.fillStyle='rgba(58,90,64,.65)';
      c.fillRect(-10,-62,18,12);c.fillRect(28,-62,24,10);c.fillRect(72,-62,18,11);
    }else if(eff==='cosmic'||eff==='plasma'){
      c.strokeStyle=glow;c.lineWidth=2.5;
      c.beginPath();c.moveTo(-26,-52);c.lineTo(14,-60);c.lineTo(42,-48);c.lineTo(bodyLen-14,-56);c.stroke();
    }

    c.fillStyle=wrap?wrap.color:'rgba(255,255,255,.2)';
    c.fillRect(-68,-47,9,25);
    c.fillStyle=eff==='crystal'?'#e9faff':'#1e293b';
    c.fillRect(-46,-16,24,27);

    // Both hands gripping the weapon realistically
    c.fillStyle='#e0b090';c.strokeStyle='#8d5a3b';c.lineWidth=2;
    // Left support hand (under barrel/foregrip)
    c.beginPath();c.roundRect?c.roundRect(22,-22,36,24,8):c.rect(22,-22,36,24);c.fill();c.stroke();
    c.fillStyle='#1e293b';c.fillRect(14,-4,44,24); // left tactical glove sleeve
    // Right trigger hand (on grip)
    c.fillStyle='#e0b090';
    c.beginPath();c.roundRect?c.roundRect(-62,-18,30,30,8):c.rect(-62,-18,30,30);c.fill();c.stroke();
    c.fillStyle='#1e293b';c.fillRect(-68,6,38,24); // right tactical sleeve
    // Held weapon indicator pill (corner badge drawn after restore)
    c.restore();
  }

  function draw(dt=0.016){
    const c=ctx,w=canvas.width,h=canvas.height,t=theme(selectedMapId);
    const viewFov=state.aim?((state.weapon||4)===5?FOV*.42:FOV*.78):FOV;
    const horizon=h*.5+(state.pitch||0)+(state.slideLeft>0?48:0)-state.jumpZ*24;

    // Region-specific sky
    const sky=c.createLinearGradient(0,0,0,horizon);
    sky.addColorStop(0,t.sky[0]);sky.addColorStop(.72,t.sky[1]);sky.addColorStop(1,t.sky[2]);
    c.fillStyle=sky;c.fillRect(0,0,w,horizon);
    drawHorizonSilhouette(c,w,horizon,t);

    // Region-specific floor
    const floor=c.createLinearGradient(0,horizon,0,h);
    floor.addColorStop(0,t.floor[0]);floor.addColorStop(1,t.floor[1]);
    c.fillStyle=floor;c.fillRect(0,horizon,w,h-horizon);
    c.strokeStyle=t.grid;c.lineWidth=1;
    for(let row=1;row<8;row++){const y=horizon+(h-horizon)*(row/8)**1.7;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    for(let col=-7;col<=7;col++){c.beginPath();c.moveTo(w/2+col*8,horizon);c.lineTo(w/2+col*105,h);c.stroke();}

    // Highway dashed center markings on Crossroads
    if(selectedMapId==='crossroads'){
      c.fillStyle='rgba(253,224,71,.35)';
      for(let i=0;i<6;i++){const yy=horizon+18+i*38;c.fillRect(w/2-3,yy,6,18);}
    }

    // Raycast walls with region palette
    for(let x=0;x<w;x+=2){
      const a=state.a+(x/w-.5)*viewFov,d=clearRay(state.x,state.y,a),corr=d*Math.cos(a-state.a);
      const wh=Math.min(h*1.8,h/Math.max(.12,corr)),top=horizon-wh/2;
      const mx=Math.max(0,Math.min(SIZE-1,Math.floor(state.x+Math.cos(a)*d)));
      const my=Math.max(0,Math.min(SIZE-1,Math.floor(state.y+Math.sin(a)*d)));
      const cell=MAP[my][mx],shade=Math.max(32,205-d*13);
      const mul=t.walls[cell]||t.walls['1'];
      const r=Math.min(255,Math.floor(shade*mul[0])),g=Math.min(255,Math.floor(shade*mul[1])),b=Math.min(255,Math.floor(shade*mul[2]));
      c.fillStyle=`rgb(${r},${g},${b})`;c.fillRect(x,top,3,wh);
      // Glowing accent band on special walls '2' & '3'
      if(cell==='2'||cell==='3'){c.fillStyle=t.accentStrip;c.fillRect(x,top+wh*.46,3,Math.max(2,wh*.04));}
      // Subtle atmospheric distance fog
      const fogA=Math.min(.42,d*.03);
      if(fogA>.04){c.fillStyle=`${t.fog}${fogA.toFixed(2)})`;c.fillRect(x,top,3,wh);}
      c.fillStyle=`rgba(12,17,22,${Math.min(.32,.07+d*.016)})`;
      for(let seam=1;seam<4;seam++)c.fillRect(x,top+wh*seam/4,3,1);
      if((x%12)===0){c.fillStyle='rgba(10,15,20,.16)';c.fillRect(x,top,1,wh);}
    }

    // Weather particles
    updateAndDrawWeather(c,w,h,t,dt);

    // Enemy sprite (with downed victory animation!)
    const e=state.enemy,dist=Math.hypot(e.x-state.x,e.y-state.y),ang=Math.atan2(e.y-state.y,e.x-state.x),delta=Math.atan2(Math.sin(ang-state.a),Math.cos(ang-state.a));
    if(Math.abs(delta)<viewFov*.65&&clearRay(state.x,state.y,ang,dist+.1)>dist){
      const sx=w/2+delta/viewFov*w,eh=Math.min(h*.7,h/dist*.62)*(state.aim?.72:1),ey=horizon-eh/2,down=e.hp<=0&&!e.training;
      c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(sx,horizon+eh*.48,eh*.26,eh*.055,0,0,Math.PI*2);c.fill();
      c.save();c.translate(sx,down?horizon+eh*.23:ey);if(down)c.rotate(-Math.PI/2);
      c.fillStyle=e.training?'#16835f':'#202a31';c.fillRect(-eh*.19,eh*.28,eh*.38,eh*.52);
      c.fillStyle=e.training?'#86efac':'#a9775d';c.beginPath();c.arc(0,eh*.18,eh*.13,0,Math.PI*2);c.fill();
      c.fillStyle=e.training?'#064e3b':'#19232a';c.fillRect(-eh*.22,eh*.34,eh*.08,eh*.38);c.fillRect(eh*.14,eh*.34,eh*.08,eh*.38);
      c.fillStyle=e.training?'#34d399':'#d7e0e4';c.fillRect(-eh*.11,eh*.17,eh*.22,eh*.035);
      c.fillStyle=e.training?'#4ade80':'#384653';c.fillRect(eh*.08,eh*.43,eh*.28,eh*.055);
      if(e.flash>0){c.fillStyle='#fb923c';c.beginPath();c.arc(eh*.37,eh*.45,eh*.075,0,Math.PI*2);c.fill();}
      c.restore();
      // Enemy HP mini bar
      if(!down){
        const maxHp=e.training?60:100,bw=Math.max(32,eh*.46),pct=Math.max(0,Math.min(1,e.hp/maxHp));
        c.fillStyle='rgba(0,0,0,.6)';c.fillRect(sx-bw/2,ey-10,bw,6);
        c.fillStyle=e.training?'#4ade80':'#ef4444';c.fillRect(sx-bw/2+1,ey-9,(bw-2)*pct,4);
      }else{c.fillStyle='#fde68a';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText('승리!',sx,horizon-eh*.18);c.textAlign='start';}
    }

    // Active weapon & skin viewmodel
    const curWeaponId=selectedLoadoutWeapon(state.weapon||4);
    const skin=equippedSkin(curWeaponId);
    const wrap=FPS_WRAPS.find(x=>x.id===(player&&player.fpsEquippedWrap));
    const aimDown=state.aim&&state.weapon!==5;
    const crystalAim=state.aim&&state.weapon===5&&skin&&(skin.effect==='crystal'||skin.effect==='frost');
    if(crystalAim){c.save();c.translate(w*.5,h*.84);c.fillStyle='#ffffff';c.strokeStyle=skin.glow||'#c9f1ff';c.lineWidth=2;for(let i=0;i<7;i++){const x=(i-3)*28;c.beginPath();c.moveTo(x-9,24);c.lineTo(x,24-(i%2?34:52));c.lineTo(x+9,24);c.closePath();c.fill();c.stroke();}c.restore();}
    if(state.aim&&state.weapon===5){c.fillStyle='rgba(4,12,24,.45)';c.fillRect(0,0,w,h);c.strokeStyle=skin?skin.glow:'#b6f0ff';c.lineWidth=2;c.beginPath();c.arc(w/2,h/2,95,0,Math.PI*2);c.moveTo(w/2-105,h/2);c.lineTo(w/2-35,h/2);c.moveTo(w/2+35,h/2);c.lineTo(w/2+105,h/2);c.moveTo(w/2,h/2-105);c.lineTo(w/2,h/2-35);c.moveTo(w/2,h/2+35);c.lineTo(w/2,h/2+105);c.stroke();}
    if(aimDown){const cx=w*.5,cy=h*.5;c.strokeStyle=skin?skin.glow:'rgba(245,250,255,.92)';c.lineWidth=3;c.beginPath();c.moveTo(cx-16,cy+13);c.lineTo(cx-16,cy-5);c.lineTo(cx+16,cy-5);c.lineTo(cx+16,cy+13);c.moveTo(cx,cy+14);c.lineTo(cx,cy+2);c.stroke();}

    drawViewmodel(c,w,h,curWeaponId,skin,wrap,aimDown,Date.now()<(state.meleeSwingUntil||0));

    if(state.flash){c.fillStyle=skin?skin.glow:'rgba(255,255,220,.75)';c.globalAlpha=.65;c.beginPath();c.arc(w*.67,h*.78,18+Math.random()*14,0,Math.PI*2);c.fill();c.globalAlpha=1;state.flash--;}

    // Floating damage numbers
    if(state.dmgFloats&&state.dmgFloats.length){
      c.save();c.textAlign='center';c.font='bold 22px sans-serif';
      for(const df of state.dmgFloats){
        c.globalAlpha=Math.max(0,Math.min(1,df.life));
        c.fillStyle='#000';c.fillText(df.text,df.x+1.5,df.y+1.5);
        c.fillStyle=df.color;c.fillText(df.text,df.x,df.y);
      }
      c.restore();
    }

    // Hit / Hurt edge flashes
    if(state.hurtFlash>0){c.fillStyle=`rgba(239,68,68,${(state.hurtFlash*.55).toFixed(2)})`;c.fillRect(0,0,w,h);}
    if(state.hitFlash>0){c.strokeStyle=`rgba(250,204,21,${(state.hitFlash*2.2).toFixed(2)})`;c.lineWidth=6;c.strokeRect(3,3,w-6,h-6);}

    // Killstreak / Combo banner
    if(state.streakBanner&&Date.now()<(state.streakBannerUntil||0)){
      c.save();c.fillStyle='rgba(15,23,42,.82)';c.strokeStyle='#facc15';c.lineWidth=2;
      c.fillRect(w/2-170,18,340,36);c.strokeRect(w/2-170,18,340,36);
      c.fillStyle='#fef08a';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText(state.streakBanner,w/2,42);
      c.restore();
    }

    // Held weapon status badge on canvas
    c.save();const _hwId=selectedLoadoutWeapon(state.weapon||4);const _hwName=WEAPON_NAMES[_hwId]||_hwId;const _hwIcon=WEAPON_ICONS[_hwId]||'🔫';
    c.fillStyle='rgba(2,6,23,.76)';c.strokeStyle=t.border;c.lineWidth=1.5;
    c.fillRect(12,h-42,210,30);c.strokeRect(12,h-42,210,30);
    c.fillStyle='#fef08a';c.font='bold 12px sans-serif';c.textAlign='left';
    c.fillText(`🖐️ ${_hwIcon} ${_hwName} 들고 있음`,22,h-22);c.restore();
    // Live minimap
    drawMinimap(c,w,t);
  }

  function stop(){clearAutoRound();if(raf)cancelAnimationFrame(raf);raf=0;state=null;keys={};document.removeEventListener('pointerlockchange',lockChange);document.removeEventListener('mousemove',mouseMove);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);}
  function exit(){if(state&&state.mode==='online'&&fpsSocket)fpsSocket.emit('fps:leave');stop();lobby();}
  function hold(k,v){keys[k]=v;if(v&&(k==='shift'||k==='c'))beginSlide();}
  function shootGlobal(){shoot();}

  window.openFantasyFPS=lobby;window.startFantasyFPS=startFantasyFPS;window.exitFantasyFPS=exit;window.buyFPSLoadout=buyFPSLoadout;window.buyFPSExoGun=buyFPSExoGun;window.buyFPSEnergyPistol=buyFPSEnergyPistol;window.selectFPSMap=selectFPSMap;window.buyCrystalSniper=buyCrystalSniper;window.openFPSSkinCase=openFPSSkinCase;window.equipFPSLoadout=equipFPSLoadout;window.equipFpsRewardGun=equipFpsRewardGun;window.openFPSArmory=renderFPSArmory;window.equipFpsSkin=equipFpsSkin;window.buyMatchingFPSSkin=buyMatchingFPSSkin;window.setFPSSkinTargetWeapon=setFPSSkinTargetWeapon;window.setFPSSkinFilterMode=setFPSSkinFilterMode;window.equipFpsCosmetic=equipFpsCosmetic;window.previewFPSEmote=previewFPSEmote;window.triggerFPSEmote=triggerFPSEmote;window.fpsHold=hold;window.fpsShoot=shootGlobal;window.fpsMelee=fpsMelee;window.fpsJump=jump;window.fpsUtility=useUtility;window.fpsSpecial=useSpecial;window.toggleFPSMute=toggleFPSMute;window.scheduleAutoNextRound=scheduleAutoNextRound;window.queueFPSOnline=queueFPSOnline;window.cancelFPSQueue=cancelFPSQueue;window.fpsReady=fpsReady;window.nextFPSRound=nextFPSRound;window.selectFPSBetweenRound=selectFPSBetweenRound;window.requestOnlineFPSPlayers=requestOnlineFPSPlayers;window.sendFPSChallenge=sendFPSChallenge;window.acceptLiveFPSInvite=acceptLiveFPSInvite;window.declineLiveFPSInvite=declineLiveFPSInvite;window.getLiveFPSInvites=()=>liveFPSInvites.slice();window.getFPSMapThemes=()=>FPS_MAP_THEMES;window.getFPSSkins=()=>FPS_SKINS;window.authenticateFPSAdmin=password=>{if(fpsSocket)fpsSocket.emit('admin:authenticate',{password});};window.requestAdminAnnouncementHistory=()=>{if(fpsSocket)fpsSocket.emit('admin:history-request');};window.publishFPSAdminAnnouncement=(data)=>new Promise(resolve=>{if(fpsSocket)fpsSocket.emit('admin:publish',data,resolve);else resolve({ok:false,message:'서버에 연결되지 않았어.'});});window.runFPSAdminCommand=command=>new Promise(resolve=>{if(fpsSocket)fpsSocket.emit('admin:command',{command},resolve);else resolve({ok:false,message:'서버에 연결되지 않았어.'});});window.logoutFPSAdmin=()=>{if(fpsSocket)fpsSocket.emit('admin:logout');};window.mafiaRefreshRooms=()=>fpsSocket&&fpsSocket.emit('mafia:list');window.mafiaResume=()=>fpsSocket&&fpsSocket.emit('mafia:resume');window.mafiaEmit=(event,data={})=>fpsSocket&&fpsSocket.emit(`mafia:${event}`,data);

  const oldTown=window.renderTown;
  if(oldTown)window.renderTown=function(){const r=oldTown.apply(this,arguments);const grid=document.querySelector('.town-event-duo');if(grid&&!document.getElementById('fps-town-entry')){const card=document.createElement('div');card.className='town-event-card';card.style.cssText='background:linear-gradient(135deg,#0c4a6e,#111827);border-color:#38bdf8';card.innerHTML='<div><div class="town-hub-header" style="color:#bae6fd">🎯 판타지 아레나 · 3D FPS (4개 지역!)</div><div class="town-hub-desc">빙결 성채·교차로·네온 역·용암 요새! 무기 설정 맞춤 스킨 14종 & 킬스트릭 보상!</div></div><button id="fps-town-entry" class="primary wide" onclick="openFantasyFPS()" style="background:linear-gradient(135deg,#0369a1,#164e63);border-color:#67e8f9">🎮 FPS 아레나 입장</button>';grid.appendChild(card);}return r;};

  const css=document.createElement('style');css.textContent=`
    .fps-shell{max-width:980px;margin:10px auto;color:#e2e8f0}
    .fps-head,.fps-hud{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .fps-head{padding:16px;background:linear-gradient(135deg,#0c4a6e,#172554);border:1px solid #38bdf8;border-radius:12px}
    .fps-head h2{margin:4px 0;color:#bae6fd}.fps-head p,.fps-note{margin:4px 0;color:#9fb4ca}
    .fps-lobby-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
    .fps-panel{padding:16px;background:#111827;border:1px solid #334155;border-radius:12px;margin-top:10px}
    .fps-panel h3{margin-top:0;color:#7dd3fc}
    .fps-map-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin:8px 0}
    .fps-map-btn{padding:8px 10px;background:#0f172a;color:#e2e8f0;border:2px solid #334155;border-radius:8px;cursor:pointer;font-weight:700;font-size:12.5px}
    .fps-map-btn.active{background:#1e293b;box-shadow:0 0 12px rgba(56,189,248,.45);transform:translateY(-1px)}
    .fps-map-preview{padding:10px 12px;border:1px solid #38bdf8;border-radius:10px;margin-top:8px}
    .fps-map-badge{font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(15,23,42,.7);border:1px solid rgba(255,255,255,.28);letter-spacing:.06em;color:#e0f2fe}
    .fps-primary,.fps-shop-row button,.fps-round-card button{padding:9px 14px;background:#0369a1;color:white;border:1px solid #38bdf8;border-radius:8px;cursor:pointer}
    .fps-crystal{background:#0e7490!important;border-color:#a5f3fc!important}
    .fps-shop-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-top:1px solid #334155}
    .fps-hud{padding:8px 10px;background:#0f172a;border-radius:8px;font-size:12.5px}
    .fps-combo-badge{color:#fef08a;font-weight:800;text-shadow:0 0 8px #f59e0b}
    .fps-stage{position:relative;margin-top:8px;background:#020617;border:2px solid #38bdf8;border-radius:10px;overflow:hidden}
    .fps-stage canvas{display:block;width:100%;height:auto;max-height:68vh;object-fit:contain;cursor:crosshair}
    .fps-crosshair{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:bold 26px monospace;color:#e0f2fe;text-shadow:0 0 5px #000;pointer-events:none}
    .fps-hit{position:absolute;top:18%;left:50%;transform:translateX(-50%);color:#fef08a;font-weight:900;text-shadow:0 2px 6px #000;pointer-events:none}
    .fps-controls{font-size:12px;color:#bfdbfe}
    .fps-result-card,.fps-round-card{margin-top:10px;padding:14px;background:#172554;border:1px solid #60a5fa;border-radius:10px}
    .fps-touch-controls{display:none}.fps-touch-controls button{background:#0f172acc;color:white;border:1px solid #7dd3fc;border-radius:8px;padding:10px}
    .fps-intermission-weapons{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:10px;padding:10px;background:#0b1220;border:1px solid #334155;border-radius:8px}
    .fps-intermission-weapons b{width:100%;color:#bae6fd}.fps-intermission-weapons button{padding:7px 10px;background:#1e293b;border:1px solid #64748b;border-radius:6px;color:#e2e8f0;cursor:pointer}
    .fps-cosmetic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
    .fps-cosmetic-card{position:relative;display:grid;justify-items:center;gap:6px;padding:12px;background:#0b1220;border:1px solid #334155;border-radius:10px;text-align:center}
    .fps-cosmetic-card.lore-match{border-color:#fbbf24;box-shadow:inset 0 0 18px rgba(251,191,36,.08)}
    .fps-cosmetic-card.equipped{border-color:#4ade80;box-shadow:0 0 12px #22c55e33}
    .fps-fit-badge{position:absolute;top:6px;right:6px;font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;background:#f59e0b;color:#111827}
    .fps-skin-lore{font-size:11px;line-height:1.35;color:#cbd5e1;min-height:28px}
    .fps-cosmetic-card span{font-size:11.5px;color:#a5b4c7}
    .fps-cosmetic-card button{padding:7px 12px;background:#075985;border:1px solid #38bdf8;border-radius:6px;color:#effaff;cursor:pointer}
    .fps-cosmetic-card button:disabled{opacity:.5;cursor:not-allowed}
    .fps-cosmetic-preview{display:grid;place-items:center;width:108px;height:52px;border-radius:8px;background:linear-gradient(145deg,var(--skin-light),var(--skin-color) 55%,#101820);font-size:28px;box-shadow:inset 0 0 15px #0008}
    .fps-weapon-svg-box{background:linear-gradient(145deg,#0f172a,var(--skin-color) 85%)}
    .fps-emote-pop{position:absolute;z-index:4;left:50%;top:17%;transform:translate(-50%,8px) scale(.85);padding:8px 14px;border-radius:20px;background:#0b1220dd;border:1px solid #7dd3fc;color:white;font-weight:800;opacity:0;pointer-events:none}
    .fps-emote-pop.opponent{top:25%;border-color:#fbbf24}.fps-emote-pop.show{animation:fpsEmotePop 1.3s ease both}
    @keyframes fpsEmotePop{0%{opacity:0;transform:translate(-50%,12px) scale(.8)}15%,75%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-10px) scale(1)}}
    .fps-finisher{padding:9px 12px;background:linear-gradient(90deg,#0e7490,#4c1d95);border-radius:8px;color:#e0f2fe;font-weight:800;animation:fpsFinishReveal .8s cubic-bezier(.2,.8,.2,1) both}
    .finisher-crystal_finish{background:linear-gradient(90deg,#0369a1,#67e8f9,#4c1d95);box-shadow:0 0 18px #67e8f966}
    .finisher-shadow_finish{background:linear-gradient(90deg,#111827,#581c87,#0f172a)}
    @keyframes fpsFinishReveal{from{opacity:0;transform:scale(.86) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
    .fps-shell button{pointer-events:auto;cursor:pointer;touch-action:manipulation}.fps-shell .fps-panel,.fps-shell .fps-head{position:relative;z-index:1}.fps-shell .fps-panel button{z-index:3}
    @media(max-width:700px){.fps-lobby-grid,.fps-map-grid{grid-template-columns:1fr}.fps-touch-controls{display:flex;flex-wrap:wrap;position:absolute;bottom:8px;left:8px;gap:4px;opacity:.82}.fps-touch-controls button{font-size:11px;padding:8px}.fps-hud{font-size:11.5px}}
  `;
  document.head.appendChild(css);
})();


/* PHASE11_FPS_BATTLE_ROYALE_REALISM */
/* PHASE12_BR_PARACHUTE_ISLAND_PITCH_HANDS_SPECTATE */
(function(){
  const $ = id => document.getElementById(id);

  const BR_SIZE = 40;
  const BR_ZONES = [
    { name:'🪖 군사 기지', x:10, y:10, r:5 },
    { name:'🏭 발전소',   x:30, y:10, r:5 },
    { name:'🏛️ 중앙 광장', x:20, y:20, r:6 },
    { name:'🚢 항구 창고', x:10, y:30, r:5 },
    { name:'⛰️ 산악 요새', x:30, y:30, r:5 },
    { name:'📡 송신소',   x:20, y:9,  r:4 }
  ];
  const BR_BOT_NAMES = [
    '치킨헌터','스나이퍼킴','보급러','배린이탈출','자기장마스터',
    '존버왕','헤드샷장인','풀파밍고수','불꽃전사','여명저격수',
    '네온고스트','용암사냥꾼','럭키드랍','돌격대장','그림자닌자'
  ];
  const BR_WEAPONS = {
    pistol:   { id:'pistol',   name:'권총',     icon:'🔫', mag:12, reserve:48, delay:250, dmg:24, range:16, spread:.09, reload:1.1, recoil:4 },
    assault:  { id:'assault',  name:'돌격소총', icon:'🔫', mag:30, reserve:90, delay:115, dmg:28, range:22, spread:.06, reload:1.6, recoil:5.5 },
    shotgun:  { id:'shotgun',  name:'쇼티',     icon:'💥', mag:6,  reserve:24, delay:620, dmg:64, range:10, spread:.22, reload:1.8, recoil:14 },
    revolver: { id:'revolver', name:'리볼버',   icon:'🤠', mag:6,  reserve:30, delay:500, dmg:56, range:20, spread:.045,reload:1.5, recoil:11 },
    sniper:   { id:'sniper',   name:'저격소총', icon:'🎯', mag:5,  reserve:20, delay:850, dmg:96, range:30, spread:.025,reload:2.1, recoil:18 },
    exogun:   { id:'exogun',   name:'엑소건',   icon:'🌌', mag:14, reserve:70, delay:220, dmg:42, range:24, spread:.05, reload:1.4, recoil:6 }
  };
  const BR_PHASES = [
    { wait:10, shrink:18, radius:16, dmg:2 },
    { wait:8,  shrink:16, radius:11, dmg:4 },
    { wait:7,  shrink:14, radius:6.8, dmg:7 },
    { wait:6,  shrink:12, radius:3.6, dmg:11 },
    { wait:5,  shrink:12, radius:1.0, dmg:16 }
  ];

  // 전용 배틀로얄 맵 테마 (40x40 서바이벌 에란겔 섬)
  const BR_ISLAND_THEME = {
    id:'br_island', icon:'🏝️', name:'서바이벌 에란겔 섬', badge:'BR ISLAND 40x40',
    sky:['#1e4e79','#6ca6cd','#dcefff'],
    floor:['#5c7a4e','#273a22'],
    fog:'rgba(195,225,245,',
    walls:{'1':[0.70,0.68,0.60],'2':[0.78,0.46,0.34],'3':[0.34,0.52,0.72],'4':[0.12,0.42,0.72]},
    accentStrip:'rgba(250,204,21,.45)',
    border:'#facc15',
    minimapBg:'#0b3150'
  };

  let br = null, brRaf = 0, brLast = 0, brKeys = {}, brCanvas = null, brCtx = null, brAudio = null;

  function playBrSfx(kind){
    try{
      const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
      if(!brAudio) brAudio = new AC();
      if(brAudio.state === 'suspended') brAudio.resume().catch(()=>{});
      const now = brAudio.currentTime, o = brAudio.createOscillator(), g = brAudio.createGain();
      o.connect(g); g.connect(brAudio.destination);
      if(kind==='sniper'){o.type='sawtooth';o.frequency.setValueAtTime(520,now);o.frequency.exponentialRampToValueAtTime(52,now+.25);g.gain.setValueAtTime(.16,now);g.gain.exponentialRampToValueAtTime(.001,now+.26);o.start(now);o.stop(now+.27);}
      else if(kind==='shotgun'){o.type='triangle';o.frequency.setValueAtTime(190,now);o.frequency.exponentialRampToValueAtTime(34,now+.22);g.gain.setValueAtTime(.2,now);g.gain.exponentialRampToValueAtTime(.001,now+.24);o.start(now);o.stop(now+.25);}
      else if(kind==='reload'){o.type='square';o.frequency.setValueAtTime(480,now);o.frequency.setValueAtTime(680,now+.08);g.gain.setValueAtTime(.06,now);g.gain.exponentialRampToValueAtTime(.001,now+.16);o.start(now);o.stop(now+.17);}
      else if(kind==='loot'||kind==='chute'){o.type='sine';o.frequency.setValueAtTime(520,now);o.frequency.exponentialRampToValueAtTime(920,now+.14);g.gain.setValueAtTime(.08,now);g.gain.exponentialRampToValueAtTime(.001,now+.16);o.start(now);o.stop(now+.17);}
      else if(kind==='hit'){o.type='square';o.frequency.setValueAtTime(1250,now);o.frequency.exponentialRampToValueAtTime(580,now+.06);g.gain.setValueAtTime(.08,now);g.gain.exponentialRampToValueAtTime(.001,now+.065);o.start(now);o.stop(now+.07);}
      else if(kind==='hurt'){o.type='sawtooth';o.frequency.setValueAtTime(150,now);o.frequency.exponentialRampToValueAtTime(55,now+.15);g.gain.setValueAtTime(.12,now);g.gain.exponentialRampToValueAtTime(.001,now+.16);o.start(now);o.stop(now+.17);}
      else if(kind==='win'){[523,659,784,1046].forEach((f,i)=>{const oo=brAudio.createOscillator(),gg=brAudio.createGain();oo.type='triangle';oo.frequency.value=f;oo.connect(gg);gg.connect(brAudio.destination);gg.gain.setValueAtTime(.09,now+i*.09);gg.gain.exponentialRampToValueAtTime(.001,now+i*.09+.32);oo.start(now+i*.09);oo.stop(now+i*.09+.34);});o.disconnect();g.disconnect();}
      else{o.type='square';o.frequency.setValueAtTime(340,now);o.frequency.exponentialRampToValueAtTime(92,now+.085);g.gain.setValueAtTime(.09,now);g.gain.exponentialRampToValueAtTime(.001,now+.095);o.start(now);o.stop(now+.1);}
    }catch(e){}
  }

  // 전용 40x40 섬 맵 생성 (바다 외곽 + 6개 네임드 거점 건물 + 엄폐물)
  function buildDedicatedIslandMap(){
    const g = Array.from({length: BR_SIZE}, () => Array(BR_SIZE).fill('0'));
    for(let i=0;i<BR_SIZE;i++){
      g[0][i]='4'; g[BR_SIZE-1][i]='4'; g[i][0]='4'; g[i][BR_SIZE-1]='4';
      if(i>0 && i<BR_SIZE-1){ g[1][i]='4'; g[BR_SIZE-2][i]='4'; g[i][1]='4'; g[i][BR_SIZE-2]='4'; }
    }
    const stamp = (x,y,w,h,ch) => {
      for(let yy=y;yy<y+h;yy++) for(let xx=x;xx<x+w;xx++){
        if(xx>2 && xx<BR_SIZE-3 && yy>2 && yy<BR_SIZE-3) g[yy][xx]=ch;
      }
    };
    // 군사 기지 (북서)
    stamp(7,7,3,2,'1'); stamp(12,7,2,3,'2'); stamp(8,12,4,2,'1');
    // 발전소 (북동)
    stamp(27,7,3,3,'3'); stamp(32,8,2,4,'2'); stamp(27,13,4,1,'1');
    // 중앙 광장 (엄폐벽과 시계탑)
    stamp(19,19,2,2,'3'); stamp(15,17,2,1,'1'); stamp(23,17,2,1,'1'); stamp(15,23,2,1,'1'); stamp(23,23,2,1,'1');
    // 항구 창고 (남서)
    stamp(7,27,5,2,'2'); stamp(7,32,4,2,'2'); stamp(13,28,2,3,'3');
    // 산악 요새 (남동)
    stamp(28,27,3,2,'1'); stamp(32,28,2,4,'1'); stamp(27,32,4,2,'3');
    // 송신소 (북)
    stamp(19,7,2,2,'3'); stamp(16,10,2,1,'1'); stamp(22,10,2,1,'1');
    return g.map(r => r.join(''));
  }

  function brWall(map,x,y){const mx=Math.floor(x),my=Math.floor(y);return mx<0||my<0||mx>=BR_SIZE||my>=BR_SIZE||map[my][mx]!=='0';}
  function brRay(map,x,y,a,max=28){const ca=Math.cos(a),sa=Math.sin(a);for(let d=0.14;d<max;d+=0.11){if(brWall(map,x+ca*d,y+sa*d))return d;}return max;}
  function randomOpenPos(map){
    for(let i=0;i<250;i++){
      const x = 3.5 + Math.random() * (BR_SIZE - 7);
      const y = 3.5 + Math.random() * (BR_SIZE - 7);
      if(!brWall(map,x,y)) return {x,y};
    }
    return {x:20.5, y:20.5};
  }
  function nearestOpenPos(map, x, y){
    x = Math.max(3, Math.min(BR_SIZE-4, x));
    y = Math.max(3, Math.min(BR_SIZE-4, y));
    if(!brWall(map, x, y)) return {x, y};
    for(let r=0.6; r<6; r+=0.6){
      for(let a=0;a<Math.PI*2;a+=0.6){
        const nx=x+Math.cos(a)*r, ny=y+Math.sin(a)*r;
        if(!brWall(map, nx, ny)) return {x:nx, y:ny};
      }
    }
    return {x:20.5, y:20.5};
  }
  function zoneNameAt(x,y){
    let best=null, bd=999;
    for(const z of BR_ZONES){ const d=Math.hypot(x-z.x,y-z.y); if(d<bd){bd=d;best=z;} }
    return bd < 7 ? best.name : '🏝️ 섬 야외';
  }
  function pushKillFeed(msg,color='#fef08a'){
    if(!br) return;
    br.killFeed.unshift({msg,color,until:Date.now()+6000});
    if(br.killFeed.length>5) br.killFeed.pop();
  }
  function spawnLoot(map,count=30){
    const pool=['assault','shotgun','revolver','sniper','exogun','armor','medkit','ammo'];
    const arr=[];
    for(let i=0;i<count;i++){
      const pos=randomOpenPos(map);
      arr.push({id:'loot_'+i+'_'+Date.now(),x:pos.x,y:pos.y,kind:pool[Math.floor(Math.random()*pool.length)],taken:false});
    }
    return arr;
  }
  function createBots(map){
    const wepKeys=['pistol','assault','shotgun','revolver','sniper'];
    return BR_BOT_NAMES.map((name,i)=>{
      const p=randomOpenPos(map);
      return {id:'bot_'+i,name,x:p.x,y:p.y,hp:100,armor:i%3===0?40:0,alive:true,weapon:wepKeys[i%wepKeys.length],angle:Math.random()*Math.PI*2,fireCd:0.8+Math.random()*1.4,moveTimer:0,flash:0,pingUntil:0};
    });
  }

  function startFantasyBR(){
    stopBR();
    const area=$('content-area'); if(!area) return;
    const map=buildDedicatedIslandMap();
    const safeCx=12+Math.random()*(BR_SIZE-24), safeCy=12+Math.random()*(BR_SIZE-24);
    const wep={...BR_WEAPONS.pistol, ammo:BR_WEAPONS.pistol.mag, reserve:BR_WEAPONS.pistol.reserve};

    br={
      mapId:'br_island', map, theme:BR_ISLAND_THEME,
      // 낙하산 오프닝 상태 ('drop' -> 'play' -> 'spectate' -> 'ended')
      modePhase:'drop', altitude:1000, chuteOpen:false, dropX:20, dropY:20, dropSway:0,
      x:20.5, y:20.5, a:0, pitch:0,
      hp:100, armor:25, stamina:100, crouch:false, bobPhase:0, playerAlive:true,
      weapon:wep, reloading:false, reloadLeft:0,
      lastShot:0, recoil:0, shake:0, muzzle:0, hurtFlash:0, hitFlash:0,
      aim:false, done:false, matchWinner:null, kills:0, playerRank:16, spectateBotId:null,
      rewardGranted:false,
      bots:createBots(map),
      loot:spawnLoot(map,30),
      casings:[], tracers:[], dmgFloats:[], killFeed:[],
      zone:{phase:0,state:'wait',timer:BR_PHASES[0].wait,cx:BR_SIZE/2,cy:BR_SIZE/2,r:24,nextCx:safeCx,nextCy:safeCy,nextR:BR_PHASES[0].radius,startCx:BR_SIZE/2,startCy:BR_SIZE/2,startR:24,dmgTick:0},
      fireHeld:false
    };
    pushKillFeed('✈️ 수송기에서 낙하 시작! WASD로 착지 지점 조종!', '#fde047');

    area.innerHTML=`<section class="fps-shell br-shell">
      <div class="br-topbar" style="border-color:#facc15">
        <button onclick="exitFantasyBR()">← 로비</button>
        <span><b>🏝️ 서바이벌 에란겔 섬</b> (전용맵)</span>
        <span class="br-pill" id="br-alive">생존 16 / 16</span>
        <span class="br-pill kill" id="br-kills">KILL 0</span>
        <span class="br-pill zone" id="br-zone-txt">🪂 고도 1000m</span>
      </div>
      <div class="br-compass" id="br-compass">N · NE · E · SE · S · SW · W · NW</div>
      <div class="fps-stage" style="border-color:#facc15">
        <canvas id="br-canvas" width="900" height="520" tabindex="0"></canvas>
        <div class="fps-crosshair" id="br-crosshair" style="display:none">+</div>
        <div class="br-bottom-hud" id="br-hud-bar">
          <div class="br-stat-bar">
            <div>HP <b id="br-hp-txt">100</b> <div class="br-bar"><i id="br-hp-bar" style="width:100%;background:#22c55e;"></i></div></div>
            <div>아머 <b id="br-ar-txt">25</b> <div class="br-bar"><i id="br-ar-bar" style="width:25%;background:#38bdf8;"></i></div></div>
            <div>스태미나 <div class="br-bar"><i id="br-st-bar" style="width:100%;background:#facc15;"></i></div></div>
          </div>
          <div class="br-ammo-box">
            <b id="br-wep-name">🖐️ 🔫 권총 들고 있음</b>
            <div id="br-ammo-txt" class="br-ammo-num">12 / 48</div>
            <small id="br-reload-txt" style="color:#fde68a;"></small>
          </div>
        </div>
        <div id="br-result"></div>
        <div class="br-touch-bar">
          <button onpointerdown="brTouch('w',true)" onpointerup="brTouch('w',false)" onpointercancel="brTouch('w',false)">앞</button>
          <button onpointerdown="brTouch('s',true)" onpointerup="brTouch('s',false)" onpointercancel="brTouch('s',false)">뒤</button>
          <button onpointerdown="brTouch('arrowleft',true)" onpointerup="brTouch('arrowleft',false)" onpointercancel="brTouch('arrowleft',false)">◀</button>
          <button onpointerdown="brTouch('arrowright',true)" onpointerup="brTouch('arrowright',false)" onpointercancel="brTouch('arrowright',false)">▶</button>
          <button onpointerdown="brTouch('arrowup',true)" onpointerup="brTouch('arrowup',false)" onpointercancel="brTouch('arrowup',false)">▲위</button>
          <button onpointerdown="brTouch('arrowdown',true)" onpointerup="brTouch('arrowdown',false)" onpointercancel="brTouch('arrowdown',false)">▼아래</button>
          <button onpointerdown="brDeployOrLand()">🪂 펼치기</button>
          <button onpointerdown="brShoot()">발사</button>
          <button onpointerdown="brReload()">R 재장전</button>
          <button onpointerdown="brLootNearby()">E 루팅</button>
        </div>
      </div>
      <p class="fps-controls"><b>낙하산:</b> WASD 조종 · Space 낙하산 펼치기 · Enter 즉시 착지 | <b>전투:</b> WASD 이동 · 마우스/←→↑↓ 상하좌우 시점 · Shift 질주 · C 웅크리기 · 클릭 발사 · 우클릭 조준 · R 재장전 · E 루팅</p>
    </section>`;

    brCanvas=$('br-canvas'); brCtx=brCanvas.getContext('2d'); brCanvas.focus();
    brCanvas.addEventListener('click',()=>{ if(br&&br.modePhase==='play') brCanvas.requestPointerLock&&brCanvas.requestPointerLock(); });
    brCanvas.addEventListener('contextmenu',e=>e.preventDefault());
    brCanvas.addEventListener('mousedown',onBrMouseDown);
    brCanvas.addEventListener('mouseup',onBrMouseUp);
    document.addEventListener('mousemove',onBrMouseMove);
    window.addEventListener('keydown',onBrKeyDown);
    window.addEventListener('keyup',onBrKeyUp);
    brLast=performance.now();
    brRaf=requestAnimationFrame(brFrame);
  }

  function brDeployOrLand(forceLand=false){
    if(!br || br.modePhase!=='drop') return;
    if(forceLand){ br.altitude=0; finishLanding(); return; }
    if(!br.chuteOpen){
      br.chuteOpen=true;
      playBrSfx('chute');
      pushKillFeed('🪂 낙하산 전개! 착지 지점으로 천천히 내려갑니다!','#7dd3fc');
    } else {
      br.altitude=0; finishLanding();
    }
  }
  function finishLanding(){
    if(!br || br.modePhase!=='drop') return;
    const spot=nearestOpenPos(br.map, br.dropX, br.dropY);
    br.x=spot.x; br.y=spot.y;
    br.modePhase='play';
    const ch=$('br-crosshair'); if(ch) ch.style.display='';
    playBrSfx('loot');
    pushKillFeed(`✅ ${zoneNameAt(br.x,br.y)} 착지 완료! 생존전 시작!`,'#4ade80');
  }

  function onBrMouseMove(e){
    if(!br || br.modePhase!=='play' || document.pointerLockElement!==brCanvas) return;
    br.a += e.movementX * 0.0028;
    br.pitch = Math.max(-180, Math.min(180, br.pitch - e.movementY * 0.55));
  }
  function onBrMouseDown(e){
    if(!br || br.modePhase!=='play') return;
    if(e.button===0){ br.fireHeld=true; brShoot(); }
    if(e.button===2) br.aim=true;
  }
  function onBrMouseUp(e){
    if(!br) return;
    if(e.button===0) br.fireHeld=false;
    if(e.button===2) br.aim=false;
  }
  function onBrKeyDown(e){
    if(!br) return;
    const k=(e.key||'').toLowerCase();
    brKeys[k]=true;
    if([' ','arrowleft','arrowright','arrowup','arrowdown'].includes(k)) e.preventDefault();
    if(br.modePhase==='drop'){
      if(k===' '&&!e.repeat) brDeployOrLand(false);
      if(k==='enter'&&!e.repeat) brDeployOrLand(true);
      return;
    }
    if(k==='r'&&!e.repeat) brReload();
    if(k==='e'&&!e.repeat) brLootNearby();
    if(k==='c'&&!e.repeat) br.crouch=!br.crouch;
  }
  function onBrKeyUp(e){ brKeys[(e.key||'').toLowerCase()]=false; }
  function brTouch(k,v){ brKeys[k]=v; }

  function brReload(){
    if(!br || br.modePhase!=='play' || br.reloading) return;
    if(br.weapon.ammo>=br.weapon.mag || br.weapon.reserve<=0) return;
    br.reloading=true; br.reloadLeft=br.weapon.reload; playBrSfx('reload');
    const rt=$('br-reload-txt'); if(rt) rt.textContent='재장전 중...';
  }
  function finishReload(){
    if(!br) return;
    const take=Math.min(br.weapon.mag-br.weapon.ammo, br.weapon.reserve);
    br.weapon.ammo+=take; br.weapon.reserve-=take;
    br.reloading=false; br.reloadLeft=0;
    const rt=$('br-reload-txt'); if(rt) rt.textContent='';
  }

  function brLootNearby(){
    if(!br || br.modePhase!=='play') return false;
    for(const item of br.loot){
      if(item.taken) continue;
      if(Math.hypot(item.x-br.x,item.y-br.y)<1.8){
        item.taken=true; playBrSfx('loot');
        if(item.kind==='medkit'){br.hp=Math.min(100,br.hp+60);pushKillFeed('🩹 구급상자 HP +60','#4ade80');}
        else if(item.kind==='armor'){br.armor=Math.min(100,br.armor+50);pushKillFeed('🦺 방탄조끼 아머 +50','#38bdf8');}
        else if(item.kind==='ammo'){br.weapon.reserve+=60;pushKillFeed('📦 탄약 +60발','#fde68a');}
        else if(BR_WEAPONS[item.kind]){const w=BR_WEAPONS[item.kind];br.weapon={...w,ammo:w.mag,reserve:w.reserve};br.reloading=false;br.reloadLeft=0;pushKillFeed(`🔫 [${w.name}] 장착 완료!`,'#facc15');}
        return true;
      }
    }
    return false;
  }

  function getAliveList(){
    const list=[];
    if(br && br.playerAlive) list.push({type:'player', name:(window.player&&player.nickname)||'나'});
    if(br) br.bots.forEach(b=>{ if(b.alive) list.push({type:'bot', name:b.name, bot:b}); });
    return list;
  }
  function grantRewards(rank, won){
    if(!br || br.rewardGranted) return {gold:0,exp:0,dia:0};
    br.rewardGranted=true;
    const gold=won?(4000+br.kills*500):Math.max(200,(17-rank)*150+br.kills*250);
    const exp=won?450:Math.max(60,(17-rank)*20+br.kills*35);
    const dia=won?60:(rank<=5?15:0);
    if(typeof window.player!=='undefined'&&window.player){
      player.gold=(player.gold||0)+gold; player.exp=(player.exp||0)+exp;
      if(dia) player.diamond=(player.diamond||0)+dia;
      if(typeof window.checkLevelUp==='function') window.checkLevelUp();
      if(typeof window.saveGame==='function') window.saveGame();
    }
    return {gold,exp,dia};
  }
  function checkLastSurvivor(){
    if(!br || br.done) return;
    const alive=getAliveList();
    if(alive.length<=1){
      br.done=true;
      br.modePhase='ended';
      const champ=alive[0]||{type:'none',name:'없음'};
      br.matchWinner=champ.name;
      const playerWon=champ.type==='player';
      const rank=playerWon?1:br.playerRank;
      const rw=grantRewards(rank, playerWon);
      if(playerWon) playBrSfx('win');
      const res=$('br-result');
      if(res){
        res.innerHTML=`<div class="br-result-overlay">
          <h2>${playerWon?'🏆 이겼닭! 최후의 1인 승리! (#1 / 16)':`👑 최후의 1인 승리: ${champ.name}!`}</h2>
          <p>${playerWon?'16명 중 마지막까지 살아남았습니다!':`내 최종 순위: #${rank} / 16 · 킬: ${br.kills}`}</p>
          <p>보상: +${rw.gold.toLocaleString()}G · +${rw.exp} EXP${rw.dia?` · +${rw.dia}💎`:''}</p>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:10px;">
            <button class="fps-primary" onclick="startFantasyBR()">🪂 다시 낙하</button>
            <button onclick="exitFantasyBR()">로비로</button>
          </div>
        </div>`;
      }
    }
  }

  function applyDamageToPlayer(dmg, attackerName){
    if(!br || !br.playerAlive || br.modePhase!=='play') return;
    let rem=dmg;
    if(br.armor>0){const ab=Math.min(br.armor,Math.ceil(rem*0.55));br.armor-=ab;rem-=ab;}
    br.hp=Math.max(0,br.hp-rem);
    br.hurtFlash=0.35; br.shake=Math.min(14,br.shake+6); playBrSfx('hurt');
    if(br.hp<=0){
      br.playerAlive=false;
      br.playerRank=br.bots.filter(b=>b.alive).length+1;
      br.modePhase='spectate';
      pushKillFeed(`💀 나 탈락 (#${br.playerRank}) · 최후의 1인까지 관전 중!`, '#f87171');
      const firstBot=br.bots.find(b=>b.alive);
      if(firstBot) br.spectateBotId=firstBot.id;
      const rw=grantRewards(br.playerRank, false);
      const res=$('br-result');
      if(res){
        res.innerHTML=`<div class="br-spectate-banner">
          <b>💀 탈락 (#${br.playerRank}/16 · 킬 ${br.kills})</b> · 보상 +${rw.gold.toLocaleString()}G 지급! · 최후의 1인이 남을 때까지 관전 중...
          <button onclick="startFantasyBR()">다시 강하</button> <button onclick="exitFantasyBR()">로비</button>
        </div>`;
      }
      checkLastSurvivor();
    }
  }

  function brShoot(){
    if(!br || br.modePhase!=='play' || br.reloading) return;
    const w=br.weapon;
    if(Date.now()-br.lastShot<w.delay) return;
    if(w.ammo<=0){brReload();return;}
    br.lastShot=Date.now(); w.ammo--;
    br.muzzle=0.09; br.recoil=Math.min(26,br.recoil+w.recoil); br.shake=Math.min(10,br.shake+w.recoil*0.35);
    br.casings.push({x:560,y:390,vx:120+Math.random()*70,vy:-180-Math.random()*60,life:0.55});
    br.tracers.push({life:0.08});
    playBrSfx(w.id==='sniper'?'sniper':w.id==='shotgun'?'shotgun':'gun');

    const spread=br.aim?w.spread*0.55:w.spread;
    let bestBot=null, bestDist=w.range;
    for(const b of br.bots){
      if(!b.alive) continue;
      const dx=b.x-br.x, dy=b.y-br.y, d=Math.hypot(dx,dy);
      if(d>bestDist) continue;
      const ang=Math.atan2(dy,dx);
      const delta=Math.abs(Math.atan2(Math.sin(ang-br.a),Math.cos(ang-br.a)));
      if(delta<spread && brRay(br.map,br.x,br.y,ang,d+0.1)>d){bestDist=d;bestBot=b;}
    }
    if(bestBot){
      let dmg=w.dmg;
      if(bestBot.armor>0){const ab=Math.min(bestBot.armor,Math.round(dmg*0.4));bestBot.armor-=ab;dmg-=ab;}
      bestBot.hp-=dmg; bestBot.pingUntil=Date.now()+2500; br.hitFlash=0.18;
      br.dmgFloats.push({text:`-${w.dmg}`,x:450+(Math.random()-.5)*40,y:225,life:0.75});
      playBrSfx('hit');
      if(bestBot.hp<=0){
        bestBot.alive=false; br.kills++;
        br.loot.push({id:'drop_'+Date.now()+'_'+Math.random(),x:bestBot.x,y:bestBot.y,kind:Math.random()<.5?'medkit':'ammo',taken:false});
        pushKillFeed(`나 🔫 ${bestBot.name} 처치!`,'#4ade80');
        checkLastSurvivor();
      }
    }
    if(w.ammo<=0 && w.reserve>0) brReload();
  }

  function updateZone(dt){
    const z=br.zone, p=BR_PHASES[Math.min(z.phase,BR_PHASES.length-1)];
    z.timer-=dt;
    if(z.state==='wait'&&z.timer<=0){
      z.state='shrink'; z.timer=p.shrink; z.startCx=z.cx; z.startCy=z.cy; z.startR=z.r;
      pushKillFeed(`🌀 PHASE ${z.phase+1} 자기장 축소!`,'#38bdf8');
    } else if(z.state==='shrink'){
      const t=Math.max(0,Math.min(1,1-z.timer/p.shrink));
      z.cx=z.startCx+(z.nextCx-z.startCx)*t; z.cy=z.startCy+(z.nextCy-z.startCy)*t; z.r=z.startR+(z.nextR-z.startR)*t;
      if(z.timer<=0){ z.phase=Math.min(BR_PHASES.length-1,z.phase+1); const np=BR_PHASES[z.phase]; z.state='wait'; z.timer=np.wait; z.nextR=np.radius; }
    }
    z.dmgTick+=dt;
    if(z.dmgTick>=1){
      z.dmgTick=0;
      if(br.playerAlive && br.modePhase==='play' && Math.hypot(br.x-z.cx,br.y-z.cy)>z.r) applyDamageToPlayer(p.dmg,'자기장');
      for(const b of br.bots){
        if(!b.alive) continue;
        if(Math.hypot(b.x-z.cx,b.y-z.cy)>z.r){ b.hp-=p.dmg*1.2; if(b.hp<=0){ b.alive=false; pushKillFeed(`자기장 ☠️ ${b.name}`,'#60a5fa'); checkLastSurvivor(); } }
      }
    }
  }

  function updateBots(dt){
    const z=br.zone;
    for(const b of br.bots){
      if(!b.alive) continue;
      b.fireCd-=dt; b.flash=Math.max(0,b.flash-dt);
      const distZ=Math.hypot(b.x-z.nextCx,b.y-z.nextCy);
      let gx=0, gy=0;
      if(distZ>z.nextR*0.85){ const a=Math.atan2(z.nextCy-b.y,z.nextCx-b.x); gx=Math.cos(a); gy=Math.sin(a); }
      else { b.moveTimer-=dt; if(b.moveTimer<=0){b.moveTimer=1.2+Math.random()*2;b.angle+=(Math.random()-.5)*2.4;} gx=Math.cos(b.angle); gy=Math.sin(b.angle); }
      const sp=(br.modePhase==='spectate'?2.6:1.7)*dt;
      if(!brWall(br.map,b.x+gx*sp,b.y)) b.x+=gx*sp;
      if(!brWall(br.map,b.x,b.y+gy*sp)) b.y+=gy*sp;
      if(b.fireCd<=0){
        const dP=br.playerAlive?Math.hypot(br.x-b.x,br.y-b.y):999;
        const aP=Math.atan2(br.y-b.y,br.x-b.x);
        if(br.modePhase==='play' && dP<11 && brRay(br.map,b.x,b.y,aP,dP+0.1)>dP){
          b.fireCd=1.05+Math.random()*0.6; b.flash=0.12; b.pingUntil=Date.now()+2000;
          if(Math.random()<0.52) applyDamageToPlayer(8,b.name);
        } else {
          const other=br.bots.find(o=>o!==b&&o.alive&&Math.hypot(o.x-b.x,o.y-b.y)<(br.modePhase==='spectate'?18:9));
          if(other){
            b.fireCd=br.modePhase==='spectate'?0.45:1.1; b.pingUntil=Date.now()+1800;
            other.hp-=(br.modePhase==='spectate'?36:22);
            if(other.hp<=0){ other.alive=false; pushKillFeed(`${b.name} 🔫 ${other.name}`,'#f8fafc'); checkLastSurvivor(); }
          }
        }
      }
    }
  }

  function brFrame(now){
    if(!br) return;
    const dt=Math.min(0.05,(now-brLast)/1000); brLast=now;

    if(br.modePhase==='drop'){
      const steer=7.5*dt;
      if(brKeys.w) br.dropY=Math.max(4,br.dropY-steer);
      if(brKeys.s) br.dropY=Math.min(BR_SIZE-5,br.dropY+steer);
      if(brKeys.a) br.dropX=Math.max(4,br.dropX-steer);
      if(brKeys.d) br.dropX=Math.min(BR_SIZE-5,br.dropX+steer);
      br.dropSway+=dt*3.5;
      if(!br.chuteOpen && br.altitude<=320){ br.chuteOpen=true; playBrSfx('chute'); pushKillFeed('🪂 고도 320m — 낙하산 자동 전개!','#7dd3fc'); }
      br.altitude-=dt*(br.chuteOpen?95:165);
      if(br.altitude<=0){ br.altitude=0; finishLanding(); }
    } else if(br.modePhase==='play'){
      if(brKeys.arrowleft) br.a-=dt*2.25;
      if(brKeys.arrowright) br.a+=dt*2.25;
      if(brKeys.arrowup) br.pitch=Math.min(180,br.pitch+dt*220);
      if(brKeys.arrowdown) br.pitch=Math.max(-180,br.pitch-dt*220);
      const fwd=(brKeys.w?1:0)-(brKeys.s?1:0), side=(brKeys.d?1:0)-(brKeys.a?1:0);
      const sprinting=!!brKeys.shift&&fwd>0&&!br.crouch&&br.stamina>2;
      br.stamina=sprinting?Math.max(0,br.stamina-22*dt):Math.min(100,br.stamina+14*dt);
      const spd=(br.crouch?1.9:(sprinting?4.8:3.1))*dt, mag=Math.hypot(fwd,side)||1, ca=Math.cos(br.a), sa=Math.sin(br.a);
      const nx=br.x+(ca*fwd-sa*side)/mag*spd, ny=br.y+(sa*fwd+ca*side)/mag*spd;
      if(!brWall(br.map,nx,br.y)) br.x=nx;
      if(!brWall(br.map,br.x,ny)) br.y=ny;
      if(fwd!==0||side!==0) br.bobPhase+=dt*(sprinting?14:9);
      if(br.reloading){ br.reloadLeft-=dt; if(br.reloadLeft<=0) finishReload(); }
      if(br.fireHeld&&(br.weapon.id==='assault'||br.weapon.id==='exogun')) brShoot();
      updateZone(dt); updateBots(dt);
    } else if(br.modePhase==='spectate'){
      updateZone(dt); updateBots(dt);
      let sp=br.bots.find(b=>b.id===br.spectateBotId&&b.alive)||br.bots.find(b=>b.alive);
      if(sp){ br.spectateBotId=sp.id; br.x=sp.x; br.y=sp.y; br.a=sp.angle; }
    }

    br.recoil=Math.max(0,br.recoil-dt*52);
    br.shake=Math.max(0,br.shake-dt*28);
    br.muzzle=Math.max(0,br.muzzle-dt);
    br.hurtFlash=Math.max(0,br.hurtFlash-dt);
    br.hitFlash=Math.max(0,br.hitFlash-dt);
    br.casings=br.casings.filter(c=>{c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=680*dt;c.life-=dt;return c.life>0;});
    br.tracers=br.tracers.filter(t=>{t.life-=dt;return t.life>0;});
    br.dmgFloats=br.dmgFloats.filter(d=>{d.y-=42*dt;d.life-=dt;return d.life>0;});
    br.killFeed=br.killFeed.filter(k=>k.until>Date.now());
    updateBrHud();
    if(br.modePhase==='drop') drawDropSequence(); else drawBR();
    brRaf=requestAnimationFrame(brFrame);
  }

  function updateBrHud(){
    const alive=getAliveList().length;
    const aEl=$('br-alive'); if(aEl) aEl.textContent=`생존 ${alive} / 16`;
    const kEl=$('br-kills'); if(kEl) kEl.textContent=`KILL ${br.kills}`;
    const zEl=$('br-zone-txt');
    if(zEl) zEl.textContent=br.modePhase==='drop'?`🪂 고도 ${Math.max(0,Math.ceil(br.altitude))}m`:`PHASE ${br.zone.phase+1} · ${br.zone.state==='wait'?'대기':'축소'} ${Math.max(0,Math.ceil(br.zone.timer))}s`;
    const hp=$('br-hp-txt'); if(hp) hp.textContent=Math.ceil(br.hp);
    const hpb=$('br-hp-bar'); if(hpb) hpb.style.width=`${Math.max(0,br.hp)}%`;
    const ar=$('br-ar-txt'); if(ar) ar.textContent=Math.ceil(br.armor);
    const arb=$('br-ar-bar'); if(arb) arb.style.width=`${Math.max(0,br.armor)}%`;
    const stb=$('br-st-bar'); if(stb) stb.style.width=`${Math.max(0,br.stamina)}%`;
    const wn=$('br-wep-name'); if(wn) wn.textContent=`🖐️ ${br.weapon.icon||'🔫'} ${br.weapon.name} 들고 있음`;
    const am=$('br-ammo-txt'); if(am) am.textContent=`${br.weapon.ammo} / ${br.weapon.reserve}`;
    const cmp=$('br-compass');
    if(cmp){
      const deg=((br.a*180/Math.PI)%360+360)%360;
      const dirs=['E','SE','S','SW','W','NW','N','NE'];
      const idx=Math.round(deg/45)%8;
      cmp.textContent=br.modePhase==='drop'?`🪂 착지 예정: ${zoneNameAt(br.dropX,br.dropY)}`:`${dirs[(idx+7)%8]} · [ ${dirs[idx]} ${Math.round(deg)}° ] · ${dirs[(idx+1)%8]}`;
    }
  }

  // 낙하산 강하 오프닝 렌더링
  function drawDropSequence(){
    const c=brCtx, w=brCanvas.width, h=brCanvas.height;
    const zoom=0.75+(1-br.altitude/1000)*1.35;
    c.save();
    // 바다 배경
    c.fillStyle='#0c4a6e'; c.fillRect(0,0,w,h);
    // 확대되는 전용 40x40 섬 뷰
    const mapPx=Math.min(w,h)*0.78*zoom;
    const cell=mapPx/BR_SIZE;
    const ox=w/2 - br.dropX*cell;
    const oy=h/2 - br.dropY*cell;
    for(let y=0;y<BR_SIZE;y++) for(let x=0;x<BR_SIZE;x++){
      const ch=br.map[y][x];
      if(ch==='4') c.fillStyle='#0284c7';
      else if(ch==='0') c.fillStyle=((x+y)%2===0)?'#3f6b3c':'#4a7a46';
      else if(ch==='1') c.fillStyle='#94a3b8';
      else if(ch==='2') c.fillStyle='#b45309';
      else c.fillStyle='#475569';
      c.fillRect(ox+x*cell, oy+y*cell, cell+0.5, cell+0.5);
    }
    // 거점 이름 표지
    c.font='bold 12px sans-serif'; c.textAlign='center';
    for(const z of BR_ZONES){
      c.fillStyle='rgba(2,6,23,.72)'; c.fillRect(ox+z.x*cell-46, oy+z.y*cell-12, 92, 20);
      c.fillStyle='#fef08a'; c.fillText(z.name, ox+z.x*cell, oy+z.y*cell+2);
    }
    // 착지 십자 타깃
    c.strokeStyle='#facc15'; c.lineWidth=2.5;
    c.beginPath(); c.arc(w/2,h/2,24,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(w/2-34,h/2); c.lineTo(w/2+34,h/2); c.moveTo(w/2,h/2-34); c.lineTo(w/2,h/2+34); c.stroke();
    // 낙하산 캐노피 & 줄 애니메이션!
    const sway=Math.sin(br.dropSway)*(br.chuteOpen?18:6);
    c.save(); c.translate(w/2+sway, h*0.24);
    if(br.chuteOpen){
      c.strokeStyle='#f8fafc'; c.lineWidth=1.8;
      for(const rx of [-58,-28,28,58]){ c.beginPath(); c.moveTo(rx,12); c.lineTo(0,82); c.stroke(); }
      c.fillStyle='#f97316'; c.beginPath(); c.arc(0,12,68,Math.PI,0); c.closePath(); c.fill();
      c.fillStyle='#fef08a'; c.beginPath(); c.arc(0,12,42,Math.PI,0); c.closePath(); c.fill();
      c.fillStyle='#ef4444'; c.beginPath(); c.arc(0,12,18,Math.PI,0); c.closePath(); c.fill();
      c.fillStyle='#1e293b'; c.beginPath(); c.arc(0,86,9,0,Math.PI*2); c.fill();
    } else {
      c.fillStyle='#e2e8f0'; c.font='bold 18px sans-serif'; c.fillText('💨 자유 낙하 중!',0,20);
    }
    c.restore();
    // 바람 줄무늬
    c.strokeStyle='rgba(255,255,255,.28)'; c.lineWidth=2;
    for(let i=0;i<10;i++){
      const lx=(i*97 + Date.now()*0.05)%w;
      const ly=((Date.now()*0.4 + i*67)%h);
      c.beginPath(); c.moveTo(lx,ly); c.lineTo(lx,ly+28); c.stroke();
    }
    // 하단 고도 안내 바
    c.fillStyle='rgba(2,6,23,.82)'; c.fillRect(w/2-210, h-58, 420, 42);
    c.strokeStyle='#facc15'; c.strokeRect(w/2-210, h-58, 420, 42);
    c.fillStyle='#fef08a'; c.font='bold 14px sans-serif';
    c.fillText(`🪂 고도 ${Math.max(0,Math.ceil(br.altitude))}m · WASD 조종 · Space ${br.chuteOpen?'빠른 착지':'낙하산 펼치기'} · Enter 즉시 착지`, w/2, h-32);
    c.restore();
  }

  function drawBR(){
    const c=brCtx, w=brCanvas.width, h=brCanvas.height, t=br.theme;
    const bob=Math.sin(br.bobPhase)*(br.aim?1.5:5);
    const sxOff=(Math.random()-.5)*br.shake, syOff=(Math.random()-.5)*br.shake;
    const fov=br.aim?(br.weapon.id==='sniper'?Math.PI/6.5:Math.PI/3.5):Math.PI/2.6;
    const horizon=h*0.5+br.pitch+(br.crouch?42:0)+bob-br.recoil*0.8+syOff;

    c.save(); c.translate(sxOff,0);
    const sky=c.createLinearGradient(0,0,0,Math.max(10,horizon));
    sky.addColorStop(0,t.sky[0]); sky.addColorStop(.7,t.sky[1]); sky.addColorStop(1,t.sky[2]);
    c.fillStyle=sky; c.fillRect(-20,0,w+40,Math.max(0,horizon));
    const fl=c.createLinearGradient(0,horizon,0,h);
    fl.addColorStop(0,t.floor[0]); fl.addColorStop(1,t.floor[1]);
    c.fillStyle=fl; c.fillRect(-20,horizon,w+40,h-horizon+20);

    for(let x=0;x<w;x+=3){
      const a=br.a+(x/w-0.5)*fov, d=brRay(br.map,br.x,br.y,a,28), corr=d*Math.cos(a-br.a);
      const wh=Math.min(h*1.9,h/Math.max(0.14,corr)), top=horizon-wh/2;
      const mx=Math.max(0,Math.min(BR_SIZE-1,Math.floor(br.x+Math.cos(a)*d)));
      const my=Math.max(0,Math.min(BR_SIZE-1,Math.floor(br.y+Math.sin(a)*d)));
      const cell=br.map[my][mx], shade=Math.max(26,210-d*8), mul=t.walls[cell]||t.walls['1'];
      c.fillStyle=`rgb(${Math.min(255,shade*mul[0]|0)},${Math.min(255,shade*mul[1]|0)},${Math.min(255,shade*mul[2]|0)})`;
      c.fillRect(x,top,4,wh);
      if(cell==='2'||cell==='3'){c.fillStyle=t.accentStrip;c.fillRect(x,top+wh*0.46,4,Math.max(2,wh*0.04));}
      const fogA=Math.min(0.45,d*0.02); if(fogA>0.04){c.fillStyle=`${t.fog}${fogA.toFixed(2)})`;c.fillRect(x,top,4,wh);}
    }

    // Loot crates
    for(const item of br.loot){
      if(item.taken) continue;
      const dx=item.x-br.x, dy=item.y-br.y, d=Math.hypot(dx,dy);
      if(d>16) continue;
      const ang=Math.atan2(dy,dx), delta=Math.atan2(Math.sin(ang-br.a),Math.cos(ang-br.a));
      if(Math.abs(delta)<fov*0.6&&brRay(br.map,br.x,br.y,ang,d+0.1)>d){
        const sx=w/2+delta/fov*w, sz=Math.min(60,220/d), sy=horizon+sz*0.65;
        c.fillStyle=item.kind==='medkit'?'#22c55e':item.kind==='armor'?'#38bdf8':item.kind==='ammo'?'#f59e0b':'#facc15';
        c.fillRect(sx-sz*0.4,sy-sz*0.4,sz*0.8,sz*0.6);
        c.strokeStyle='#fff'; c.lineWidth=1.5; c.strokeRect(sx-sz*0.4,sy-sz*0.4,sz*0.8,sz*0.6);
        if(d<2.4){c.fillStyle='#fef08a';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(`[E] ${BR_WEAPONS[item.kind]?.name||item.kind}`,sx,sy-sz*0.65);}
      }
    }

    // Bots
    const sorted=br.bots.filter(b=>b.alive&&b.id!==br.spectateBotId).map(b=>({b,d:Math.hypot(b.x-br.x,b.y-br.y)})).sort((a,b)=>b.d-a.d);
    for(const {b,d} of sorted){
      if(d>24) continue;
      const ang=Math.atan2(b.y-br.y,b.x-br.x), delta=Math.atan2(Math.sin(ang-br.a),Math.cos(ang-br.a));
      if(Math.abs(delta)<fov*0.65&&brRay(br.map,br.x,br.y,ang,d+0.1)>d){
        const sx=w/2+delta/fov*w, eh=Math.min(h*0.72,h/d*0.68), ey=horizon-eh/2;
        c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(sx,horizon+eh*0.48,eh*0.26,eh*0.055,0,0,Math.PI*2);c.fill();
        c.fillStyle='#1f2937';c.fillRect(sx-eh*0.16,ey+eh*0.58,eh*0.13,eh*0.36);c.fillRect(sx+eh*0.03,ey+eh*0.58,eh*0.13,eh*0.36);
        c.fillStyle='#334155';c.fillRect(sx-eh*0.2,ey+eh*0.27,eh*0.4,eh*0.34);
        c.fillStyle='#0f172a';c.fillRect(sx-eh*0.15,ey+eh*0.31,eh*0.3,eh*0.22);
        c.fillStyle='#d6a484';c.beginPath();c.arc(sx,ey+eh*0.17,eh*0.11,0,Math.PI*2);c.fill();
        c.fillStyle='#273444';c.beginPath();c.arc(sx,ey+eh*0.15,eh*0.125,Math.PI,0);c.fill();
        c.fillStyle='#38bdf8';c.fillRect(sx-eh*0.08,ey+eh*0.15,eh*0.16,eh*0.03);
        c.fillStyle='#111827';c.fillRect(sx+eh*0.08,ey+eh*0.41,eh*0.32,eh*0.05);
        if(b.flash>0){c.fillStyle='#fb923c';c.beginPath();c.arc(sx+eh*0.41,ey+eh*0.43,eh*0.075,0,Math.PI*2);c.fill();}
        const bw=Math.max(30,eh*0.45);c.fillStyle='rgba(0,0,0,.65)';c.fillRect(sx-bw/2,ey-10,bw,5);c.fillStyle='#ef4444';c.fillRect(sx-bw/2+1,ey-9,(bw-2)*Math.max(0,b.hp/100),3);
      }
    }

    if(br.tracers.length){c.strokeStyle='rgba(254,240,138,.72)';c.lineWidth=2;c.beginPath();c.moveTo(w*0.62,h*0.74);c.lineTo(w*0.5,h*0.5);c.stroke();}

    // Weapon + Realistic LEFT & RIGHT HANDS gripping it!
    c.save();
    c.translate((br.aim?w*0.5:w*0.63)+bob*0.8, h*0.97+br.recoil*1.1+(br.reloading?42:0));
    c.rotate(br.reloading?0.35:-br.recoil*0.006);
    // Gun body
    c.fillStyle='#0f172a'; c.fillRect(-30,-74,br.weapon.id==='sniper'?192:144,20);
    c.fillStyle='#64748b'; c.fillRect(-18,-72,br.weapon.id==='sniper'?158:116,8);
    if(br.weapon.id==='sniper'){c.fillStyle='#1e293b';c.fillRect(22,-96,58,16);c.fillStyle='#38bdf8';c.fillRect(36,-92,28,6);}
    c.fillStyle='#334155'; c.fillRect(-26,-54,26,42);
    // Left support hand & sleeve
    c.fillStyle='#e0b090'; c.strokeStyle='#8d5a3b'; c.lineWidth=2;
    c.beginPath(); c.roundRect?c.roundRect(36,-56,36,28,8):c.rect(36,-56,36,28); c.fill(); c.stroke();
    c.fillStyle='#1e293b'; c.fillRect(26,-32,52,36);
    // Right trigger hand & sleeve
    c.fillStyle='#e0b090';
    c.beginPath(); c.roundRect?c.roundRect(-34,-46,32,34,8):c.rect(-34,-46,32,34); c.fill(); c.stroke();
    c.fillStyle='#1e293b'; c.fillRect(-44,-14,50,36);
    c.restore();

    if(br.muzzle>0){c.fillStyle='rgba(255,220,110,.88)';c.beginPath();c.arc(w*0.64,h*0.71,22+Math.random()*16,0,Math.PI*2);c.fill();}
    c.fillStyle='#facc15'; for(const cs of br.casings) c.fillRect(cs.x,cs.y,7,3);

    if(br.aim&&br.weapon.id==='sniper'){
      c.fillStyle='rgba(2,8,20,.48)';c.fillRect(0,0,w,h);c.strokeStyle='#7dd3fc';c.lineWidth=2;
      c.beginPath();c.arc(w/2,h/2,105,0,Math.PI*2);c.moveTo(w/2-115,h/2);c.lineTo(w/2-22,h/2);c.moveTo(w/2+22,h/2);c.lineTo(w/2+115,h/2);c.moveTo(w/2,h/2-115);c.lineTo(w/2,h/2-22);c.moveTo(w/2,h/2+22);c.lineTo(w/2,h/2+115);c.stroke();
    }

    c.textAlign='center'; c.font='bold 21px sans-serif';
    for(const df of br.dmgFloats){c.globalAlpha=Math.max(0,df.life);c.fillStyle='#000';c.fillText(df.text,df.x+1.5,df.y+1.5);c.fillStyle='#fde047';c.fillText(df.text,df.x,df.y);}
    c.globalAlpha=1;

    if(Math.hypot(br.x-br.zone.cx,br.y-br.zone.cy)>br.zone.r){
      c.fillStyle='rgba(56,189,248,.22)';c.fillRect(0,0,w,h);
      c.fillStyle='#e0f2fe';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('⚠️ 자기장 밖! 미니맵 흰 원 안으로 이동하세요!',w/2,74);
    }
    if(br.hurtFlash>0){c.fillStyle=`rgba(239,68,68,${(br.hurtFlash*.6).toFixed(2)})`;c.fillRect(0,0,w,h);}
    if(br.hitFlash>0){c.strokeStyle='rgba(250,204,21,.9)';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6);}
    c.restore();

    // Kill feed
    c.save(); c.font='bold 12px sans-serif'; c.textAlign='left';
    br.killFeed.forEach((kf,i)=>{c.fillStyle='rgba(2,6,23,.74)';c.fillRect(12,12+i*22,255,19);c.fillStyle=kf.color;c.fillText(kf.msg,18,26+i*22);});
    c.restore();

    // Dedicated Island Minimap
    const ms=132, pad=12, ox=w-ms-pad, oy=pad, cell=ms/BR_SIZE;
    c.save();
    c.fillStyle=t.minimapBg; c.globalAlpha=0.92; c.fillRect(ox-2,oy-2,ms+4,ms+18);
    c.globalAlpha=1; c.strokeStyle='#facc15'; c.lineWidth=1.5; c.strokeRect(ox-2,oy-2,ms+4,ms+18);
    for(let y=0;y<BR_SIZE;y++) for(let x=0;x<BR_SIZE;x++){
      const ch=br.map[y][x];
      if(ch==='4'){c.fillStyle='#0284c7';c.fillRect(ox+x*cell,oy+y*cell,cell+.3,cell+.3);}
      else if(ch!=='0'){c.fillStyle='#94a3b8';c.fillRect(ox+x*cell,oy+y*cell,cell+.4,cell+.4);}
    }
    c.fillStyle='#facc15'; for(const it of br.loot) if(!it.taken) c.fillRect(ox+it.x*cell-1,oy+it.y*cell-1,2.2,2.2);
    c.strokeStyle='#38bdf8'; c.lineWidth=1.8; c.beginPath(); c.arc(ox+br.zone.cx*cell,oy+br.zone.cy*cell,br.zone.r*cell,0,Math.PI*2); c.stroke();
    c.strokeStyle='#fff'; c.lineWidth=1.2; c.beginPath(); c.arc(ox+br.zone.nextCx*cell,oy+br.zone.nextCy*cell,br.zone.nextR*cell,0,Math.PI*2); c.stroke();
    const nowMs=Date.now(); for(const b of br.bots) if(b.alive&&b.pingUntil>nowMs){c.fillStyle='#ef4444';c.beginPath();c.arc(ox+b.x*cell,oy+b.y*cell,2.8,0,Math.PI*2);c.fill();}
    const px=ox+br.x*cell, py=oy+br.y*cell;
    c.fillStyle='rgba(74,222,128,.28)'; c.beginPath(); c.moveTo(px,py); c.arc(px,py,15,br.a-0.55,br.a+0.55); c.closePath(); c.fill();
    c.fillStyle='#4ade80'; c.beginPath(); c.arc(px,py,3,0,Math.PI*2); c.fill();
    c.fillStyle='#fef08a'; c.font='bold 9.5px sans-serif'; c.textAlign='center'; c.fillText('🏝️ 에란겔 섬', ox+ms/2, oy+ms+12);
    c.restore();
  }

  function stopBR(){
    if(brRaf) cancelAnimationFrame(brRaf);
    brRaf=0; br=null; brKeys={};
    document.removeEventListener('mousemove',onBrMouseMove);
    window.removeEventListener('keydown',onBrKeyDown);
    window.removeEventListener('keyup',onBrKeyUp);
  }
  function exitFantasyBR(){ stopBR(); if(typeof window.openFantasyFPS==='function') window.openFantasyFPS(); }

  const prevOpenFps=window.openFantasyFPS;
  if(typeof prevOpenFps==='function'){
    window.openFantasyFPS=function(){
      const r=prevOpenFps.apply(this,arguments);
      const panel=document.querySelector('#content-area .fps-lobby-grid .fps-panel:first-child');
      if(panel&&!document.getElementById('fps-br-launch-btn')){
        panel.insertAdjacentHTML('beforeend',`<div style="margin-top:10px;padding:10px;border-radius:10px;background:linear-gradient(135deg,#7c2d12,#1e3a8a);border:1.5px solid #facc15;">
          <b style="color:#fef08a;">🪂 배그 스타일 16인 배틀로얄 (전용 에란겔 섬!)</b>
          <p style="margin:4px 0 8px;font-size:12px;color:#e2e8f0;">낙하산 강하(WASD/Space) · 40×40 전용 섬 · 상하좌우 카메라 · 손+무기 · 관전 & 최후의 1인 승리!</p>
          <button id="fps-br-launch-btn" class="fps-primary" style="width:100%;background:linear-gradient(135deg,#ea580c,#eab308);color:#111;font-weight:900;border-color:#fef08a;" onclick="startFantasyBR()">🪂 배틀로얄 낙하 시작!</button>
        </div>`);
      }
      return r;
    };
  }

  const brCss=document.createElement('style');
  brCss.textContent=`
    .br-topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;background:#0f172a;border:1.5px solid #facc15;border-radius:9px;font-size:12.5px}
    .br-pill{padding:2px 9px;border-radius:999px;background:#1e293b;color:#f8fafc;font-weight:800;font-size:11.5px}
    .br-pill.kill{background:#7f1d1d;color:#fecaca}.br-pill.zone{background:#0c4a6e;color:#bae6fd}
    .br-compass{text-align:center;font-family:monospace;font-size:12px;font-weight:800;letter-spacing:.1em;color:#e2e8f0;background:rgba(2,6,23,.82);padding:4px 8px;border-radius:6px;margin:6px 0}
    .br-bottom-hud{position:absolute;left:10px;right:10px;bottom:10px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none;gap:10px}
    .br-stat-bar{background:rgba(2,6,23,.78);border:1px solid #475569;border-radius:8px;padding:7px 10px;font-size:11px;min-width:175px;display:grid;gap:4px}
    .br-bar{height:6px;background:#1e293b;border-radius:999px;overflow:hidden}.br-bar i{display:block;height:100%}
    .br-ammo-box{background:rgba(2,6,23,.82);border:1px solid #facc15;border-radius:8px;padding:7px 12px;text-align:right}
    .br-ammo-num{font-family:monospace;font-size:20px;font-weight:900;color:#fef08a}
    .br-result-overlay{position:absolute;inset:0;background:rgba(2,6,23,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;color:#fff}
    .br-result-overlay h2{color:#fde047;margin:4px 0 8px}
    .br-spectate-banner{position:absolute;top:52px;left:50%;transform:translateX(-50%);background:rgba(127,29,29,.92);border:1.5px solid #fca5a5;border-radius:9px;padding:6px 12px;color:#fff;font-size:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:8}
    .br-touch-bar{display:none;position:absolute;bottom:78px;left:8px;gap:4px;flex-wrap:wrap}
    .br-touch-bar button{background:#0f172acc;color:#fff;border:1px solid #7dd3fc;border-radius:7px;padding:7px 9px;font-size:11px}
    @media(max-width:700px){.br-touch-bar{display:flex}}
  `;
  document.head.appendChild(brCss);

  window.startFantasyBR=startFantasyBR;
  window.exitFantasyBR=exitFantasyBR;
  window.brDeployOrLand=brDeployOrLand;
  window.brShoot=brShoot;
  window.brReload=brReload;
  window.brLootNearby=brLootNearby;
  window.brTouch=brTouch;
  window.getBRState=()=>br;
})();


/* PHASE13_SQUAD_5V5_TACTICAL_AI */
(function(){
  const $ = id => document.getElementById(id);
  const SQ_SIZE = 20;
  const SQ_RADIUS = 0.28;
  const SQ_BLUE_NAMES = ['철수(아군)','영희(아군)','민준(아군)','지우(아군)'];
  const SQ_RED_NAMES  = ['레드 리더','섀도우','스나이퍼','블리츠','버서커'];

  const SQ_WEAPONS = {
    assault:       { id:'assault',       slot:'primary',   name:'돌격소총',   icon:'🔫', mag:30, reserve:90, delay:115, dmg:28, range:18, spread:.06,  reload:1.5, recoil:5.5 },
    burst:         { id:'burst',         slot:'primary',   name:'점사소총',   icon:'🔫', mag:24, reserve:96, delay:260, dmg:40, range:19, spread:.045, reload:1.6, recoil:7 },
    sniper:        { id:'sniper',        slot:'primary',   name:'저격소총',   icon:'🎯', mag:5,  reserve:25, delay:820, dmg:96, range:24, spread:.025, reload:2.0, recoil:16 },
    shotgun:       { id:'shotgun',       slot:'primary',   name:'쇼티',       icon:'💥', mag:6,  reserve:24, delay:600, dmg:66, range:8,  spread:.22,  reload:1.7, recoil:13 },
    pistol:        { id:'pistol',        slot:'secondary', name:'권총',       icon:'🔫', mag:12, reserve:48, delay:240, dmg:24, range:13, spread:.08,  reload:1.1, recoil:4 },
    revolver:      { id:'revolver',      slot:'secondary', name:'리볼버',     icon:'🤠', mag:6,  reserve:30, delay:480, dmg:56, range:16, spread:.045, reload:1.4, recoil:10 },
    exogun:        { id:'exogun',        slot:'secondary', name:'엑소건',     icon:'🌌', mag:14, reserve:70, delay:220, dmg:44, range:18, spread:.05,  reload:1.3, recoil:6 },
    energy_pistol: { id:'energy_pistol', slot:'secondary', name:'에너지 권총',icon:'⚡', mag:999,reserve:999,delay:185, dmg:36, range:17, spread:.055, reload:0.5, recoil:3.5 }
  };

  // Strict 20x20 symmetrical tactical arena map (no broken borders, generous corridors)
  const SQ_MAP = [
    '11111111111111111111',
    '10000000000000000001',
    '10000000011000000001',
    '10002200011000220001',
    '10002200000000220001',
    '10000000000000000001',
    '10000033000033000001',
    '10000033000033000001',
    '10220000000000002201',
    '10000000022000000001',
    '10000000022000000001',
    '10220000000000002201',
    '10000033000033000001',
    '10000033000033000001',
    '10000000000000000001',
    '10002200000000220001',
    '10002200011000220001',
    '10000000011000000001',
    '10000000000000000001',
    '11111111111111111111'
  ];

  // Strict radius-based collision so NO entity can clip into, hop over, or stand on top of any wall!
  function isCellWall(mx, my){
    return mx < 0 || my < 0 || mx >= SQ_SIZE || my >= SQ_SIZE || SQ_MAP[my][mx] !== '0';
  }
  function sqBlocked(x, y, r = SQ_RADIUS){
    return (
      isCellWall(Math.floor(x - r), Math.floor(y - r)) ||
      isCellWall(Math.floor(x + r), Math.floor(y - r)) ||
      isCellWall(Math.floor(x - r), Math.floor(y + r)) ||
      isCellWall(Math.floor(x + r), Math.floor(y + r))
    );
  }
  function sqSafeMove(ent, dx, dy){
    if(!sqBlocked(ent.x + dx, ent.y)) ent.x += dx;
    if(!sqBlocked(ent.x, ent.y + dy)) ent.y += dy;
    // Hard anti-clipping rollback clamp!
    if(sqBlocked(ent.x, ent.y)){
      ent.x = ent.lastSafeX ?? ent.x;
      ent.y = ent.lastSafeY ?? ent.y;
    } else {
      ent.lastSafeX = ent.x;
      ent.lastSafeY = ent.y;
    }
  }
  function sqRay(x, y, a, max = 22){
    const ca = Math.cos(a), sa = Math.sin(a);
    for(let d = 0.1; d < max; d += 0.08){
      if(isCellWall(Math.floor(x + ca * d), Math.floor(y + sa * d))) return d;
    }
    return max;
  }
  // BFS next open cell so AI flanks cleanly around walls instead of hugging them
  function sqNextStep(sx, sy, tx, ty){
    const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.floor(tx), y1 = Math.floor(ty);
    if(x0 === x1 && y0 === y1) return [tx, ty];
    const q = [[x0, y0]], seen = new Set([`${x0},${y0}`]), first = new Map();
    let loops = 0;
    while(q.length && loops++ < 220){
      const [cx, cy] = q.shift();
      if(cx === x1 && cy === y1){
        const step = first.get(`${cx},${cy}`);
        return step ? [step[0] + 0.5, step[1] + 0.5] : [tx, ty];
      }
      for(const [ox, oy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx = cx + ox, ny = cy + oy, k = `${nx},${ny}`;
        if(seen.has(k) || isCellWall(nx, ny)) continue;
        seen.add(k);
        first.set(k, (cx === x0 && cy === y0) ? [nx, ny] : first.get(`${cx},${cy}`));
        q.push([nx, ny]);
      }
    }
    return null;
  }

  let sq = null, sqRaf = 0, sqLast = 0, sqKeys = {}, sqCanvas = null, sqCtx = null, sqAutoTimer = 0, sqAudio = null;

  function playSqSfx(kind){
    try{
      const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
      if(!sqAudio) sqAudio = new AC();
      if(sqAudio.state === 'suspended') sqAudio.resume().catch(()=>{});
      const now = sqAudio.currentTime, o = sqAudio.createOscillator(), g = sqAudio.createGain();
      o.connect(g); g.connect(sqAudio.destination);
      if(kind==='hit'){o.type='square';o.frequency.setValueAtTime(1220,now);o.frequency.exponentialRampToValueAtTime(600,now+.055);g.gain.setValueAtTime(.07,now);g.gain.exponentialRampToValueAtTime(.001,now+.06);o.start(now);o.stop(now+.065);}
      else if(kind==='hurt'){o.type='sawtooth';o.frequency.setValueAtTime(155,now);o.frequency.exponentialRampToValueAtTime(60,now+.13);g.gain.setValueAtTime(.11,now);g.gain.exponentialRampToValueAtTime(.001,now+.14);o.start(now);o.stop(now+.15);}
      else if(kind==='reload'){o.type='square';o.frequency.setValueAtTime(480,now);o.frequency.setValueAtTime(680,now+.08);g.gain.setValueAtTime(.06,now);g.gain.exponentialRampToValueAtTime(.001,now+.16);o.start(now);o.stop(now+.17);}
      else if(kind==='win'){[523,659,784,1046].forEach((f,i)=>{const oo=sqAudio.createOscillator(),gg=sqAudio.createGain();oo.type='triangle';oo.frequency.value=f;oo.connect(gg);gg.connect(sqAudio.destination);gg.gain.setValueAtTime(.08,now+i*.08);gg.gain.exponentialRampToValueAtTime(.001,now+i*.08+.26);oo.start(now+i*.08);oo.stop(now+i*.08+.28);});o.disconnect();g.disconnect();}
      else {o.type='square';o.frequency.setValueAtTime(340,now);o.frequency.exponentialRampToValueAtTime(88,now+.08);g.gain.setValueAtTime(.08,now);g.gain.exponentialRampToValueAtTime(.001,now+.09);o.start(now);o.stop(now+.095);}
    }catch(e){}
  }

  function sqTheme(mapId){
    const all = (typeof window.getFPSMapThemes === 'function') ? window.getFPSMapThemes() : {};
    return all[mapId] || {
      id:'arena', icon:'❄️', name:'크리스탈 아레나', badge:'ICE CITADEL',
      sky:['#0f3b66','#5ba8d8','#e0f7ff'], floor:['#5c7c94','#182738'],
      fog:'rgba(205,244,255,', walls:{'1':[0.56,0.72,0.88],'2':[0.86,0.97,1.08],'3':[0.28,0.58,0.98]},
      accentStrip:'rgba(180,248,255,.55)', border:'#38bdf8', minimapBg:'#0b1c2e'
    };
  }

  // Adaptive Tactical AI Brain analyzing the player's real habits!
  function createBrain(){
    return {
      leftCount: 0, rightCount: 0, closeCount: 0, farCount: 0,
      lastWeapon: 'assault',
      strategy: 'balanced',
      summary: '유저 패턴 수집 중…'
    };
  }
  function updateBrainFromPlayer(){
    if(!sq || !sq.playerAlive) return;
    const b = sq.aiBrain;
    b.lastWeapon = sq.primaryId;
    if(sq.x < SQ_SIZE * 0.42) b.leftCount++;
    else if(sq.x > SQ_SIZE * 0.58) b.rightCount++;
    const livingRed = sq.units.filter(u => u.team === 'red' && u.alive);
    if(livingRed.length){
      const minD = Math.min(...livingRed.map(u => Math.hypot(u.x - sq.x, u.y - sq.y)));
      if(minD < 6.5) b.closeCount++;
      else if(minD > 10.5) b.farCount++;
    }
    if(b.lastWeapon === 'sniper' || b.farCount > b.closeCount + 2){
      b.strategy = 'rush_flank';
      b.summary = '원거리 저격형 감지 → 엄폐물 우회 & 근접 압박!';
    } else if(b.lastWeapon === 'shotgun' || b.closeCount > b.farCount + 2){
      b.strategy = 'kite_back';
      b.summary = '근거리 돌격형 감지 → 거리 유지 & 교차 사격!';
    } else if(b.leftCount > b.rightCount + 3){
      b.strategy = 'block_left';
      b.summary = '좌측 우회 습관 감지 → 왼쪽 경로 집중 매복!';
    } else if(b.rightCount > b.leftCount + 3){
      b.strategy = 'block_right';
      b.summary = '우측 우회 습관 감지 → 오른쪽 경로 집중 매복!';
    } else {
      b.strategy = 'balanced';
      b.summary = '전선 밸런스 분석 중 → 팀 협공 포위!';
    }
  }

  function makeSquadUnits(teamSize){
    const units = [];
    const blueXs = [2.5, 5.5, 14.5, 17.0];
    const redXs  = [2.5, 6.0, 10.5, 14.0, 17.5];
    // Blue team AI allies (teamSize - 1) on open row 18
    for(let i = 0; i < teamSize - 1; i++){
      const sx = blueXs[i] || (3.5 + i * 2.2), sy = 18.5;
      units.push({
        id:'blue_' + i, team:'blue', name:SQ_BLUE_NAMES[i] || `아군${i+1}`,
        x:sx, y:sy, lastSafeX:sx, lastSafeY:sy, a:-Math.PI/2,
        hp:100, armor:25, alive:true, fireCd:0.5 + Math.random()*0.4, flash:0, dmg:14, strafe:i%2?1:-1, strafeTimer:1
      });
    }
    // Red team AI enemies (teamSize) on open row 1
    for(let i = 0; i < teamSize; i++){
      const sx = redXs[i] || (3.5 + i * 2.5), sy = 1.5;
      units.push({
        id:'red_' + i, team:'red', name:SQ_RED_NAMES[i] || `적군${i+1}`,
        x:sx, y:sy, lastSafeX:sx, lastSafeY:sy, a:Math.PI/2,
        hp:100, armor:25, alive:true, fireCd:0.7 + Math.random()*0.5, flash:0, dmg:16, strafe:i%2?1:-1, strafeTimer:1
      });
    }
    return units;
  }

  function startFantasySquad(teamSize = 5, mapId = null){
    stopSquad();
    const clampedSize = Math.max(2, Math.min(5, Number(teamSize) || 5));
    const chosenMap = mapId || (window.player && window.player.fpsMapId) || 'arena';
    const area = $('content-area'); if(!area) return;

    sq = {
      teamSize: clampedSize, mapId: chosenMap, theme: sqTheme(chosenMap),
      phase: 'weapon_select', // 'weapon_select' -> 'play' -> 'spectate' -> 'round_end' -> 'match_end'
      round: 1, score: [0, 0], // [blue, red]
      primaryId: 'assault', secondaryId: 'pistol', utilityChoice: 'armor',
      activeSlot: 'primary',
      weapon: { ...SQ_WEAPONS.assault, ammo: SQ_WEAPONS.assault.mag, reserve: SQ_WEAPONS.assault.reserve },
      x: 10.5, y: 18.5, lastSafeX: 10.5, lastSafeY: 18.5, a: -Math.PI/2, pitch: 0,
      hp: 100, armor: 50, playerAlive: true,
      reloading: false, reloadLeft: 0, lastShot: 0, recoil: 0, shake: 0, muzzle: 0, hurtFlash: 0, hitFlash: 0,
      aim: false, fireHeld: false, kills: 0, deaths: 0,
      units: makeSquadUnits(clampedSize),
      spectateId: null,
      aiBrain: createBrain(),
      brainTimer: 0,
      feed: [], dmgFloats: [],
      autoCountdown: 0
    };

    area.innerHTML = `<section class="fps-shell sq-shell">
      <div class="br-topbar" style="border-color:${sq.theme.border}">
        <button onclick="exitFantasySquad()">← 로비</button>
        <span><b>👥 ${clampedSize}v${clampedSize} 다인전</b> · R${sq.round}</span>
        <span class="sq-score"><b style="color:#38bdf8">🔵 <span id="sq-blue-score">0</span></b> : <b style="color:#f87171"><span id="sq-red-score">0</span> 🔴</b></span>
        <span class="br-pill" id="sq-alive-txt">🔵 ${clampedSize} vs 🔴 ${clampedSize}</span>
        <button onclick="openSquadWeaponSelect()" style="padding:4px 8px;font-size:11px;">🔫 무기 변경</button>
      </div>
      <div class="sq-brain-bar" id="sq-brain-bar">🧠 적 AI 분석: <span id="sq-brain-txt">유저 패턴 수집 중…</span></div>
      <div class="fps-stage" style="border-color:${sq.theme.border}">
        <canvas id="sq-canvas" width="900" height="520" tabindex="0"></canvas>
        <div class="fps-crosshair" id="sq-crosshair">+</div>
        <div class="br-bottom-hud">
          <div class="br-stat-bar">
            <div>HP <b id="sq-hp-txt">100</b> <div class="br-bar"><i id="sq-hp-bar" style="width:100%;background:#22c55e;"></i></div></div>
            <div>아머 <b id="sq-ar-txt">50</b> <div class="br-bar"><i id="sq-ar-bar" style="width:50%;background:#38bdf8;"></i></div></div>
          </div>
          <div class="br-ammo-box">
            <b id="sq-wep-name">🖐️ 🔫 돌격소총 들고 있음</b>
            <div id="sq-ammo-txt" class="br-ammo-num">30 / 90</div>
            <small id="sq-reload-txt" style="color:#fde68a;"></small>
          </div>
        </div>
        <div id="sq-overlay"></div>
      </div>
      <p class="fps-controls">WASD 이동 · 마우스/←→↑↓ 상하좌우 카메라 · 클릭 발사 · 우클릭 조준 · R 재장전 · 1/2 주무기/보조무기 · Q/E 관전 팀원 전환 · <b>벽 관통 완전 차단!</b></p>
    </section>`;

    sqCanvas = $('sq-canvas'); sqCtx = sqCanvas.getContext('2d'); sqCanvas.focus();
    sqCanvas.addEventListener('click', () => { if(sq && sq.phase === 'play') sqCanvas.requestPointerLock && sqCanvas.requestPointerLock(); });
    sqCanvas.addEventListener('contextmenu', e => e.preventDefault());
    sqCanvas.addEventListener('mousedown', onSqMouseDown);
    sqCanvas.addEventListener('mouseup', onSqMouseUp);
    document.addEventListener('mousemove', onSqMouseMove);
    window.addEventListener('keydown', onSqKeyDown);
    window.addEventListener('keyup', onSqKeyUp);

    openSquadWeaponSelect();
    sqLast = performance.now();
    sqRaf = requestAnimationFrame(sqFrame);
  }

  function openSquadWeaponSelect(){
    if(!sq) return;
    sq.phase = 'weapon_select';
    const ov = $('sq-overlay'); if(!ov) return;
    const pBtns = ['assault','burst','sniper','shotgun'].map(id => {
      const w = SQ_WEAPONS[id];
      return `<button class="sq-wep-btn ${sq.primaryId===id?'active':''}" onclick="pickSquadWeapon('primary','${id}')">${w.icon} ${w.name}<br><small>DMG ${w.dmg} · 탄창 ${w.mag}</small></button>`;
    }).join('');
    const sBtns = ['pistol','revolver','exogun','energy_pistol'].map(id => {
      const w = SQ_WEAPONS[id];
      return `<button class="sq-wep-btn ${sq.secondaryId===id?'active':''}" onclick="pickSquadWeapon('secondary','${id}')">${w.icon} ${w.name}<br><small>DMG ${w.dmg} · ${id==='energy_pistol'?'∞탄':`탄창 ${w.mag}`}</small></button>`;
    }).join('');
    ov.innerHTML = `<div class="br-result-overlay" style="z-index:10">
      <h2 style="margin:0 0 6px">🔫 무기 선택 (게임 시작 전 / 라운드 준비)</h2>
      <p style="margin:0 0 10px;font-size:12px;color:#cbd5e1">주무기와 보조무기를 고른 뒤 출격하세요! (라운드 중에도 언제든 변경 가능)</p>
      <div style="width:100%;max-width:560px;text-align:left;margin-bottom:8px;"><b style="color:#7dd3fc">주무기 (1번)</b><div class="sq-wep-grid">${pBtns}</div></div>
      <div style="width:100%;max-width:560px;text-align:left;margin-bottom:10px;"><b style="color:#fde68a">보조무기 (2번)</b><div class="sq-wep-grid">${sBtns}</div></div>
      <div style="display:flex;gap:8px;">
        <button class="sq-wep-btn ${sq.utilityChoice==='armor'?'active':''}" onclick="pickSquadUtility('armor')">🦺 방탄조끼 (+50 아머)</button>
        <button class="sq-wep-btn ${sq.utilityChoice==='medkit'?'active':''}" onclick="pickSquadUtility('medkit')">🩹 강화 구급 (+120 HP)</button>
      </div>
      <button class="fps-primary" style="margin-top:12px;padding:10px 26px;font-weight:900;" onclick="confirmSquadStart()">⚔️ 선택 완료 · 출격!</button>
    </div>`;
  }
  function pickSquadWeapon(slot, id){
    if(!sq || !SQ_WEAPONS[id]) return;
    if(slot === 'primary') sq.primaryId = id;
    else sq.secondaryId = id;
    openSquadWeaponSelect();
  }
  function pickSquadUtility(kind){
    if(!sq) return;
    sq.utilityChoice = kind;
    openSquadWeaponSelect();
  }
  function confirmSquadStart(){
    if(!sq) return;
    sq.activeSlot = 'primary';
    const w = SQ_WEAPONS[sq.primaryId] || SQ_WEAPONS.assault;
    sq.weapon = { ...w, ammo: w.mag, reserve: w.reserve };
    sq.armor = sq.utilityChoice === 'armor' ? 50 : 20;
    sq.hp = sq.utilityChoice === 'medkit' ? 120 : 100;
    sq.reloading = false; sq.reloadLeft = 0;
    sq.phase = sq.playerAlive ? 'play' : 'spectate';
    const ov = $('sq-overlay'); if(ov) ov.innerHTML = '';
    pushSqFeed(`⚔️ 라운드 ${sq.round} 교전 개시! (${w.name})`, '#7dd3fc');
  }

  function pushSqFeed(msg, color = '#fef08a'){
    if(!sq) return;
    sq.feed.unshift({ msg, color, until: Date.now() + 5000 });
    if(sq.feed.length > 5) sq.feed.pop();
  }

  function onSqMouseMove(e){
    if(!sq || sq.phase !== 'play' || document.pointerLockElement !== sqCanvas) return;
    sq.a += e.movementX * 0.0028;
    sq.pitch = Math.max(-180, Math.min(180, sq.pitch - e.movementY * 0.55));
  }
  function onSqMouseDown(e){
    if(!sq || sq.phase !== 'play') return;
    if(e.button === 0){ sq.fireHeld = true; sqShoot(); }
    if(e.button === 2) sq.aim = true;
  }
  function onSqMouseUp(e){
    if(!sq) return;
    if(e.button === 0) sq.fireHeld = false;
    if(e.button === 2) sq.aim = false;
  }
  function onSqKeyDown(e){
    if(!sq) return;
    const k = (e.key || '').toLowerCase();
    sqKeys[k] = true;
    if([' ','arrowleft','arrowright','arrowup','arrowdown'].includes(k)) e.preventDefault();
    if(k === 'r' && !e.repeat) sqReload();
    if(k === '1' && !e.repeat) switchSqSlot('primary');
    if(k === '2' && !e.repeat) switchSqSlot('secondary');
    if(sq.phase === 'spectate' && (k === 'q' || k === 'e') && !e.repeat) cycleSpectateAlly(k === 'e' ? 1 : -1);
  }
  function onSqKeyUp(e){ sqKeys[(e.key || '').toLowerCase()] = false; }

  function switchSqSlot(slot){
    if(!sq || sq.phase !== 'play') return;
    sq.activeSlot = slot;
    const id = slot === 'primary' ? sq.primaryId : sq.secondaryId;
    const w = SQ_WEAPONS[id] || SQ_WEAPONS.pistol;
    sq.weapon = { ...w, ammo: w.mag, reserve: w.reserve };
    sq.reloading = false; sq.reloadLeft = 0;
  }
  function sqReload(){
    if(!sq || sq.phase !== 'play' || sq.reloading || sq.weapon.id === 'energy_pistol') return;
    if(sq.weapon.ammo >= sq.weapon.mag || sq.weapon.reserve <= 0) return;
    sq.reloading = true; sq.reloadLeft = sq.weapon.reload; playSqSfx('reload');
    const rt = $('sq-reload-txt'); if(rt) rt.textContent = '재장전 중...';
  }
  function finishSqReload(){
    if(!sq) return;
    const take = Math.min(sq.weapon.mag - sq.weapon.ammo, sq.weapon.reserve);
    sq.weapon.ammo += take; sq.weapon.reserve -= take;
    sq.reloading = false; sq.reloadLeft = 0;
    const rt = $('sq-reload-txt'); if(rt) rt.textContent = '';
  }

  function cycleSpectateAlly(dir = 1){
    if(!sq) return;
    const allies = sq.units.filter(u => u.team === 'blue' && u.alive);
    if(!allies.length) return;
    const idx = allies.findIndex(a => a.id === sq.spectateId);
    const next = allies[(idx + dir + allies.length) % allies.length];
    sq.spectateId = next.id;
  }

  function applySqDamageToPlayer(dmg, attackerName){
    if(!sq || !sq.playerAlive || sq.phase !== 'play') return;
    let rem = dmg;
    if(sq.armor > 0){ const ab = Math.min(sq.armor, Math.ceil(rem * 0.5)); sq.armor -= ab; rem -= ab; }
    sq.hp = Math.max(0, sq.hp - rem);
    sq.hurtFlash = 0.34; sq.shake = Math.min(12, sq.shake + 5); playSqSfx('hurt');
    if(sq.hp <= 0){
      sq.playerAlive = false;
      sq.deaths++;
      pushSqFeed(`💀 ${attackerName} → 나를 처치! 아군 화면으로 전환!`, '#f87171');
      // Switch camera to surviving Blue Team teammate!
      const ally = sq.units.find(u => u.team === 'blue' && u.alive);
      if(ally){
        sq.phase = 'spectate';
        sq.spectateId = ally.id;
      }
      checkSquadRoundEnd();
    }
  }

  function sqShoot(){
    if(!sq || sq.phase !== 'play' || sq.reloading) return;
    const w = sq.weapon;
    if(Date.now() - sq.lastShot < w.delay) return;
    if(w.id !== 'energy_pistol' && w.ammo <= 0){ sqReload(); return; }
    sq.lastShot = Date.now();
    if(w.id !== 'energy_pistol') w.ammo--;
    sq.muzzle = 0.08; sq.recoil = Math.min(24, sq.recoil + w.recoil); sq.shake = Math.min(9, sq.shake + w.recoil * 0.3);
    playSqSfx('gun');
    const spread = sq.aim ? w.spread * 0.55 : w.spread;
    let best = null, bestD = w.range;
    for(const u of sq.units){
      if(!u.alive || u.team !== 'red') continue;
      const dx = u.x - sq.x, dy = u.y - sq.y, d = Math.hypot(dx, dy);
      if(d > bestD) continue;
      const ang = Math.atan2(dy, dx), delta = Math.abs(Math.atan2(Math.sin(ang - sq.a), Math.cos(ang - sq.a)));
      if(delta < spread && sqRay(sq.x, sq.y, ang, d + 0.1) > d){ bestD = d; best = u; }
    }
    if(best){
      best.hp -= w.dmg; sq.hitFlash = 0.16; playSqSfx('hit');
      sq.dmgFloats.push({ text:`-${w.dmg}`, x:450+(Math.random()-.5)*35, y:225, life:0.7 });
      if(best.hp <= 0){
        best.alive = false; sq.kills++;
        pushSqFeed(`🔵 나 🔫 🔴 ${best.name} 처치!`, '#4ade80');
        checkSquadRoundEnd();
      }
    }
    if(w.id !== 'energy_pistol' && w.ammo <= 0 && w.reserve > 0) sqReload();
  }

  function checkSquadRoundEnd(){
    if(!sq || sq.phase === 'round_end' || sq.phase === 'match_end') return;
    const blueAlive = (sq.playerAlive ? 1 : 0) + sq.units.filter(u => u.team === 'blue' && u.alive).length;
    const redAlive = sq.units.filter(u => u.team === 'red' && u.alive).length;
    if(blueAlive === 0 || redAlive === 0){
      const blueWon = redAlive === 0;
      sq.score[blueWon ? 0 : 1]++;
      if(blueWon) playSqSfx('win');
      const matchOver = sq.score[0] >= 3 || sq.score[1] >= 3;
      sq.phase = matchOver ? 'match_end' : 'round_end';
      const ov = $('sq-overlay');
      if(matchOver){
        const won = sq.score[0] > sq.score[1];
        const gold = won ? 2500 + sq.kills * 300 : 400 + sq.kills * 120;
        const exp = won ? 320 : 100;
        if(typeof window.player !== 'undefined' && window.player){
          player.gold = (player.gold || 0) + gold; player.exp = (player.exp || 0) + exp;
          if(won) player.diamond = (player.diamond || 0) + 35;
          if(typeof window.checkLevelUp === 'function') window.checkLevelUp();
          if(typeof window.saveGame === 'function') window.saveGame();
        }
        if(ov) ov.innerHTML = `<div class="br-result-overlay">
          <h2>${won ? '🏆 블루팀 최종 승리!' : '💀 레드팀 승리 (패배)'}</h2>
          <p>최종 스코어 🔵 ${sq.score[0]} : ${sq.score[1]} 🔴 · 킬 ${sq.kills} / 데스 ${sq.deaths}</p>
          <p>보상: +${gold.toLocaleString()}G · +${exp} EXP${won ? ' · +35💎' : ''}</p>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button class="fps-primary" onclick="startFantasySquad(${sq.teamSize},'${sq.mapId}')">🔄 다시 하기</button>
            <button onclick="exitFantasySquad()">로비로</button>
          </div>
        </div>`;
      } else {
        sq.autoCountdown = 3;
        if(ov) ov.innerHTML = `<div class="br-result-overlay">
          <h2>${blueWon ? '🔵 라운드 승리!' : '🔴 라운드 패배!'}</h2>
          <p>현재 스코어 🔵 ${sq.score[0]} : ${sq.score[1]} 🔴</p>
          <p id="sq-auto-next" style="color:#fde047;font-weight:800;">⏱️ 3초 후 다음 라운드 무기 선택 자동 시작!</p>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button class="fps-primary" onclick="nextSquadRound()">바로 다음 라운드</button>
            <button onclick="exitFantasySquad()">나가기</button>
          </div>
        </div>`;
        if(sqAutoTimer) clearInterval(sqAutoTimer);
        sqAutoTimer = setInterval(() => {
          if(!sq || sq.phase !== 'round_end'){ clearInterval(sqAutoTimer); sqAutoTimer = 0; return; }
          sq.autoCountdown--;
          const el = $('sq-auto-next');
          if(el) el.textContent = `⏱️ ${sq.autoCountdown}초 후 다음 라운드 무기 선택 자동 시작!`;
          if(sq.autoCountdown <= 0){ clearInterval(sqAutoTimer); sqAutoTimer = 0; nextSquadRound(); }
        }, 1000);
      }
    }
  }

  function nextSquadRound(){
    if(!sq) return;
    if(sqAutoTimer){ clearInterval(sqAutoTimer); sqAutoTimer = 0; }
    sq.round++;
    sq.playerAlive = true; sq.hp = 100; sq.armor = 50;
    sq.x = 10.5; sq.y = 18.5; sq.lastSafeX = 10.5; sq.lastSafeY = 18.5; sq.a = -Math.PI/2; sq.pitch = 0;
    sq.units = makeSquadUnits(sq.teamSize);
    sq.spectateId = null;
    openSquadWeaponSelect();
  }

  function updateSquadAI(dt){
    for(const u of sq.units){
      if(!u.alive) continue;
      u.fireCd -= dt; u.flash = Math.max(0, u.flash - dt); u.strafeTimer -= dt;
      if(u.strafeTimer <= 0){ u.strafeTimer = 0.8 + Math.random()*1.2; u.strafe *= -1; }

      // Gather living opponents
      const foes = [];
      if(u.team === 'red' && sq.playerAlive) foes.push({ isPlayer:true, x:sq.x, y:sq.y, ref:sq });
      sq.units.forEach(o => { if(o.alive && o.team !== u.team) foes.push({ isPlayer:false, x:o.x, y:o.y, ref:o }); });
      if(!foes.length) continue;
      foes.sort((a,b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));
      const target = foes[0];
      const dx = target.x - u.x, dy = target.y - u.y, d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const visible = sqRay(u.x, u.y, ang, d + 0.1) > d;
      u.a = ang;

      // Adaptive strategy steering for Red Team AI!
      let goalX = target.x, goalY = target.y;
      if(u.team === 'red'){
        if(sq.aiBrain.strategy === 'block_left') goalX = Math.max(2.5, target.x - 2.5);
        else if(sq.aiBrain.strategy === 'block_right') goalX = Math.min(SQ_SIZE - 2.5, target.x + 2.5);
        else if(sq.aiBrain.strategy === 'kite_back' && d < 6.5){ goalX = u.x - Math.cos(ang)*3; goalY = u.y - Math.sin(ang)*3; }
      }

      // BFS wall-aware steering + strict radius collision!
      const spd = (u.team === 'red' && sq.aiBrain.strategy === 'rush_flank' ? 2.15 : 1.75) * dt;
      if(visible && d < 6.5){
        const sx = -Math.sin(ang) * u.strafe * spd;
        const sy = Math.cos(ang) * u.strafe * spd;
        sqSafeMove(u, sx, sy);
      } else {
        const next = sqNextStep(u.x, u.y, goalX, goalY);
        if(next){
          const gx = next[0] - u.x, gy = next[1] - u.y, gd = Math.max(0.01, Math.hypot(gx, gy));
          sqSafeMove(u, (gx/gd)*spd, (gy/gd)*spd);
        }
      }

      // Fire when visible — Red AI is genuinely lethal and can kill the player!
      if(visible && d < 13 && u.fireCd <= 0){
        u.fireCd = (u.team === 'red' ? 0.85 : 0.95) + Math.random()*0.45;
        u.flash = 0.12;
        if(Math.random() < (u.team === 'red' ? 0.62 : 0.58)){
          if(target.isPlayer){
            applySqDamageToPlayer(u.dmg, u.name);
          } else {
            target.ref.hp -= u.dmg;
            if(target.ref.hp <= 0){
              target.ref.alive = false;
              pushSqFeed(`${u.team==='blue'?'🔵':'🔴'} ${u.name} 🔫 ${target.ref.name}`, u.team==='blue'?'#38bdf8':'#f87171');
              checkSquadRoundEnd();
            }
          }
        }
      }
    }
  }

  function sqFrame(now){
    if(!sq) return;
    const dt = Math.min(0.05, (now - sqLast) / 1000); sqLast = now;

    if(sq.phase === 'play'){
      if(sqKeys.arrowleft) sq.a -= dt * 2.25;
      if(sqKeys.arrowright) sq.a += dt * 2.25;
      if(sqKeys.arrowup) sq.pitch = Math.min(180, sq.pitch + dt * 220);
      if(sqKeys.arrowdown) sq.pitch = Math.max(-180, sq.pitch - dt * 220);
      const fwd = (sqKeys.w?1:0)-(sqKeys.s?1:0), side = (sqKeys.d?1:0)-(sqKeys.a?1:0);
      const mag = Math.hypot(fwd, side) || 1, spd = 3.2 * dt, ca = Math.cos(sq.a), sa = Math.sin(sq.a);
      sqSafeMove(sq, (ca*fwd - sa*side)/mag*spd, (sa*fwd + ca*side)/mag*spd);
      if(sq.reloading){ sq.reloadLeft -= dt; if(sq.reloadLeft <= 0) finishSqReload(); }
      if(sq.fireHeld && (sq.weapon.id === 'assault' || sq.weapon.id === 'energy_pistol' || sq.weapon.id === 'exogun')) sqShoot();
      sq.brainTimer += dt;
      if(sq.brainTimer >= 0.8){ sq.brainTimer = 0; updateBrainFromPlayer(); }
      updateSquadAI(dt);
    } else if(sq.phase === 'spectate'){
      updateSquadAI(dt);
      const ally = sq.units.find(u => u.id === sq.spectateId && u.alive) || sq.units.find(u => u.team === 'blue' && u.alive);
      if(ally){ sq.spectateId = ally.id; sq.x = ally.x; sq.y = ally.y; sq.a = ally.a; }
    }

    sq.recoil = Math.max(0, sq.recoil - dt*52);
    sq.shake = Math.max(0, sq.shake - dt*28);
    sq.muzzle = Math.max(0, sq.muzzle - dt);
    sq.hurtFlash = Math.max(0, sq.hurtFlash - dt);
    sq.hitFlash = Math.max(0, sq.hitFlash - dt);
    sq.dmgFloats = sq.dmgFloats.filter(d => { d.y -= 40*dt; d.life -= dt; return d.life > 0; });
    sq.feed = sq.feed.filter(f => f.until > Date.now());
    updateSqHud();
    drawSquad();
    sqRaf = requestAnimationFrame(sqFrame);
  }

  function updateSqHud(){
    const bAlive = (sq.playerAlive ? 1 : 0) + sq.units.filter(u => u.team === 'blue' && u.alive).length;
    const rAlive = sq.units.filter(u => u.team === 'red' && u.alive).length;
    const elA = $('sq-alive-txt'); if(elA) elA.textContent = `🔵 ${bAlive} vs 🔴 ${rAlive}`;
    const bs = $('sq-blue-score'); if(bs) bs.textContent = sq.score[0];
    const rs = $('sq-red-score'); if(rs) rs.textContent = sq.score[1];
    const bt = $('sq-brain-txt'); if(bt) bt.textContent = sq.aiBrain.summary;
    const hp = $('sq-hp-txt'); if(hp) hp.textContent = Math.ceil(sq.hp);
    const hpb = $('sq-hp-bar'); if(hpb) hpb.style.width = `${Math.max(0, Math.min(100, sq.hp))}%`;
    const ar = $('sq-ar-txt'); if(ar) ar.textContent = Math.ceil(sq.armor);
    const arb = $('sq-ar-bar'); if(arb) arb.style.width = `${Math.max(0, sq.armor)}%`;
    const wn = $('sq-wep-name'); if(wn) wn.textContent = `🖐️ ${sq.weapon.icon} ${sq.weapon.name} 들고 있음`;
    const am = $('sq-ammo-txt'); if(am) am.textContent = sq.weapon.id === 'energy_pistol' ? '∞ / ∞' : `${sq.weapon.ammo} / ${sq.weapon.reserve}`;
  }

  function drawSquad(){
    const c = sqCtx, w = sqCanvas.width, h = sqCanvas.height, t = sq.theme;
    const fov = sq.aim ? (sq.weapon.id==='sniper'?Math.PI/6.5:Math.PI/3.5) : Math.PI/2.6;
    const horizon = h*0.5 + sq.pitch - sq.recoil*0.75;

    c.save();
    const sky = c.createLinearGradient(0,0,0,Math.max(10,horizon));
    sky.addColorStop(0,t.sky[0]); sky.addColorStop(.7,t.sky[1]); sky.addColorStop(1,t.sky[2]);
    c.fillStyle=sky; c.fillRect(0,0,w,Math.max(0,horizon));
    const fl = c.createLinearGradient(0,horizon,0,h);
    fl.addColorStop(0,t.floor[0]); fl.addColorStop(1,t.floor[1]);
    c.fillStyle=fl; c.fillRect(0,horizon,w,h-horizon);

    // Walls
    for(let x=0;x<w;x+=3){
      const a = sq.a + (x/w - 0.5)*fov, d = sqRay(sq.x, sq.y, a, 22), corr = d*Math.cos(a-sq.a);
      const wh = Math.min(h*1.85, h/Math.max(0.14, corr)), top = horizon - wh/2;
      const mx = Math.max(0, Math.min(SQ_SIZE-1, Math.floor(sq.x+Math.cos(a)*d)));
      const my = Math.max(0, Math.min(SQ_SIZE-1, Math.floor(sq.y+Math.sin(a)*d)));
      const cell = SQ_MAP[my][mx], shade = Math.max(30, 205-d*10), mul = t.walls[cell] || t.walls['1'];
      c.fillStyle = `rgb(${Math.min(255,shade*mul[0]|0)},${Math.min(255,shade*mul[1]|0)},${Math.min(255,shade*mul[2]|0)})`;
      c.fillRect(x,top,4,wh);
      if(cell==='2'||cell==='3'){ c.fillStyle=t.accentStrip; c.fillRect(x,top+wh*0.46,4,Math.max(2,wh*0.04)); }
    }

    // Allies (Blue) & Enemies (Red)
    const visible = sq.units.filter(u => u.alive && u.id !== sq.spectateId).map(u => ({u, d:Math.hypot(u.x-sq.x, u.y-sq.y)})).sort((a,b)=>b.d-a.d);
    for(const {u, d} of visible){
      const ang = Math.atan2(u.y-sq.y, u.x-sq.x), delta = Math.atan2(Math.sin(ang-sq.a), Math.cos(ang-sq.a));
      if(Math.abs(delta)<fov*0.65 && sqRay(sq.x, sq.y, ang, d+0.1)>d){
        const sx = w/2 + delta/fov*w, eh = Math.min(h*0.72, h/d*0.66), ey = horizon - eh/2;
        c.fillStyle = u.team==='blue' ? '#1d4ed8' : '#b91c1c';
        c.fillRect(sx-eh*0.2, ey+eh*0.27, eh*0.4, eh*0.52);
        c.fillStyle = '#e0b090'; c.beginPath(); c.arc(sx, ey+eh*0.17, eh*0.12, 0, Math.PI*2); c.fill();
        c.fillStyle = u.team==='blue' ? '#38bdf8' : '#f87171';
        c.fillRect(sx-eh*0.12, ey+eh*0.1, eh*0.24, eh*0.06); // colored team helmet band
        c.fillStyle = '#111827'; c.fillRect(sx+eh*0.08, ey+eh*0.42, eh*0.28, eh*0.05);
        if(u.flash>0){ c.fillStyle='#fb923c'; c.beginPath(); c.arc(sx+eh*0.36, ey+eh*0.44, eh*0.07, 0, Math.PI*2); c.fill(); }
        // Team name + HP bar
        const bw = Math.max(36, eh*0.5);
        c.fillStyle = 'rgba(0,0,0,.68)'; c.fillRect(sx-bw/2, ey-12, bw, 6);
        c.fillStyle = u.team==='blue' ? '#38bdf8' : '#ef4444';
        c.fillRect(sx-bw/2+1, ey-11, (bw-2)*Math.max(0,u.hp/100), 4);
        c.fillStyle = u.team==='blue' ? '#bae6fd' : '#fecaca';
        c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText(u.name, sx, ey-16);
      }
    }

    // Gun + Both Hands viewmodel
    if(sq.phase === 'play' || sq.phase === 'spectate'){
      c.save();
      c.translate((sq.aim?w*0.5:w*0.63), h*0.97 + sq.recoil + (sq.reloading?40:0));
      c.fillStyle='#0f172a'; c.fillRect(-30,-74,sq.weapon.id==='sniper'?188:142,20);
      c.fillStyle='#64748b'; c.fillRect(-18,-72,sq.weapon.id==='sniper'?154:114,8);
      c.fillStyle='#e0b090'; c.strokeStyle='#8d5a3b'; c.lineWidth=2;
      c.beginPath(); c.roundRect?c.roundRect(36,-56,36,28,8):c.rect(36,-56,36,28); c.fill(); c.stroke();
      c.fillStyle='#1e293b'; c.fillRect(26,-32,52,36);
      c.fillStyle='#e0b090';
      c.beginPath(); c.roundRect?c.roundRect(-34,-46,32,34,8):c.rect(-34,-46,32,34); c.fill(); c.stroke();
      c.fillStyle='#1e293b'; c.fillRect(-44,-14,50,36);
      c.restore();
    }
    if(sq.muzzle>0){ c.fillStyle='rgba(255,220,110,.88)'; c.beginPath(); c.arc(w*0.64,h*0.71,20+Math.random()*14,0,Math.PI*2); c.fill(); }
    if(sq.hurtFlash>0){ c.fillStyle=`rgba(239,68,68,${(sq.hurtFlash*.6).toFixed(2)})`; c.fillRect(0,0,w,h); }
    if(sq.hitFlash>0){ c.strokeStyle='rgba(250,204,21,.9)'; c.lineWidth=6; c.strokeRect(3,3,w-6,h-6); }

    // Ally spectate banner
    if(sq.phase === 'spectate'){
      const ally = sq.units.find(u => u.id === sq.spectateId);
      c.fillStyle='rgba(12,74,110,.9)'; c.fillRect(w/2-210,16,420,34);
      c.strokeStyle='#38bdf8'; c.strokeRect(w/2-210,16,420,34);
      c.fillStyle='#e0f2fe'; c.font='bold 13px sans-serif'; c.textAlign='center';
      c.fillText(`👥 같은 팀 관전: ${ally?`${ally.name} (HP ${Math.ceil(ally.hp)})`:'없음'} · Q/E 전환`, w/2, 38);
    }

    // Floating damage & kill feed
    c.textAlign='center'; c.font='bold 21px sans-serif';
    for(const df of sq.dmgFloats){ c.globalAlpha=Math.max(0,df.life); c.fillStyle='#fde047'; c.fillText(df.text,df.x,df.y); }
    c.globalAlpha=1;
    c.textAlign='left'; c.font='bold 12px sans-serif';
    sq.feed.forEach((f,i)=>{ c.fillStyle='rgba(2,6,23,.74)'; c.fillRect(12,12+i*22,265,19); c.fillStyle=f.color; c.fillText(f.msg,18,26+i*22); });

    // Minimap (showing strictly walls + Blue team + Red team!)
    const ms=120, pad=12, ox=w-ms-pad, oy=pad, cell=ms/SQ_SIZE;
    c.fillStyle=t.minimapBg; c.globalAlpha=0.9; c.fillRect(ox-2,oy-2,ms+4,ms+4);
    c.globalAlpha=1; c.strokeStyle=t.border; c.strokeRect(ox-2,oy-2,ms+4,ms+4);
    for(let y=0;y<SQ_SIZE;y++) for(let x=0;x<SQ_SIZE;x++) if(SQ_MAP[y][x]!=='0'){ c.fillStyle='#64748b'; c.fillRect(ox+x*cell,oy+y*cell,cell+.4,cell+.4); }
    for(const u of sq.units) if(u.alive){ c.fillStyle=u.team==='blue'?'#38bdf8':'#f87171'; c.beginPath(); c.arc(ox+u.x*cell,oy+u.y*cell,2.8,0,Math.PI*2); c.fill(); }
    if(sq.playerAlive){ c.fillStyle='#4ade80'; c.beginPath(); c.arc(ox+sq.x*cell,oy+sq.y*cell,3.3,0,Math.PI*2); c.fill(); }
    c.restore();
  }

  function stopSquad(){
    if(sqRaf) cancelAnimationFrame(sqRaf);
    if(sqAutoTimer){ clearInterval(sqAutoTimer); sqAutoTimer = 0; }
    sqRaf = 0; sq = null; sqKeys = {};
    document.removeEventListener('mousemove', onSqMouseMove);
    window.removeEventListener('keydown', onSqKeyDown);
    window.removeEventListener('keyup', onSqKeyUp);
  }
  function exitFantasySquad(){ stopSquad(); if(typeof window.openFantasyFPS === 'function') window.openFantasyFPS(); }

  // Hook FPS Lobby to add 2v2 ~ 5v5 Squad Mode launch card
  const prevLobbySq = window.openFantasyFPS;
  if(typeof prevLobbySq === 'function'){
    window.openFantasyFPS = function(){
      const r = prevLobbySq.apply(this, arguments);
      const panel = document.querySelector('#content-area .fps-lobby-grid .fps-panel:first-child');
      if(panel && !document.getElementById('fps-squad-card')){
        panel.insertAdjacentHTML('beforeend', `<div id="fps-squad-card" style="margin-top:10px;padding:10px;border-radius:10px;background:linear-gradient(135deg,#1e3a8a,#581c87);border:1.5px solid #38bdf8;">
          <b style="color:#bae6fd;">👥 다인전 팀 매치 (최대 5v5 · AI 유저 분석!)</b>
          <p style="margin:4px 0 8px;font-size:12px;color:#e2e8f0;">벽 관통 차단 · 시작 후 무기 선택 · 적응형 전략 AI · 사망 시 같은 팀 화면 전환!</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="fps-primary" onclick="startFantasySquad(2)">2v2</button>
            <button class="fps-primary" onclick="startFantasySquad(3)">3v3</button>
            <button class="fps-primary" onclick="startFantasySquad(4)">4v4</button>
            <button class="fps-primary" style="flex:1;background:linear-gradient(135deg,#0284c7,#a855f7);font-weight:900;" onclick="startFantasySquad(5)">👥 5v5 다인전!</button>
          </div>
        </div>`);
      }
      return r;
    };
  }

  const sqCss = document.createElement('style');
  sqCss.textContent = `
    .sq-score{font-size:13.5px;background:#1e293b;padding:2px 10px;border-radius:999px}
    .sq-brain-bar{margin:5px 0;padding:5px 10px;background:rgba(88,28,135,.32);border:1px solid #a855f7;border-radius:7px;font-size:11.5px;color:#f3e8ff;font-weight:700}
    .sq-wep-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:6px;margin-top:5px}
    .sq-wep-btn{padding:8px 8px;border-radius:8px;border:1.5px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;font-size:12px;font-weight:700}
    .sq-wep-btn.active{border-color:#facc15;background:#0c4a6e;box-shadow:0 0 10px rgba(250,204,21,.45)}
  `;
  document.head.appendChild(sqCss);

  window.startFantasySquad = startFantasySquad;
  window.exitFantasySquad = exitFantasySquad;
  window.openSquadWeaponSelect = openSquadWeaponSelect;
  window.pickSquadWeapon = pickSquadWeapon;
  window.pickSquadUtility = pickSquadUtility;
  window.confirmSquadStart = confirmSquadStart;
  window.nextSquadRound = nextSquadRound;
  window.cycleSpectateAlly = cycleSpectateAlly;
  window.sqShoot = sqShoot;
  window.sqReload = sqReload;
  window.getSquadState = () => sq;
  window.sqBlocked = sqBlocked;
})();
