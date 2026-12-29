(function(){
  const FPS_MAPS={
    arena:['1111111111111111','1000000000000001','1020000100003001','1000000100000001','1001100000110001','1000000000000001','1000030002000001','1000000000000001','1000001100000001','1000000000000001','1002000000300001','1000000000000001','1000110001100001','1000000000000001','1000000000000001','1111111111111111'],
    crossroads:['1111111111111111','1000000000000001','1001100000000001','1001100000000001','1000000000000001','1111100000111111','1111100000111111','1000000000000001','1000000000000001','1111100000111111','1111100000111111','1000000000000001','1001100000000001','1001100000000001','1000000000000001','1111111111111111'],
    station:['1111111111111111','1000000000000001','1000001100000001','1000001100000001','1000000000000001','1110000000000111','1000000000000001','1000110000110001','1000110000110001','1000000000000001','1110000000000111','1000000000000001','1000001100000001','1000001100000001','1000000000000001','1111111111111111']
  };
  let selectedMapId='arena', MAP=FPS_MAPS.arena, SIZE=MAP.length;
  const FOV=Math.PI/2.7, W=900, H=520, DIAMOND_SKIN='crystal_sniper';
  let state=null, raf=0, last=0, keys={}, canvas=null, ctx=null, fpsSkinTargetWeapon='sniper';
  const $=id=>document.getElementById(id);
  const fpsSocket=window.io?window.io():null;
  const liveFPSInvites=[];
  let fpsPresenceTimer=0;
  function registerFpsPresence(){if(!fpsSocket||typeof player==='undefined'||!player||!player.nickname)return;fpsSocket.emit('fps:register',{nickname:player.nickname});}
  if(fpsSocket){fpsSocket.on('admin:maintenance-state',state=>window.onFPSMaintenanceState&&window.onFPSMaintenanceState(state));fpsSocket.on('admin:auth-result',data=>window.onFPSAdminAuthResult&&window.onFPSAdminAuthResult(data));fpsSocket.on('admin:announcement',data=>window.onFPSAdminAnnouncement&&window.onFPSAdminAnnouncement(data));fpsSocket.on('admin:command-effect',data=>window.onFPSAdminCommandEffect&&window.onFPSAdminCommandEffect(data));}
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
    fpsSocket.on('admin:announcement',item=>{if(window.onFPSAdminAnnouncement)window.onFPSAdminAnnouncement(item);});
    fpsSocket.on('admin:command-effect',effect=>{if(window.onFPSAdminCommandEffect)window.onFPSAdminCommandEffect(effect);});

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
    fpsSocket.on('fps:health',data=>{if(state&&state.mode==='online'){state.hp=data.hp;$('fps-hp').textContent=Math.max(0,Math.ceil(data.hp));}});
    fpsSocket.on('fps:fire-result',data=>{if(state&&state.mode==='online'){state.enemy.hp=data.enemyHp;if(data.hit)$('fps-hit').textContent='HIT';}});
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
  const FPS_SKINS=[
    {id:'crystal_sniper',name:'화이트 크리스탈',primary:'#f3faff',light:'#ffffff',accent:'#bcecff'},
    {id:'ember_rifle',name:'용암 화염',primary:'#e45b35',light:'#ffc078',accent:'#ff9b52'},
    {id:'violet_blade',name:'보이드 바이올렛',primary:'#9a65e8',light:'#dfc5ff',accent:'#bd83ff'},
    {id:'mint_pistol',name:'민트 네온',primary:'#39bfa4',light:'#a9fff0',accent:'#55e2c1'}
  ];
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
  function equipFpsSkin(id,weaponId=fpsSkinTargetWeapon){ensureFpsCosmetics();if(!player.fpsSkins.includes(id)){toast('아직 보유하지 않은 스킨입니다.');return;}if(!Object.values(LOADOUT_OPTIONS).flat().some(item=>item.id===weaponId)){toast('무기를 찾을 수 없습니다.');return;}player.fpsWeaponSkins[weaponId]=id;player.fpsEquippedSkin=id;fpsSkinTargetWeapon=weaponId;save();toast(`${(FPS_SKINS.find(x=>x.id===id)||{name:'스킨'}).name} · ${weaponId} 장착 완료`);renderFPSArmory();}
  function equipFpsCosmetic(kind,id){ensureFpsCosmetics();const key=kind==='wrap'?'fpsEquippedWrap':kind==='emote'?'fpsEquippedEmote':'fpsEquippedFinisher';const bag=kind==='wrap'?'fpsWraps':kind==='emote'?'fpsEmotes':'fpsFinishers';if(!player[bag].includes(id)){toast('보유 중인 꾸미기만 장착할 수 있습니다.');return;}player[key]=id;save();toast('꾸미기 장착 완료');renderFPSArmory();}
  function equipFpsRewardGun(id){ensureFpsCosmetics();const gun=player.fpsRewardGuns.find(g=>g.id===id);if(!gun)return;player.fpsEquippedRewardGun=id;save();toast(`[${gun.tier}] ${gun.name} 장착 완료`);renderFPSArmory();}
  function equipFPSLoadout(slot,id){ensureFpsCosmetics();if(id==='exogun'&&!player.fpsOwnedWeapons.includes(id)){buyFPSExoGun();return;}if(id==='energy_pistol'&&!player.fpsOwnedWeapons.includes(id)){buyFPSEnergyPistol();return;}if(!player.fpsOwnedWeapons.includes(id)){toast('보유하지 않은 무기입니다.');return;}player.fpsLoadout[slot]=id;save();toast(`${(LOADOUT_OPTIONS[slot]||[]).find(x=>x.id===id)?.name||id} 장착 완료`);renderFPSArmory();}
  function buyFPSExoGun(){ensureFpsCosmetics();if(player.fpsOwnedWeapons.includes('exogun'))return equipFPSLoadout('secondary','exogun');if((player.diamond||0)<649){toast('엑소건은 649 다이아가 필요합니다.');return;}player.diamond-=649;player.fpsOwnedWeapons.push('exogun');player.fpsLoadout.secondary='exogun';save();toast('엑소건을 구매해 보조 무기에 장착했습니다.');renderFPSArmory();}
  function buyFPSEnergyPistol(){ensureFpsCosmetics();if(player.fpsOwnedWeapons.includes('energy_pistol'))return equipFPSLoadout('secondary','energy_pistol');if((player.diamond||0)<1999){toast('에너지 권총은 1,999 다이아가 필요합니다.');return;}player.diamond-=1999;player.fpsOwnedWeapons.push('energy_pistol');player.fpsLoadout.secondary='energy_pistol';save();toast('에너지 권총 구매 완료 · 탄약 무한');renderFPSArmory();}
  function renderFPSArmory(){
    ensureFpsCosmetics();stop();const area=$('content-area');if(!area)return;
    const weaponOptions=Object.values(LOADOUT_OPTIONS).flat(),targetWeapon=weaponOptions.some(item=>item.id===fpsSkinTargetWeapon)?fpsSkinTargetWeapon:(fpsSkinTargetWeapon=player.fpsLoadout.sniper||'sniper'),targetSkin=player.fpsWeaponSkins[targetWeapon]||null;
    const weaponSkinCards=FPS_SKINS.map(item=>{const owned=player.fpsSkins.includes(item.id),active=targetSkin===item.id;return `<article class="fps-cosmetic-card ${active?'equipped':''}"><div class="fps-cosmetic-preview" style="--skin-color:${item.primary};--skin-light:${item.light}">🔫</div><b>${item.name}</b><span>${active?'이 무기에 장착 중':owned?'보유':'미보유'}</span><button ${owned?'':'disabled'} onclick="equipFpsSkin('${item.id}','${targetWeapon}')">${active?'장착됨':owned?'이 무기에 장착':'잠김'}</button></article>`;}).join('');
    const cards=(items,owned,equipped,kind)=>items.map(item=>{const has=owned.includes(item.id),active=equipped===item.id;return `<article class="fps-cosmetic-card ${active?'equipped':''}"><div class="fps-cosmetic-preview" style="--skin-color:${item.primary||item.color||'#64748b'};--skin-light:${item.light||'#cbd5e1'}">${kind==='skin'?'🔫':kind==='wrap'?'◩':kind==='emote'?'🙂':'✨'}</div><b>${item.name}</b><span>${active?'장착 중':has?'보유':'미보유'}</span><button ${has?'':'disabled'} onclick="${kind==='skin'?`equipFpsSkin('${item.id}')`:`equipFpsCosmetic('${kind}','${item.id}')`}">${active?'장착됨':has?'장착':'잠김'}</button></article>`;}).join('');
    const gunCards=player.fpsRewardGuns.length?player.fpsRewardGuns.map(g=>`<article class="fps-cosmetic-card ${player.fpsEquippedRewardGun===g.id?'equipped':''}"><div class="fps-cosmetic-preview">🔫</div><b>${g.name}</b><span>${g.tier} · 공격력 ${g.atk}</span><button onclick="equipFpsRewardGun('${g.id}')">${player.fpsEquippedRewardGun===g.id?'장착 중':'장착'}</button></article>`).join(''):'<p class="fps-note">실제 플레이어 대전에서 승리하면 총을 획득합니다. 최고 보상은 영원한 등급입니다.</p>';
    const loadoutCards=Object.entries(LOADOUT_OPTIONS).map(([slot,items])=>`<div class="fps-panel"><h3>${({primary:'주무기 · 돌격/점사',sniper:'주무기 · 저격소총',secondary:'보조 무기',melee:'근접 무기',utility:'유틸리티'})[slot]}</h3><div class="fps-cosmetic-grid">${items.map(item=>{const owned=player.fpsOwnedWeapons.includes(item.id),active=player.fpsLoadout[slot]===item.id;return `<article class="fps-cosmetic-card ${active?'equipped':''}"><div class="fps-cosmetic-preview">${slot==='utility'?'💣':slot==='melee'?'⚔️':'🔫'}</div><b>${item.name}</b><span>${active?'장착 중':owned?'보유':'잠김'}</span><button ${(item.id==='exogun'||item.id==='energy_pistol')&&!owned?'class="fps-primary"':''} onclick="${item.id==='exogun'&&!owned?'buyFPSExoGun()':item.id==='energy_pistol'&&!owned?'buyFPSEnergyPistol()':`equipFPSLoadout('${slot}','${item.id}')`}">${item.id==='exogun'&&!owned?'649💎 구매':item.id==='energy_pistol'&&!owned?'1,999💎 구매 · ∞탄':active?'장착 중':'장착'}</button></article>`;}).join('')}</div></div>`).join('');
    area.innerHTML=`<section class="fps-shell"><header class="fps-head"><div><small>FPS ARMORY</small><h2>장비실 · 무기 선택</h2><p>무기마다 스킨을 따로 장착해. 한 무기의 스킨을 바꿔도 다른 무기에는 영향 없어.</p></div><button onclick="openFantasyFPS()">← FPS 로비</button></header>${loadoutCards}<div class="fps-panel"><h3>대전 승리 무기</h3><div class="fps-cosmetic-grid">${gunCards}</div></div><div class="fps-panel"><h3>무기별 스킨</h3><label>스킨을 입힐 무기 <select id="fps-skin-target" onchange="setFPSSkinTargetWeapon(this.value)">${weaponOptions.map(item=>`<option value="${item.id}" ${item.id===targetWeapon?'selected':''}>${item.name}</option>`).join('')}</select></label><p class="fps-note">현재 선택: ${weaponOptions.find(item=>item.id===targetWeapon)?.name||targetWeapon} · ${targetSkin?`장착 스킨 ${FPS_SKINS.find(item=>item.id===targetSkin)?.name||targetSkin}`:'스킨 없음'}</p><div class="fps-cosmetic-grid">${weaponSkinCards}</div><p class="fps-note">보유한 스킨을 선택한 무기에만 적용해. 장비실과 전투 중 해당 무기를 들면 외형이 바뀌어.</p></div><div class="fps-panel"><h3>무기 랩</h3><div class="fps-cosmetic-grid">${cards(FPS_WRAPS,player.fpsWraps,player.fpsEquippedWrap,'wrap')}</div></div><div class="fps-panel"><h3>이모트</h3><div class="fps-cosmetic-grid">${cards(FPS_EMOTES,player.fpsEmotes,player.fpsEquippedEmote,'emote')}</div><button class="fps-primary" onclick="previewFPSEmote()">장착 이모트 미리보기</button></div><div class="fps-panel"><h3>피니셔</h3><div class="fps-cosmetic-grid">${cards(FPS_FINISHERS,player.fpsFinishers,player.fpsEquippedFinisher,'finisher')}</div><p class="fps-note">장착한 피니셔는 매치 승리 화면에 표시됩니다.</p></div></section>`;
    const back=area.querySelector('.fps-head button');bindFpsButton(back,lobby);
    area.querySelectorAll('.fps-panel').forEach(function(panel){
      const heading=panel.querySelector(':scope > h3')?.textContent;
      if(!['무기 스킨','무기 랩','이모트','피니셔'].includes(heading))return;
      panel.querySelectorAll('.fps-cosmetic-card').forEach(function(card){
      const title=card.querySelector('b')?.textContent;
      const kind=heading==='무기 스킨'?'skin':heading==='무기 랩'?'wrap':heading==='이모트'?'emote':'finisher';
      const catalog=kind==='skin'?FPS_SKINS:kind==='wrap'?FPS_WRAPS:kind==='emote'?FPS_EMOTES:FPS_FINISHERS;
      const item=catalog.find(function(entry){return entry.name===title;});
      bindFpsButton(card.querySelector('button'),function(){if(item){if(kind==='skin')equipFpsSkin(item.id);else equipFpsCosmetic(kind,item.id);}});
      });
    });
    const emotePanel=[...area.querySelectorAll('.fps-panel')].find(panel=>panel.querySelector(':scope > h3')?.textContent==='이모트');
    bindFpsButton(emotePanel&&emotePanel.querySelector('button.fps-primary'),previewFPSEmote);
  }
  function previewFPSEmote(){ensureFpsCosmetics();const names={wave:'👋 인사!',gg:'🤝 굿 게임!',dance:'🕺 댄스!'};toast(names[player.fpsEquippedEmote]||'이모트 미리보기');}
  function emoteLabel(id){return ({wave:'👋 인사!',gg:'🤝 굿 게임!',dance:'🕺 댄스!'})[id]||'🙂';}
  function popEmote(id,remote=false){const el=$(remote?'fps-opponent-emote':'fps-emote-pop');if(!el)return;el.textContent=emoteLabel(id);el.classList.remove('show');void el.offsetWidth;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1300);}
  function triggerFPSEmote(){if(!state||state.done||Date.now()-(state.lastEmote||0)<1200)return;state.lastEmote=Date.now();ensureFpsCosmetics();popEmote(player.fpsEquippedEmote);if(state.mode==='online'&&fpsSocket)fpsSocket.emit('fps:emote',{emote:player.fpsEquippedEmote});}
  function save(){if(window.saveGame) saveGame();}
  function lobby(){
    stop();
    const area=$('content-area'); if(!area)return;
    ensureFpsCosmetics();
    area.innerHTML=`<section class="fps-shell"><header class="fps-head"><div><small>FANTASY ARENA · 3D FPS</small><h2>크리스탈 아레나</h2><p>구조물 사이를 이동해 상대보다 많은 라운드 점수를 얻으세요.</p></div><button onclick="renderTown()">← 마을로</button></header>
    <div class="fps-lobby-grid"><article class="fps-panel"><h3>매치 로비</h3><p>AI와 5라운드 대전하거나 사격 훈련장에서 조준과 무기를 연습하세요.</p><label>전장 선택 <select id="fps-map-choice" onchange="selectFPSMap(this.value)"><option value="arena">크리스탈 아레나</option><option value="crossroads">교차로</option><option value="station">스테이션 배틀그라운드</option></select></label><p><b>이동</b> WASD · <b>조준</b> 마우스/←→ · <b>발사</b> 클릭 · <b>점프</b> Space · <b>슬라이딩</b> C/Shift · <b>무기</b> 1–5</p><button class="fps-primary" onclick="startFantasyFPS('ai')">🤖 AI 연습</button> <button class="fps-primary" onclick="startFantasyFPS('training')">🎯 사격 훈련장</button> <button class="fps-primary" onclick="queueFPSOnline()">🌐 자동 매칭</button><button onclick="cancelFPSQueue()">대기 취소</button><p id="fps-queue-status" class="fps-note"></p><h4>온라인 플레이어에게 초대 우편</h4><p class="fps-note">접속 중인 사람에게만 실시간 FPS 대전 신청을 보냅니다.</p><button onclick="requestOnlineFPSPlayers()">온라인 목록 새로고침</button><div id="fps-online-list" class="fps-note">온라인 목록 불러오는 중…</div></article>
    <article class="fps-panel"><h3>장비 · 스킨 상점</h3><p>보조 무기, 근접 무기, 유틸리티, 주무기, 저격총 슬롯을 선택할 수 있습니다.</p><div class="fps-shop-row"><span>기본 무기 세트</span><button onclick="buyFPSLoadout()">10,000G 구매</button></div><div class="fps-shop-row"><span>에너지 권총 · 탄약 무한</span><button onclick="buyFPSEnergyPistol()">1,999💎 구매</button></div><div class="fps-shop-row"><span>화이트 크리스탈 저격총 스킨</span><button class="fps-crystal" onclick="buyCrystalSniper()">4,999💎 구매</button></div><div class="fps-shop-row"><span>스킨 케이스 (게임 다이아)</span><button onclick="openFPSSkinCase()">250💎 열기</button></div><p class="fps-note">스킨 케이스는 게임 안 다이아로 열립니다. 외부 결제는 연결되어 있지 않습니다.</p><div id="fps-owned-skins">${ownsCrystal()?'💎 크리스탈 저격총 보유':'보유 스킨 없음'}</div></article></div>
    <div class="fps-panel fps-map-note"><b>아레나</b> · 중앙 엄폐물과 양쪽 구조물을 배치했습니다. 저격총 조준은 우클릭을 누른 동안 확대됩니다.</div></section>`;
    const mapChoice=area.querySelector('#fps-map-choice');if(mapChoice)mapChoice.value=selectedMapId;const shop=area.querySelector('.fps-lobby-grid .fps-panel:nth-child(2)');
    if(shop)shop.insertAdjacentHTML('beforeend','<p class="fps-note">저격총은 주무기 슬롯의 선택 옵션이며 라운드 사이에 교체할 수 있습니다.</p>');
    if(shop)shop.insertAdjacentHTML('beforeend','<button class="fps-primary" onclick="openFPSArmory()">🧰 장비실 · 스킨/이모트 장착</button>');
    if(shop){
      const actions=[buyFPSLoadout,buyFPSEnergyPistol,buyCrystalSniper,openFPSSkinCase];
      shop.querySelectorAll('.fps-shop-row button').forEach(function(button,index){bindFpsButton(button,actions[index]||function(){});});
      bindFpsButton(shop.querySelector('button[onclick="openFPSArmory()"]'),renderFPSArmory);
      const crystalButton=shop.querySelector('.fps-crystal');
      if(crystalButton&&ownsCrystal())crystalButton.textContent='보유 중 · 장비실에서 착용';
    }
    const ownedLabel=$('fps-owned-skins');
    if(ownedLabel){const active=equippedSkin();ownedLabel.textContent=player.fpsSkins.length?`보유 스킨 ${player.fpsSkins.length}개 · 장착: ${active?active.name:'없음'}`:'보유 스킨 없음';}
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
    player.fpsSkins.push(skin.id);player.fpsWeaponSkins=player.fpsWeaponSkins||{};player.fpsWeaponSkins[fpsSkinTargetWeapon]=skin.id;player.fpsEquippedSkin=skin.id;
    save(); toast(`케이스 결과: ${skin.name} 스킨을 획득해 장비실에 추가했습니다.`); renderFPSArmory();
  }
  function queueFPSOnline(){
    if(!fpsSocket){toast('온라인 대전 서버 연결을 사용할 수 없습니다.');return;}
    const status=$('fps-queue-status');if(status)status.textContent='서버에 연결하는 중…';
    fpsSocket.emit('fps:queue',{nickname:typeof player!=='undefined'&&player&&player.nickname||'플레이어',mapId:selectedMapId});
  }
  function selectFPSMap(id){if(!FPS_MAPS[id])return;selectedMapId=id;MAP=FPS_MAPS[id];SIZE=MAP.length;if(typeof player!=='undefined'&&player){player.fpsMapId=id;save();}}
  function cancelFPSQueue(){if(fpsSocket)fpsSocket.emit('fps:cancel-queue');const status=$('fps-queue-status');if(status)status.textContent='대기열에서 나왔습니다.';}
  function startFantasyFPS(mode='ai',match=null){
    selectedMapId=FPS_MAPS[match?.mapId]?match.mapId:(FPS_MAPS[player?.fpsMapId]?player.fpsMapId:selectedMapId);MAP=FPS_MAPS[selectedMapId];SIZE=MAP.length;
    stop();ensureFpsCosmetics(); const area=$('content-area'); if(!area)return;
    const slot=match?match.slot:0;
    state={mode,roomId:match&&match.roomId,slot,opponentNickname:match&&match.opponentNickname||'연습 AI',x:slot===0?2.5:12.4,y:slot===0?1.5:13.5,a:slot===0?Math.atan2(12,9.9):Math.atan2(-12,-9.9),hp:100,enemy:slot===0?{x:12.4,y:13.5,hp:100}:{x:2.5,y:1.5,hp:100},score:match?(slot===0?match.score:[match.score[1],match.score[0]]):[0,0],round:match&&match.round||1,aim:false,flash:0,done:false,owned:!!(player&&player.fpsLoadoutOwned),jumpZ:0,jumpV:0,onGround:true,slideLeft:0,lastOnlineUpdate:0,enemyFireLeft:.8,enemyStrafe:1,trainingHits:0,trainingShots:0};
    if(mode==='training'){state.x=2.5;state.y=1.5;state.a=0;state.enemy={x:6.5,y:1.5,hp:60,training:true};}
    area.innerHTML=`<section class="fps-shell"><div class="fps-hud"><button onclick="exitFantasyFPS()">나가기</button><b>${mode==='training'?'사격 훈련장':'ROUND'} <span id="fps-round">${state.round}</span>${mode==='training'?' · 표적 명중 <span id="fps-training-hits">0</span>':' / 5'}</b><span>나 <strong id="fps-score-a">${state.score[0]}</strong> : <strong id="fps-score-b">${state.score[1]}</strong> ${mode==='online'?state.opponentNickname:mode==='training'?'이동 표적':'AI'}</span><span>HP <b id="fps-hp">100</b></span><span id="fps-weapon-label">주무기</span></div><div class="fps-stage"><canvas id="fps-canvas" width="900" height="520" tabindex="0"></canvas><div class="fps-crosshair">+</div><div class="fps-hit" id="fps-hit"></div><div class="fps-touch-controls"><button onpointerdown="fpsHold('w',true)" onpointerup="fpsHold('w',false)" onpointercancel="fpsHold('w',false)">앞</button><button onpointerdown="fpsHold('a',true)" onpointerup="fpsHold('a',false)" onpointercancel="fpsHold('a',false)">◀</button><button onpointerdown="fpsHold('s',true)" onpointerup="fpsHold('s',false)" onpointercancel="fpsHold('s',false)">뒤</button><button onpointerdown="fpsHold('d',true)" onpointerup="fpsHold('d',false)" onpointercancel="fpsHold('d',false)">▶</button><button onpointerdown="fpsHold('arrowleft',true)" onpointerup="fpsHold('arrowleft',false)" onpointercancel="fpsHold('arrowleft',false)">↶</button><button onpointerdown="fpsHold('arrowright',true)" onpointerup="fpsHold('arrowright',false)" onpointercancel="fpsHold('arrowright',false)">↷</button><button onpointerdown="fpsJump()">점프</button><button onpointerdown="fpsHold('shift',true)" onpointerup="fpsHold('shift',false)" onpointercancel="fpsHold('shift',false)">슬라이드</button><button onpointerdown="fpsShoot()">발사</button></div></div><p class="fps-controls">WASD 이동 · 마우스/←→ 회전 · 클릭 발사 · Space 점프 · C/Shift 슬라이딩 · 우클릭 조준 · 1–5 무기</p><div id="fps-result"></div></section>`;
    const touchControls=area.querySelector('.fps-touch-controls');if(touchControls)touchControls.insertAdjacentHTML('beforeend','<button onpointerdown="fpsUtility()">유틸</button><button onpointerdown="fpsSpecial()">특수</button>');
    canvas=$('fps-canvas'); ctx=canvas.getContext('2d'); canvas.focus();selectWeapon(4);
    canvas.parentElement.insertAdjacentHTML('beforeend','<div id="fps-emote-pop" class="fps-emote-pop"></div><div id="fps-opponent-emote" class="fps-emote-pop opponent"></div>');
    area.querySelector('.fps-hud').insertAdjacentHTML('beforeend','<button onclick="triggerFPSEmote()">이모트 · B</button>');
    const controlText=area.querySelector('.fps-controls');if(controlText)controlText.textContent+=' · F 빠른 근접 공격(스피어는 던지기) · Q 낫 대시 · 주먹은 F 후 빠르게 Space×2로 이단점프 연계 공격 · B 이모트';
    if(touchControls)touchControls.insertAdjacentHTML('beforeend','<button onpointerdown="fpsMelee()">근접 F</button>');
    canvas.addEventListener('click',()=>canvas.requestPointerLock&&canvas.requestPointerLock());
    document.addEventListener('pointerlockchange',lockChange); document.addEventListener('mousemove',mouseMove);
    canvas.addEventListener('contextmenu',e=>e.preventDefault()); canvas.addEventListener('mousedown',mouseDown); canvas.addEventListener('mouseup',mouseUp);
    window.addEventListener('keydown',keyDown); window.addEventListener('keyup',keyUp);
    last=performance.now(); raf=requestAnimationFrame(frame);
  }
  function lockChange(){}
  function mouseMove(e){if(state&&document.pointerLockElement===canvas)state.a+=e.movementX*.003;}
  function mouseDown(e){if(!state)return;if(e.button===0){state.fireHeld=true;shoot();}if(e.button===2)state.aim=[1,4,5].includes(state.weapon);}
  function mouseUp(e){if(state&&e.button===0)state.fireHeld=false;if(state&&e.button===2)state.aim=false;}
  function keyDown(e){if(!state)return;const k=e.key.toLowerCase();keys[k]=true;if([' ','arrowleft','arrowright'].includes(k))e.preventDefault();if(k===' '&&!e.repeat)jump();if(k==='b'&&!e.repeat)triggerFPSEmote();if((k==='c'||k==='shift')&&!e.repeat)beginSlide();if(k==='g'&&!e.repeat)useUtility();if(k==='f'&&!e.repeat)useMeleeSkill();if(k==='q'&&!e.repeat&&selectedLoadoutWeapon(2)==='scythe')scytheDash();if(k==='arrowleft')state.a-=.12;if(k==='arrowright')state.a+=.12;if('12345'.includes(k))selectWeapon(Number(k));}
  function keyUp(e){keys[e.key.toLowerCase()]=false;}
  function selectedLoadoutWeapon(slot){const map={1:'secondary',2:'melee',3:'utility',4:'primary',5:'sniper'},key=map[slot];return player&&player.fpsLoadout&&player.fpsLoadout[key]||({1:'pistol',2:'fists',3:'medkit',4:'assault',5:'sniper'})[slot];}
  function selectWeapon(n){const labels={1:'보조 · ',2:'근접 · ',3:'유틸 · ',4:'주무기 · ',5:'주무기 · '},id=selectedLoadoutWeapon(n),names={assault:'돌격소총',burst:'점사소총',sniper:'저격소총',pistol:'권총',energy_pistol:'에너지 권총 ∞탄',shotgun:'쇼티',revolver:'리볼버',exogun:'엑소건',scythe:'낫',spear:'스피어',fists:'주먹',grenade:'수류탄',smoke:'연막탄',warpstone:'워프스톤',medkit:'구급상자',horn:'전쟁의 뿔'},reward=player&&player.fpsRewardGuns&&player.fpsRewardGuns.find(g=>g.id===player.fpsEquippedRewardGun);$('fps-weapon-label').textContent=n===4&&reward?`주무기 · ${reward.name}`:`${labels[n]||labels[4]}${names[id]||id}`;state.weapon=n;if(n!==5)state.aim=false;}
  function wall(x,y){const mx=Math.floor(x),my=Math.floor(y);return mx<0||my<0||mx>=SIZE||my>=SIZE||MAP[my][mx]!=='0';}
  function nextOpenCell(x,y,targetX,targetY){
    const sx=Math.floor(x),sy=Math.floor(y),tx=Math.floor(targetX),ty=Math.floor(targetY),queue=[[sx,sy]],seen=new Set([`${sx},${sy}`]),first=new Map();
    for(let i=0;i<queue.length;i++){
      const [cx,cy]=queue[i];if(cx===tx&&cy===ty)return first.get(`${cx},${cy}`)||[cx,cy];
      for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+ox,ny=cy+oy,key=`${nx},${ny}`;if(seen.has(key)||wall(nx+.5,ny+.5))continue;seen.add(key);first.set(key,cx===sx&&cy===sy?[nx,ny]:(first.get(`${cx},${cy}`)||[cx,cy]));queue.push([nx,ny]);}
    }
    return null;
  }
  function clearRay(x,y,a,max=12){for(let d=.12;d<max;d+=.08){if(wall(x+Math.cos(a)*d,y+Math.sin(a)*d))return d;}return max;}
  function shoot(){
    if(!state||state.done)return;
    const slot=state.weapon||4,id=selectedLoadoutWeapon(slot),profile={assault:{delay:150,range:9,spread:state.aim?.045:.14,damage:32},burst:{delay:520,range:10,spread:state.aim?.035:.1,damage:52},sniper:{delay:900,range:14,spread:state.aim?.1:.035,damage:100},pistol:{delay:260,range:8,spread:.17,damage:30},shotgun:{delay:650,range:5,spread:.48,damage:62},revolver:{delay:600,range:9,spread:.12,damage:68},exogun:{delay:300,range:10,spread:.12,damage:48},energy_pistol:{delay:190,range:10,spread:.08,damage:42},scythe:{delay:420,range:2,spread:.8,damage:82},spear:{delay:500,range:2.2,spread:.65,damage:65},fists:{delay:280,range:1.5,spread:.9,damage:28},grenade:{delay:800,range:8,spread:.6,damage:45},smoke:{delay:500,range:0,spread:1,damage:0},warpstone:{delay:600,range:0,spread:1,damage:0},medkit:{delay:600,range:0,spread:1,damage:0},horn:{delay:600,range:0,spread:1,damage:0}}[id]||{delay:220,range:9,spread:.14,damage:35};
    if(slot===3){useUtility();return;}
    if(Date.now()-(state.lastShot||0)<profile.delay)return;state.lastShot=Date.now();const dist=Math.hypot(state.enemy.x-state.x,state.enemy.y-state.y),angle=Math.atan2(state.enemy.y-state.y,state.enemy.x-state.x),delta=Math.atan2(Math.sin(angle-state.a),Math.cos(angle-state.a));
    if(state.mode==='online'){fpsSocket.emit('fps:fire',{weapon:slot,weaponId:id,aim:state.aim});state.flash=5;return;}
    const maxDist=profile.range,accuracy=profile.spread;
    state.trainingShots++;
    const hit=Math.abs(delta)<accuracy&&dist<maxDist&&clearRay(state.x,state.y,angle,dist+.1)>dist;
    if(hit){state.enemy.hp-=profile.damage;$('fps-hit').textContent='HIT';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},180);if(state.mode==='training'){state.trainingHits++;$('fps-training-hits').textContent=state.trainingHits;}}
    else{$('fps-hit').textContent='';}
    state.flash=5;if(state.enemy.hp<=0){if(state.mode==='training'){state.enemy={x:4.5+Math.random()*2.4,y:1.5,hp:60,training:true,moveDir:Math.random()<.5?-1:1};$('fps-hit').textContent='표적 명중!';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},500);}else finishRound(true);}
  }
  function quickMelee(combo=false){
    if(!state||state.done)return;const id=selectedLoadoutWeapon(2),profiles={scythe:{delay:420,range:2.5,arc:.72,damage:82},spear:{delay:500,range:2.8,arc:.42,damage:65},fists:{delay:280,range:1.8,arc:.62,damage:32}};
    const profile=profiles[id]||profiles.fists;
    if(id==='fists'&&!combo)state.fistComboUntil=Date.now()+900;
    if(!combo&&Date.now()-(state.lastMeleeAt||0)<profile.delay)return;state.lastMeleeAt=Date.now();state.meleeSwingUntil=Date.now()+180;state.flash=5;
    if(state.mode==='online'){fpsSocket.emit('fps:fire',{weapon:2,weaponId:id==='fists'&&combo?'fist_combo':id,aim:false});return;}
    const dx=state.enemy.x-state.x,dy=state.enemy.y-state.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),delta=Math.atan2(Math.sin(angle-state.a),Math.cos(angle-state.a));
    const hit=dist<profile.range&&Math.abs(delta)<profile.arc&&clearRay(state.x,state.y,angle,dist+.1)>dist;
    if(hit){state.enemy.hp-=combo?Math.round(profile.damage*1.2):profile.damage;$('fps-hit').textContent=combo?'이단점프 타격!':'근접 명중!';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},250);if(state.mode==='training'){state.trainingHits++;$('fps-training-hits').textContent=state.trainingHits;}}
    else{$('fps-hit').textContent='빗나감';setTimeout(()=>{if($('fps-hit'))$('fps-hit').textContent='';},180);}
    if(state.enemy.hp<=0){if(state.mode==='training'){state.enemy={x:4.5+Math.random()*2.4,y:1.5,hp:60,training:true,moveDir:Math.random()<.5?-1:1};}else finishRound(true);}
  }
  function useMeleeSkill(){if(!state||state.done)return;const id=selectedLoadoutWeapon(2);if(id==='scythe')scytheDash();else if(id==='spear')throwSpear();else quickMelee();}
  function fpsMelee(){useMeleeSkill();}
  function useUtility(){
    if(!state||state.done||Date.now()<(state.utilityReadyAt||0))return;state.utilityReadyAt=Date.now()+850;const id=selectedLoadoutWeapon(3);
    if(state.mode==='online'){fpsSocket.emit('fps:utility',{kind:id,x:state.x,y:state.y,angle:state.a});return;}
    if(id==='medkit'){state.hp=Math.min(100,state.hp+65);$('fps-hp').textContent=Math.ceil(state.hp);toast('구급상자 사용 · HP +65');}
    else if(id==='horn'){state.speedBoostUntil=Date.now()+10000;toast('전쟁의 뿔 · 10초 동안 이동 속도 증가');}
    else if(id==='warpstone'){const nx=state.x+Math.cos(state.a)*2.2,ny=state.y+Math.sin(state.a)*2.2;if(!wall(nx,ny)){state.x=nx;state.y=ny;toast('워프스톤으로 전방 이동');}else toast('앞쪽이 막혀 워프할 수 없습니다.');}
    else if(id==='grenade'){const d=Math.hypot(state.enemy.x-state.x,state.enemy.y-state.y),a=Math.atan2(state.enemy.y-state.y,state.enemy.x-state.x);if(d<5&&clearRay(state.x,state.y,a,d+.1)>d){state.enemy.hp-=45;toast('수류탄 명중!');if(state.enemy.hp<=0)finishRound(true);}else toast('수류탄이 빗나갔습니다.');}
    else if(id==='smoke'){state.smokeUntil=Date.now()+4500;toast('연막탄 투척 · 시야를 가립니다.');}
  }
  function throwSpear(){if(!state||state.done)return;if(state.mode==='online'){fpsSocket.emit('fps:fire',{weapon:2,weaponId:'spear_throw',aim:false});state.flash=5;return;}const d=Math.hypot(state.enemy.x-state.x,state.enemy.y-state.y),a=Math.atan2(state.enemy.y-state.y,state.enemy.x-state.x),delta=Math.atan2(Math.sin(a-state.a),Math.cos(a-state.a));if(d<8&&Math.abs(delta)<.18&&clearRay(state.x,state.y,a,d+.1)>d){state.enemy.hp-=48;toast('스피어 투척 명중!');if(state.enemy.hp<=0)finishRound(true);}else toast('스피어가 빗나갔습니다.');}
  function useSpecial(){if(!state||state.weapon!==2)return;const kind=selectedLoadoutWeapon(2);if(kind==='scythe')scytheDash();else if(kind==='spear')throwSpear();else jump();}
  function scytheDash(){if(!state||state.done||Date.now()<(state.dashUntil||0))return;state.dashUntil=Date.now()+1600;if(state.mode==='online'){fpsSocket.emit('fps:ability',{kind:'dash'});return;}const nx=state.x+Math.cos(state.a)*1.45,ny=state.y+Math.sin(state.a)*1.45;if(!wall(nx,ny)){state.x=nx;state.y=ny;state.slideLeft=.2;toast('낫 대시!');}}
  function finishRound(won){if(!state||state.done)return;state.done=true;state.score[won?0:1]++;$('fps-score-a').textContent=state.score[0];$('fps-score-b').textContent=state.score[1];if(state.score[0]+state.score[1]>=5){const matchWon=state.score[0]>state.score[1];$('fps-result').innerHTML=`<div class="fps-result-card"><h2>${matchWon?'승리! 🏆':'패배'}</h2><p>5라운드 최종 점수 ${state.score[0]} : ${state.score[1]}</p><button class="fps-primary" onclick="startFantasyFPS('ai')">다시 매치</button> <button onclick="exitFantasyFPS()">로비</button></div>`;return;}$('fps-result').innerHTML=`<div class="fps-round-card">${won?'승리 +1점':'패배 · 상대 +1점'}<button onclick="nextFPSRound()">다음 라운드</button></div>`;}
  function onlineRound(data){if(!state||state.mode!=='online')return;state.done=true;state.score=state.slot===0?data.scores:[data.scores[1],data.scores[0]];$('fps-score-a').textContent=state.score[0];$('fps-score-b').textContent=state.score[1];if(data.finished){$('fps-result').innerHTML=`<div class="fps-result-card"><h2>${data.winner===state.slot?'승리! 🏆':'패배'}</h2><p>5라운드 최종 점수 ${state.score[0]} : ${state.score[1]}</p><button onclick="exitFantasyFPS()">로비로</button></div>`;}else{$('fps-result').innerHTML=`<div class="fps-round-card">${data.winner===state.slot?'라운드 승리 +1점':'라운드 패배 · 상대 +1점'}<button onclick="fpsReady()">다음 라운드 준비</button></div>`;}}
  function fpsReady(){if(fpsSocket&&state&&state.mode==='online')fpsSocket.emit('fps:ready');const e=$('fps-result');if(e)e.innerHTML='<div class="fps-round-card">상대의 준비를 기다리는 중…</div>';}
  function onlineRoundEnded(){ }
  function nextFPSRound(){if(!state)return;state.x=2.5;state.y=1.5;state.a=Math.atan2(12,9.9);state.hp=100;state.enemy={x:12.4,y:13.5,hp:100};state.enemyFireLeft=.8;state.round=state.score[0]+state.score[1]+1;state.done=false;$('fps-round').textContent=state.round;$('fps-hp').textContent='100';$('fps-result').innerHTML='';}
  function addIntermissionWeapons(){const result=$('fps-result');if(!result)return;result.insertAdjacentHTML('afterbegin','<div class="fps-intermission-weapons"><b>다음 라운드 무기 선택</b><button onclick="selectFPSBetweenRound(1)">보조</button><button onclick="selectFPSBetweenRound(2)">근접</button><button onclick="selectFPSBetweenRound(3)">유틸리티</button><button onclick="selectFPSBetweenRound(4)">주무기 · 돌격</button><button onclick="selectFPSBetweenRound(5)">주무기 · 저격총</button></div>');}
  const baseFinishRound=finishRound;
  finishRound=function(won){baseFinishRound(won);if(state&&state.score[0]+state.score[1]<5)addIntermissionWeapons();else if(won)showEquippedFinisher();};
  const baseOnlineRound=onlineRound;
  onlineRound=function(data){baseOnlineRound(data);if(state&&state.score[0]+state.score[1]<5)addIntermissionWeapons();else if(state&&data.winner===state.slot)showEquippedFinisher();};
  const baseSelectWeapon=selectWeapon;
  selectWeapon=function(n){baseSelectWeapon(n);};
  function selectFPSBetweenRound(n){selectWeapon(n);}
  function showEquippedFinisher(){ensureFpsCosmetics();const names={clean_finish:'깔끔한 승리',crystal_finish:'크리스탈 버스트',shadow_finish:'그림자 마무리'};const result=$('fps-result');if(result)result.insertAdjacentHTML('beforeend',`<p class="fps-finisher finisher-${player.fpsEquippedFinisher}">✨ 피니셔 발동 · ${names[player.fpsEquippedFinisher]||names.clean_finish}</p>`);}
  function jump(){if(!state||state.done)return;const doubleJump=!state.onGround&&selectedLoadoutWeapon(2)==='fists'&&Date.now()<(state.fistComboUntil||0);if(!state.onGround&&(!doubleJump||state.jumpCount>=2))return;state.jumpCount=(state.jumpCount||0)+1;state.jumpV=state.onGround?5.6:4.8;state.onGround=false;if(doubleJump)quickMelee(true);}
  function beginSlide(){if(!state||state.done||state.slideLeft>0)return;state.slideLeft=.72;state.slideDir=keys.w?1:keys.s?-1:0;if(!state.slideDir)state.slideDir=0;}
  function enemyTick(dt){
    if(state.done)return;
    const e=state.enemy,dx=state.x-e.x,dy=state.y-e.y,d=Math.max(.001,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx),visible=clearRay(e.x,e.y,angle,d+.1)>d;
    e.facing=angle;
    // Close distance, then strafe so the opponent stays visibly active during the fight.
    let vx=0,vy=0;
    if(d>4){const next=nextOpenCell(e.x,e.y,state.x,state.y);if(next){const gx=next[0]+.5-e.x,gy=next[1]+.5-e.y,gd=Math.max(.001,Math.hypot(gx,gy));vx=gx/gd;vy=gy/gd;}else{vx=dx/d;vy=dy/d;}}else if(d<2.2){vx=-dx/d;vy=-dy/d;}
    if(d<7){e.strafeTimer=(e.strafeTimer||0)-dt;if(e.strafeTimer<=0){e.strafeTimer=.8+Math.random()*1.4;e.strafeDir=Math.random()<.5?-1:1;}vx+=(-dy/d)*e.strafeDir*.65;vy+=(dx/d)*e.strafeDir*.65;}
    const mag=Math.max(1,Math.hypot(vx,vy)),speed=(d>4?1.5:1.05)*dt,nx=e.x+vx/mag*speed,ny=e.y+vy/mag*speed;
    if(!wall(nx,e.y))e.x=nx;else e.strafeDir*=-1;
    if(!wall(e.x,ny))e.y=ny;else e.strafeDir*=-1;
    if(visible&&d<10){state.enemyFireLeft-=dt;if(state.enemyFireLeft<=0){state.enemyFireLeft=.8+Math.random()*.35;e.flash=.12;state.hp=Math.max(0,state.hp-10);$('fps-hp').textContent=Math.ceil(state.hp);if(state.hp<=0)finishRound(false);}}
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
      if(keys.arrowleft)state.a-=dt*2.2;if(keys.arrowright)state.a+=dt*2.2;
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
    draw();if(Date.now()<(state.smokeUntil||0)||Date.now()<(state.enemySmokeUntil||0)){ctx.fillStyle='rgba(190,200,210,.48)';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#0f172a';ctx.font='bold 16px sans-serif';ctx.fillText('연막 효과',canvas.width/2-35,40);}raf=requestAnimationFrame(frame);
  }
  function draw(){
    const c=ctx,w=canvas.width,h=canvas.height,viewFov=state.aim?((state.weapon||4)===5?FOV*.42:FOV*.78):FOV,horizon=h*.5+(state.slideLeft>0?48:0)-state.jumpZ*24;
    const sky=c.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#536d82');sky.addColorStop(.72,'#aab8bf');sky.addColorStop(1,'#d4cbb4');c.fillStyle=sky;c.fillRect(0,0,w,horizon);
    const floor=c.createLinearGradient(0,horizon,0,h);floor.addColorStop(0,'#5b5750');floor.addColorStop(1,'#171a1d');c.fillStyle=floor;c.fillRect(0,horizon,w,h-horizon);
    c.strokeStyle='rgba(210,205,190,.13)';c.lineWidth=1;for(let row=1;row<8;row++){const y=horizon+(h-horizon)*(row/8)**1.7;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}for(let col=-7;col<=7;col++){c.beginPath();c.moveTo(w/2+col*8,horizon);c.lineTo(w/2+col*105,h);c.stroke();}
    for(let x=0;x<w;x+=2){const a=state.a+(x/w-.5)*viewFov,d=clearRay(state.x,state.y,a),corr=d*Math.cos(a-state.a),wh=Math.min(h*1.8,h/Math.max(.12,corr)),top=horizon-wh/2,mx=Math.max(0,Math.min(SIZE-1,Math.floor(state.x+Math.cos(a)*d))),my=Math.max(0,Math.min(SIZE-1,Math.floor(state.y+Math.sin(a)*d))),cell=MAP[my][mx],shade=Math.max(28,190-d*12),base=cell==='2'?[shade,Math.floor(shade*.74),Math.floor(shade*.46)]:cell==='3'?[Math.floor(shade*.38),Math.floor(shade*.55),shade]:[Math.floor(shade*.62),Math.floor(shade*.69),Math.floor(shade*.72)];c.fillStyle=`rgb(${base[0]},${base[1]},${base[2]})`;c.fillRect(x,top,3,wh);c.fillStyle=`rgba(12,17,22,${Math.min(.34,.08+d*.018)})`;for(let seam=1;seam<4;seam++){const yy=top+wh*seam/4;c.fillRect(x,yy,3,1);}if((x%12)===0){c.fillStyle='rgba(10,15,20,.16)';c.fillRect(x,top,1,wh);}}
    const e=state.enemy,dist=Math.hypot(e.x-state.x,e.y-state.y),ang=Math.atan2(e.y-state.y,e.x-state.x),delta=Math.atan2(Math.sin(ang-state.a),Math.cos(ang-state.a));if(Math.abs(delta)<viewFov*.65&&clearRay(state.x,state.y,ang,dist+.1)>dist){const sx=w/2+delta/viewFov*w,eh=Math.min(h*.7,h/dist*.62)*(state.aim?.72:1),ey=horizon-eh/2;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sx, horizon+eh*.48, eh*.26, eh*.055,0,0,Math.PI*2);c.fill();c.fillStyle=e.training?'#16835f':'#202a31';c.fillRect(sx-eh*.19,ey+eh*.28,eh*.38,eh*.52);c.fillStyle=e.training?'#86efac':'#a9775d';c.beginPath();c.arc(sx,ey+eh*.18,eh*.13,0,Math.PI*2);c.fill();c.fillStyle=e.training?'#064e3b':'#19232a';c.fillRect(sx-eh*.22,ey+eh*.34,eh*.08,eh*.38);c.fillRect(sx+eh*.14,ey+eh*.34,eh*.08,eh*.38);c.fillStyle=e.training?'#34d399':'#d7e0e4';c.fillRect(sx-eh*.11,ey+eh*.17,eh*.22,eh*.035);c.fillStyle=e.training?'#4ade80':'#384653';c.fillRect(sx+eh*.08,ey+eh*.43,eh*.28,eh*.055);if(e.flash>0){c.fillStyle='#fb923c';c.beginPath();c.arc(sx+eh*.37,ey+eh*.45,eh*.075,0,Math.PI*2);c.fill();}}
    const crystalAim=state.aim&&state.weapon===5&&equippedSkin(selectedLoadoutWeapon(state.weapon||4))?.id==='crystal_sniper';if(crystalAim){c.save();c.translate(w*.5,h*.84);c.fillStyle='#ffffff';c.strokeStyle='#c9f1ff';c.lineWidth=2;for(let i=0;i<7;i++){const x=(i-3)*28;c.beginPath();c.moveTo(x-9,24);c.lineTo(x,24-(i%2?34:52));c.lineTo(x+9,24);c.closePath();c.fill();c.stroke();}c.restore();}if(state.aim&&state.weapon===5){c.fillStyle='rgba(4,12,24,.45)';c.fillRect(0,0,w,h);c.strokeStyle='#b6f0ff';c.lineWidth=2;c.beginPath();c.arc(w/2,h/2,95,0,Math.PI*2);c.moveTo(w/2-105,h/2);c.lineTo(w/2-35,h/2);c.moveTo(w/2+35,h/2);c.lineTo(w/2+105,h/2);c.moveTo(w/2,h/2-105);c.lineTo(w/2,h/2-35);c.moveTo(w/2,h/2+35);c.lineTo(w/2,h/2+105);c.stroke();}
    if(state.aim&&state.weapon!==5){const cx=w*.5,cy=h*.5;c.strokeStyle='rgba(245,250,255,.92)';c.lineWidth=3;c.beginPath();c.moveTo(cx-16,cy+13);c.lineTo(cx-16,cy-5);c.lineTo(cx+16,cy-5);c.lineTo(cx+16,cy+13);c.moveTo(cx,cy+14);c.lineTo(cx,cy+2);c.stroke();}
    const isSniper=state.weapon===5,skin=equippedSkin(selectedLoadoutWeapon(state.weapon||4)),crystal=skin&&skin.id==='crystal_sniper',wrap=FPS_WRAPS.find(x=>x.id===(player&&player.fpsEquippedWrap)),aimDown=state.aim&&!isSniper;c.save();const meleeSwing=Date.now()<(state.meleeSwingUntil||0),gx=aimDown?w*.5-172:w*.64,gy=aimDown?h*.965:h*.99;c.translate(gx+(meleeSwing?-34:0),gy-(state.slideLeft>0?68:0)+state.jumpZ*32);c.rotate(state.slideLeft>0?-.12:meleeSwing?-.38:aimDown?-.04:0);
    c.fillStyle=crystal?'#f7fbff':'#111820';c.beginPath();c.moveTo(-105,0);c.lineTo(-85,-49);c.lineTo(-34,-64);c.lineTo(78,-60);c.lineTo(115,-42);c.lineTo(112,-12);c.lineTo(66,0);c.closePath();c.fill();
    c.fillStyle=skin?skin.primary:'#384653';c.fillRect(-34,-65,isSniper?174:120,12);c.fillStyle=skin?skin.light:'#71808a';c.fillRect(isSniper?116:82,-68,isSniper?65:38,8);c.fillStyle=crystal?'#eafaff':'#0b1117';c.fillRect(isSniper?176:116,-69,isSniper?12:8,10);c.fillStyle=skin?skin.accent:'#758796';c.fillRect(-28,-86,isSniper?56:34,24);c.fillStyle=crystal?'#ffffff':'#101820';c.fillRect(-19,-94,isSniper?38:20,11);
    if(crystal){c.fillStyle='#ffffff';c.strokeStyle='#9de8ff';c.lineWidth=2;for(const shard of [[-50,-58,23],[-8,-61,34],[35,-62,26],[77,-62,20],[111,-53,28],[22,-86,19]]){const [x,y,hgt]=shard;c.beginPath();c.moveTo(x-9,y+8);c.lineTo(x,y-hgt);c.lineTo(x+7,y+9);c.closePath();c.fill();c.stroke();}c.strokeStyle='rgba(255,255,255,.92)';c.lineWidth=2;c.beginPath();c.moveTo(-33,-72);c.lineTo(104,-72);c.moveTo(-65,-35);c.lineTo(-24,-54);c.stroke();}
    if(isSniper){c.fillStyle=skin?skin.accent:'#4b5963';c.fillRect(3,-102,51,10);c.fillStyle=crystal?'#f4fdff':'#0d2630';c.beginPath();c.ellipse(28,-97,11,10,0,0,Math.PI*2);c.fill();c.fillStyle=skin?skin.light:'rgba(130,150,165,.7)';c.beginPath();c.arc(28,-97,6,0,Math.PI*2);c.fill();}c.fillStyle=wrap?wrap.color:'rgba(255,255,255,.2)';c.fillRect(-71,-47,9,25);c.fillStyle=crystal?'#e9faff':'#1e293b';c.fillRect(-49,-16,25,27);c.restore();if(state.flash){c.fillStyle='rgba(255,255,220,.7)';c.beginPath();c.arc(w*.67,h*.78,18+Math.random()*14,0,Math.PI*2);c.fill();state.flash--;}
  }
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;state=null;keys={};document.removeEventListener('pointerlockchange',lockChange);document.removeEventListener('mousemove',mouseMove);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);}
  function exit(){if(state&&state.mode==='online'&&fpsSocket)fpsSocket.emit('fps:leave');stop();lobby();}
  function hold(k,v){keys[k]=v;if(v&&(k==='shift'||k==='c'))beginSlide();}
  function shootGlobal(){shoot();}
  window.openFantasyFPS=lobby;window.startFantasyFPS=startFantasyFPS;window.exitFantasyFPS=exit;window.buyFPSLoadout=buyFPSLoadout;window.buyFPSExoGun=buyFPSExoGun;window.buyFPSEnergyPistol=buyFPSEnergyPistol;window.selectFPSMap=selectFPSMap;window.buyCrystalSniper=buyCrystalSniper;window.openFPSSkinCase=openFPSSkinCase;window.equipFPSLoadout=equipFPSLoadout;window.equipFpsRewardGun=equipFpsRewardGun;window.openFPSArmory=renderFPSArmory;window.equipFpsSkin=equipFpsSkin;window.setFPSSkinTargetWeapon=setFPSSkinTargetWeapon;window.equipFpsCosmetic=equipFpsCosmetic;window.previewFPSEmote=previewFPSEmote;window.triggerFPSEmote=triggerFPSEmote;window.fpsHold=hold;window.fpsShoot=shootGlobal;window.fpsMelee=fpsMelee;window.fpsJump=jump;window.fpsUtility=useUtility;window.fpsSpecial=useSpecial;window.queueFPSOnline=queueFPSOnline;window.cancelFPSQueue=cancelFPSQueue;window.fpsReady=fpsReady;window.nextFPSRound=nextFPSRound;window.selectFPSBetweenRound=selectFPSBetweenRound;window.requestOnlineFPSPlayers=requestOnlineFPSPlayers;window.sendFPSChallenge=sendFPSChallenge;window.acceptLiveFPSInvite=acceptLiveFPSInvite;window.declineLiveFPSInvite=declineLiveFPSInvite;window.getLiveFPSInvites=()=>liveFPSInvites.slice();window.authenticateFPSAdmin=password=>{if(fpsSocket)fpsSocket.emit('admin:authenticate',{password});};window.requestAdminAnnouncementHistory=()=>{if(fpsSocket)fpsSocket.emit('admin:history-request');};window.publishFPSAdminAnnouncement=(data)=>new Promise(resolve=>{if(fpsSocket)fpsSocket.emit('admin:publish',data,resolve);else resolve({ok:false,message:'서버에 연결되지 않았어.'});});window.runFPSAdminCommand=command=>new Promise(resolve=>{if(fpsSocket)fpsSocket.emit('admin:command',{command},resolve);else resolve({ok:false,message:'서버에 연결되지 않았어.'});});window.logoutFPSAdmin=()=>{if(fpsSocket)fpsSocket.emit('admin:logout');};window.mafiaRefreshRooms=()=>fpsSocket&&fpsSocket.emit('mafia:list');window.mafiaResume=()=>fpsSocket&&fpsSocket.emit('mafia:resume');window.mafiaEmit=(event,data={})=>fpsSocket&&fpsSocket.emit(`mafia:${event}`,data);
  const oldTown=window.renderTown;
  if(oldTown)window.renderTown=function(){const r=oldTown.apply(this,arguments);const grid=document.querySelector('.town-event-duo');if(grid&&!document.getElementById('fps-town-entry')){const card=document.createElement('div');card.className='town-event-card';card.style.cssText='background:linear-gradient(135deg,#0c4a6e,#111827);border-color:#38bdf8';card.innerHTML='<div><div class="town-hub-header" style="color:#bae6fd">🎯 크리스탈 아레나 · 3D FPS</div><div class="town-hub-desc">엄폐물 전투, 5라운드 매치, 주무기와 저격총 스킨을 만나보세요.</div></div><button id="fps-town-entry" class="primary wide" onclick="openFantasyFPS()" style="background:linear-gradient(135deg,#0369a1,#164e63);border-color:#67e8f9">🎮 FPS 아레나 입장</button>';grid.appendChild(card);}return r;};
  const css=document.createElement('style');css.textContent=`.fps-shell{max-width:980px;margin:10px auto;color:#e2e8f0}.fps-head,.fps-hud{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.fps-head{padding:16px;background:linear-gradient(135deg,#0c4a6e,#172554);border:1px solid #38bdf8;border-radius:12px}.fps-head h2{margin:4px 0;color:#bae6fd}.fps-head p,.fps-note{margin:4px 0;color:#9fb4ca}.fps-lobby-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.fps-panel{padding:16px;background:#111827;border:1px solid #334155;border-radius:12px}.fps-panel h3{margin-top:0;color:#7dd3fc}.fps-primary,.fps-shop-row button,.fps-round-card button{padding:9px 14px;background:#0369a1;color:white;border:1px solid #38bdf8;border-radius:8px;cursor:pointer}.fps-crystal{background:#0e7490!important;border-color:#a5f3fc!important}.fps-shop-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-top:1px solid #334155}.fps-map-note{margin-top:12px}.fps-hud{padding:8px;background:#0f172a;border-radius:8px}.fps-stage{position:relative;margin-top:8px;background:#020617;border:2px solid #38bdf8;border-radius:10px;overflow:hidden}.fps-stage canvas{display:block;width:100%;height:auto;max-height:68vh;object-fit:contain;cursor:crosshair}.fps-crosshair{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:bold 26px monospace;color:#e0f2fe;text-shadow:0 0 5px #000;pointer-events:none}.fps-hit{position:absolute;top:16%;left:50%;transform:translateX(-50%);color:#fef08a;font-weight:900}.fps-controls{font-size:12px;color:#bfdbfe}.fps-result-card,.fps-round-card{margin-top:10px;padding:14px;background:#172554;border:1px solid #60a5fa;border-radius:10px}.fps-touch-controls{display:none}.fps-touch-controls button{background:#0f172acc;color:white;border:1px solid #7dd3fc;border-radius:8px;padding:10px}@media(max-width:700px){.fps-lobby-grid{grid-template-columns:1fr}.fps-touch-controls{display:flex;position:absolute;bottom:8px;left:8px;gap:4px;opacity:.8}.fps-touch-controls button{font-size:11px;padding:8px}.fps-hud{font-size:12px}}`;
  css.textContent += `.fps-intermission-weapons{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:10px;padding:10px;background:#0b1220;border:1px solid #334155;border-radius:8px}.fps-intermission-weapons b{width:100%;color:#bae6fd}.fps-intermission-weapons button{padding:7px 10px;background:#1e293b;border:1px solid #64748b;border-radius:6px;color:#e2e8f0;cursor:pointer}.fps-intermission-weapons button:hover{background:#075985;border-color:#7dd3fc}.fps-cosmetic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}.fps-cosmetic-card{display:grid;justify-items:center;gap:7px;padding:12px;background:#0b1220;border:1px solid #334155;border-radius:10px}.fps-cosmetic-card.equipped{border-color:#4ade80;box-shadow:0 0 12px #22c55e33}.fps-cosmetic-card span{font-size:12px;color:#a5b4c7}.fps-cosmetic-card button{padding:7px 12px;background:#075985;border:1px solid #38bdf8;border-radius:6px;color:#effaff;cursor:pointer}.fps-cosmetic-card button:disabled{opacity:.5;cursor:not-allowed}.fps-cosmetic-preview{display:grid;place-items:center;width:76px;height:52px;border-radius:8px;background:linear-gradient(145deg,var(--skin-light),var(--skin-color) 55%,#101820);font-size:28px;box-shadow:inset 0 0 15px #0008}.fps-emote-pop{position:absolute;z-index:4;left:50%;top:17%;transform:translate(-50%,8px) scale(.85);padding:8px 14px;border-radius:20px;background:#0b1220dd;border:1px solid #7dd3fc;color:white;font-weight:800;opacity:0;pointer-events:none}.fps-emote-pop.opponent{top:25%;border-color:#fbbf24}.fps-emote-pop.show{animation:fpsEmotePop 1.3s ease both}@keyframes fpsEmotePop{0%{opacity:0;transform:translate(-50%,12px) scale(.8)}15%,75%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-10px) scale(1)}}.fps-finisher{padding:9px 12px;background:linear-gradient(90deg,#0e7490,#4c1d95);border-radius:8px;color:#e0f2fe;font-weight:800}`;
  css.textContent += `.fps-finisher{animation:fpsFinishReveal .8s cubic-bezier(.2,.8,.2,1) both}.finisher-crystal_finish{background:linear-gradient(90deg,#0369a1,#67e8f9,#4c1d95);box-shadow:0 0 18px #67e8f966}.finisher-shadow_finish{background:linear-gradient(90deg,#111827,#581c87,#0f172a)}@keyframes fpsFinishReveal{from{opacity:0;transform:scale(.86) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}`;
  css.textContent += `.fps-shell button{pointer-events:auto;cursor:pointer;touch-action:manipulation}.fps-shell .fps-panel,.fps-shell .fps-head{position:relative;z-index:1}.fps-shell .fps-panel button{z-index:3}`;
  document.head.appendChild(css);
})();
