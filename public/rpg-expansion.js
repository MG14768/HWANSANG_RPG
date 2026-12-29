(function(){
  'use strict';
  const BAG_LIMIT=30;
  const skins=[
    {id:'ember',name:'화염 문양',color:'#fb6334',glow:'rgba(251,99,52,.55)'},
    {id:'frost',name:'서리 결정',color:'#67d9ff',glow:'rgba(103,217,255,.55)'},
    {id:'void',name:'심연의 파동',color:'#bd7bff',glow:'rgba(189,123,255,.55)'},
    {id:'jade',name:'비취 무늬',color:'#55e2a0',glow:'rgba(85,226,160,.55)'}
  ];
  const bagSkins=[
    {id:'leather',name:'모험가 가죽',border:'#b9814f'},
    {id:'crystal',name:'수정 배낭',border:'#6dd5ed'},
    {id:'abyss',name:'심연의 가방',border:'#a77cff'}
  ];
  const guns=[
    {id:'rpg_rocket',name:'다연장 로켓발사기',atk:185,price:42000,reqLevel:38,desc:'폭발 탄두를 연속 발사하는 중화기.'},
    {id:'rpg_pistol',name:'황혼 권총',atk:58,price:3200,reqLevel:8,desc:'가볍고 빠르게 다루는 한손 총기.'},
    {id:'rpg_assault',name:'수호자 돌격소총',atk:112,price:14500,reqLevel:22,desc:'안정적인 연사력을 지닌 범용 총기.'},
    {id:'rpg_shotgun',name:'균열 산탄총',atk:145,price:22000,reqLevel:30,desc:'근거리에서 큰 피해를 주는 총기.'}
  ];
  function toastMsg(s){if(typeof toast==='function')toast(s);}
  function bindBag(){
    if(typeof player==='undefined'||!player)return;
    if(!Array.isArray(player.equipmentBag))player.equipmentBag=[];
    if(player.equipmentBag.__rpgBagBound)return;
    const bag=player.equipmentBag;
    const push=bag.push.bind(bag);
    Object.defineProperty(bag,'__rpgBagBound',{value:true,configurable:true});
    bag.push=function(...items){
      const room=Math.max(0,BAG_LIMIT-this.length);
      if(!room){toastMsg('가방이 가득 찼습니다. 장비실에서 정리해 주세요. (30/30)');return this.length;}
      const accepted=items.slice(0,room), result=push(...accepted);
      if(accepted.length<items.length)toastMsg('가방은 최대 30칸까지 보관할 수 있어요.');
      return result;
    };
  }
  window.bindRpgBagExpansion=bindBag;
  const prevSave=window.saveGame;
  if(typeof prevSave==='function')window.saveGame=async function(){bindBag();return prevSave.apply(this,arguments);};
  const prevTown=window.enterTown;
  if(typeof prevTown==='function')window.enterTown=function(){const result=prevTown.apply(this,arguments);bindBag();return result;};
  const prevRender=window.renderEquipment;
  if(typeof prevRender==='function')window.renderEquipment=function(){
    bindBag();const out=prevRender.apply(this,arguments);mountExpansionUI();return out;
  };

  function mountExpansionUI(){
    const area=document.getElementById('content-area');if(!area||typeof player==='undefined'||!player)return;
    const old=document.getElementById('rpg-expansion-panel');if(old)old.remove();
    const bag=player.equipmentBag||[];
    const active=player.rpgWeaponSkin||'';
    const activeBag=player.rpgBagSkin||'leather';
    const panel=document.createElement('section');panel.id='rpg-expansion-panel';panel.className='rpg-expansion-panel';
    panel.style.borderColor=bagSkins.find(s=>s.id===activeBag)?.border||'#7c5a2b';
    panel.innerHTML=`<h3>🎒 가방 · ${bag.length}/${BAG_LIMIT}칸</h3>
      <p>무기 스킨과 총기 장비는 FPS 모드와 별도로 사용할 수 있어요.</p>
      <div class="rpg-skin-row"><b>가방 스킨</b>${bagSkins.map(s=>`<button class="rpg-bag-skin ${activeBag===s.id?'selected':''}" style="--skin:${s.border}" onclick="equipRpgBagSkin('${s.id}')">${s.name}${activeBag===s.id?' · 적용':''}</button>`).join('')}</div>
      <div class="rpg-skin-row"><b>무기 스킨</b>${skins.map(s=>`<button class="rpg-skin-button ${active===s.id?'selected':''}" style="--skin:${s.color};--glow:${s.glow}" onclick="equipRpgWeaponSkin('${s.id}')">${s.name}${active===s.id?' · 장착':''}</button>`).join('')}<button onclick="equipRpgWeaponSkin('')">기본 외형</button></div>
      <div class="rpg-gun-row"><b>총기 제작</b>${guns.map(g=>`<button onclick="buyRpgGun('${g.id}')">🔫 ${g.name} · 공격 ${g.atk} · ${g.price.toLocaleString()}G</button>`).join('')}</div>
      <small>총기는 장비실 가방에 들어갑니다. 레벨 제한과 가방 칸을 확인하세요.</small>`;
    const anchor=area.querySelector('.equip-grid')||area.firstElementChild;
    if(anchor)anchor.insertAdjacentElement('beforebegin',panel);else area.appendChild(panel);
    area.querySelectorAll('.equip-grid .equip-card, .equip-grid button').forEach(el=>{
      if(active){el.style.filter=`drop-shadow(0 0 7px ${skins.find(s=>s.id===active)?.glow||'transparent'})`;el.dataset.rpgSkin=active;}
    });
  }
  const style=document.createElement('style');
  style.textContent='.rpg-expansion-panel{margin:14px 0;padding:14px;border:1px solid #7c5a2b;border-radius:10px;background:linear-gradient(145deg,rgba(34,27,20,.97),rgba(20,26,34,.97));color:#f3e6c8}.rpg-expansion-panel h3{margin:0 0 5px;color:#f5c76b}.rpg-expansion-panel p,.rpg-expansion-panel small{color:#c8bda7}.rpg-skin-row,.rpg-gun-row{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:10px 0}.rpg-expansion-panel button{border:1px solid #596273;border-radius:7px;padding:7px 10px;background:#202936;color:#f7f3ea;cursor:pointer}.rpg-expansion-panel .rpg-skin-button{border-color:var(--skin);box-shadow:inset 0 0 12px var(--glow)}.rpg-expansion-panel .rpg-bag-skin{border-color:var(--skin)}.rpg-expansion-panel .selected{outline:2px solid var(--skin)}';
  document.head.appendChild(style);
  window.equipRpgWeaponSkin=function(id){
    if(typeof player==='undefined'||!player)return;
    if(id&&!skins.some(s=>s.id===id))return;
    player.rpgWeaponSkin=id;saveGame();mountExpansionUI();toastMsg(id?`${skins.find(s=>s.id===id).name} 스킨을 장착했습니다.`:'기본 무기 외형으로 변경했습니다.');
  };
  window.equipRpgBagSkin=function(id){
    if(typeof player==='undefined'||!player||!bagSkins.some(s=>s.id===id))return;
    player.rpgBagSkin=id;saveGame();mountExpansionUI();toastMsg(`${bagSkins.find(s=>s.id===id).name}을 적용했습니다.`);
  };
  window.buyRpgGun=function(id){
    if(typeof player==='undefined'||!player)return;const gun=guns.find(g=>g.id===id);if(!gun)return;
    bindBag();if(player.level<gun.reqLevel){toastMsg(`레벨 ${gun.reqLevel}부터 사용할 수 있습니다.`);return;}
    if(player.gold<gun.price){toastMsg('골드가 부족합니다.');return;}
    if((player.equipmentBag||[]).some(x=>x.weaponId===gun.id)){toastMsg('이미 보유한 총기입니다.');return;}
    if(player.equipmentBag.length>=BAG_LIMIT){toastMsg('가방이 가득 찼습니다.');return;}
    player.gold-=gun.price;player.equipmentBag.push({...gun,type:'weapon',weaponId:gun.id,uid:`eq_${gun.id}_${Date.now()}`,tier:'희귀'});saveGame();
    toastMsg(`${gun.name}을(를) 가방에 넣었습니다.`);if(typeof renderEquipment==='function')renderEquipment();
  };

  function installMutant(){
    if(typeof MONSTERS==='undefined'||typeof AREAS==='undefined'||typeof scaleMonster!=='function')return false;
    MONSTERS.mutated_zombie={name:'변이 좀비',emoji:'🧟‍♂️☄️',tier:20000,atier:20000,dropName:'변이광석',dropVal:250000,boss:true,dodge:.08};
    const cave=AREAS.find(a=>a.id==='cave');
    if(cave&&!cave.monsters.includes('mutated_zombie'))cave.monsters.push('mutated_zombie');
    if(!window.__mutantBattleHook&&typeof window.startBattle==='function'){
      const start=window.startBattle;
      window.startBattle=function(monsterId){
        let chosen=monsterId;
        if(monsterId!=='mutated_zombie'&&typeof currentAreaId!=='undefined'&&currentAreaId==='cave'&&Math.random()<0.01)chosen='mutated_zombie';
        return start.call(this,chosen);
      };
      window.__mutantBattleHook=true;
    }
    return true;
  }
  let attempts=0;const timer=setInterval(()=>{bindBag();if(installMutant()||++attempts>50)clearInterval(timer);},250);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountExpansionUI);else mountExpansionUI();
})();
