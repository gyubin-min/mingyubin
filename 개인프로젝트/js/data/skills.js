/* ===========================================================
   스킬 데이터베이스
   각 스킬은 고유한 모션(motion)과 이펙트 색상을 가짐.
   motion 종류 → js/engine/effects.js 의 애니메이션과 1:1 대응
     lunge   : 돌진 깨물기 (몸통이 상대에게 박치기)
     slash   : 발톱 할퀴기 (사선 베기 이펙트)
     tail    : 꼬리치기 (호를 그리는 스윕)
     stomp   : 짓밟기/쿵 (지면 충격파 + 흙먼지)
     roar    : 포효 (동심원 음파 링, 버프/디버프)
     charge  : 들이받기 (수평 대시 + 충돌 스파크)
     bite    : 제자리 무는 공격 (턱 스냅)
     projectile: 원거리 투사체 (날아가는 발사체)
     spray   : 분사/브레스 (부채꼴 입자)
     guard   : 방어 태세 (실드)
     buff    : 자기 강화 (상승 파티클)
     heal    : 회복 (초록 반짝임)
   type: physical / ranged / roar / buff / guard / heal
   =========================================================== */
DG.SKILLS = {
  /* ---- 근접 물리 ---- */
  bite:        { name:'깨물기',     power:42, acc:0.96, type:'physical', motion:'bite',   color:'#ffe27a', desc:'강한 턱으로 물어뜯는다.' },
  power_bite:  { name:'파워바이트', power:70, acc:0.88, type:'physical', motion:'lunge',  color:'#ff9b3d', desc:'전신을 던지며 깊게 깨문다.' },
  death_grip:  { name:'데스그립',   power:95, acc:0.80, type:'physical', motion:'charge', color:'#ff5a3d', desc:'먹잇감을 놓치지 않는 치명적인 일격.' },
  claw_swipe:  { name:'발톱할퀴기', power:46, acc:0.97, type:'physical', motion:'slash',  color:'#9fe8ff', desc:'날카로운 앞발톱으로 베어낸다.' },
  sickle_kick: { name:'갈고리발톱', power:74, acc:0.90, type:'physical', motion:'lunge',  color:'#c5ff6b', desc:'도약해 낫 모양 뒷발톱으로 내리찍는다.', crit:0.2 },
  scythe_arms: { name:'대낫팔',     power:88, acc:0.85, type:'physical', motion:'slash',  color:'#b06bff', desc:'거대한 낫 같은 앞발로 휩쓴다.' },
  tail_swipe:  { name:'꼬리치기',   power:44, acc:0.95, type:'physical', motion:'tail',   color:'#a0d8b0', desc:'육중한 꼬리로 후려친다.' },
  tail_club:   { name:'꼬리곤봉',   power:80, acc:0.88, type:'physical', motion:'tail',   color:'#caa86b', desc:'뼈 곤봉 꼬리로 내려친다.', def_down:0.3 },
  thagomizer:  { name:'가시꼬리',   power:78, acc:0.86, type:'physical', motion:'tail',   color:'#ff7a9b', desc:'꼬리 끝 가시로 꿰뚫는다.', crit:0.15 },
  stomp:       { name:'짓밟기',     power:60, acc:0.92, type:'physical', motion:'stomp',  color:'#caa86b', desc:'거대한 발로 짓밟는다.' },
  earthquake:  { name:'대지진',     power:90, acc:0.85, type:'physical', motion:'quake',  color:'#e8b94a', desc:'온몸의 무게로 땅을 뒤흔든다.' },
  head_butt:   { name:'박치기',     power:55, acc:0.94, type:'physical', motion:'charge', color:'#ffd36b', desc:'단단한 머리로 들이받는다.' },
  dome_smash:  { name:'돔크래시',   power:84, acc:0.84, type:'physical', motion:'charge', color:'#ff9b3d', desc:'두꺼운 돔 머리로 박살낸다.', recoil:0.15 },
  horn_charge: { name:'뿔돌진',     power:82, acc:0.88, type:'physical', motion:'charge', color:'#ff6b6b', desc:'뿔을 앞세워 돌진한다.', crit:0.12 },
  gore:        { name:'들이받기',   power:64, acc:0.91, type:'physical', motion:'charge', color:'#ffb36b', desc:'뿔로 꿰뚫으며 밀어붙인다.' },
  trample:     { name:'밟아뭉개기', power:72, acc:0.9,  type:'physical', motion:'stomp',  color:'#b9a06b', desc:'거구로 적을 밟아 뭉갠다.' },

  /* ---- 수생 ---- */
  fin_slash:   { name:'지느러미베기',power:50, acc:0.95, type:'physical', motion:'slash', color:'#6be8d6', desc:'날카로운 지느러미로 가른다.' },
  whirlpool:   { name:'소용돌이',   power:68, acc:0.9,  type:'ranged',   motion:'projectile', color:'#5bd0e8', desc:'물살을 휘감아 던진다.' },
  crush_jaw:   { name:'압살턱',     power:92, acc:0.83, type:'physical', motion:'bite',   color:'#3da6ff', desc:'엄청난 악력으로 물어 부순다.', crit:0.15 },
  tide_surge:  { name:'해일',       power:86, acc:0.86, type:'ranged',   motion:'spray',  color:'#4aa0ff', desc:'거대한 물결을 일으킨다.' },

  /* ---- 익룡 ---- */
  dive_peck:   { name:'급강하쪼기', power:58, acc:0.93, type:'physical', motion:'lunge',  color:'#8fd0ff', desc:'하늘에서 내리꽂으며 부리로 쫀다.', crit:0.18 },
  wing_buffet: { name:'날개치기',   power:48, acc:0.95, type:'physical', motion:'tail',   color:'#cfe8ff', desc:'거대한 날개로 후려친다.' },
  sky_screech: { name:'창공의비명', power:0,  acc:1.0,  type:'roar',     motion:'roar',   color:'#a0c8ff', desc:'날카로운 비명으로 적의 방어를 깎는다.', def_down:0.35 },
  beak_jab:    { name:'부리찌르기', power:54, acc:0.96, type:'physical', motion:'bite',   color:'#bfe0ff', desc:'긴 부리로 빠르게 찌른다.' },

  /* ---- 원거리/브레스 ---- */
  spit:        { name:'독침뱉기',   power:52, acc:0.94, type:'ranged',   motion:'projectile', color:'#9eff6b', desc:'독성 점액을 뱉어낸다.', spd_down:0.25 },
  sand_blast:  { name:'모래폭풍',   power:46, acc:0.95, type:'ranged',   motion:'spray',  color:'#e8d08a', desc:'모래를 흩뿌려 시야를 가린다.', acc_down:0.2 },
  pebble_toss: { name:'돌멩이던지기',power:38, acc:0.97, type:'ranged',   motion:'projectile', color:'#caa86b', desc:'위석을 튕겨 던진다.' },

  /* ---- 포효/버프/방어/회복 ---- */
  intimidate:  { name:'위협포효',   power:0,  acc:1.0, type:'roar', motion:'roar', color:'#ff8a5b', desc:'우렁찬 포효로 적의 공격력을 낮춘다.', atk_down:0.3 },
  terror_roar: { name:'공포의포효', power:0,  acc:1.0, type:'roar', motion:'roar', color:'#ff5a3d', desc:'대형 포식자의 포효. 적 공격·방어 동시 약화.', atk_down:0.25, def_down:0.25 },
  battle_cry:  { name:'전투함성',   power:0,  acc:1.0, type:'buff', motion:'buff', color:'#ffcf6b', desc:'스스로 사기를 끌어올려 공격력 상승.', self_atk:0.4 },
  swift_focus: { name:'민첩집중',   power:0,  acc:1.0, type:'buff', motion:'buff', color:'#7affc8', desc:'정신을 집중해 속도를 끌어올린다.', self_spd:0.4 },
  harden:      { name:'경갑',       power:0,  acc:1.0, type:'guard',motion:'guard',color:'#9bc0ff', desc:'골판을 세워 방어력을 크게 올린다.', self_def:0.5 },
  shell_guard: { name:'갑주방어',   power:0,  acc:1.0, type:'guard',motion:'guard',color:'#caa86b', desc:'두꺼운 갑옷으로 다음 피해를 경감.', self_def:0.45, guard:0.4 },
  regrow:      { name:'재생',       power:0,  acc:1.0, type:'heal', motion:'heal', color:'#7affa0', desc:'생명력을 회복한다.', heal:0.35 },
  graze:       { name:'되새김',     power:0,  acc:1.0, type:'heal', motion:'heal', color:'#9eff6b', desc:'식물을 되새겨 체력을 약간 회복.', heal:0.22 }
};
