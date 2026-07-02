/* ===========================================================
   공룡 데이터베이스
   - category : carnivore(육식) / herbivore(초식) / pterosaur(익룡) / aquatic(수생)
   - habitat  : land(육지) / sky(하늘) / sea(바다)  → 전투 배경 결정
   - body     : 스프라이트 골격 틀(bodyPlan). 종별 실루엣을 명확히 구분
   - col      : 픽셀 팔레트 {a:주색, b:보조색, c:포인트, belly:배}
   - base     : 1레벨 기준 능력치 {hp,atk,def,spd}
   - grow     : 레벨당 성장치
   - catch    : 포획 난이도(낮을수록 어려움, 3~70)
   - rarity   : 1(흔함)~5(전설)
   - minStage : 야생 등장 최소 스테이지
   - skills   : 보유 스킬 id (2~4개)
   카테고리 상성(4각): carnivore→herbivore→pterosaur→aquatic→carnivore (1.5배)
   확장: 이 배열에 항목만 추가하면 게임 전체에 자동 반영됨.
   =========================================================== */
DG.DINOS = [
  /* ===================== 육식 (수각류·랩터·스피노 등) ===================== */
  { id:'tyrannosaurus', name:'티라노사우루스', sci:'Tyrannosaurus rex', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#7a5a32',b:'#5a3f20',c:'#c98a3a',belly:'#caa86b'}, size:1.25,
    base:{hp:46,atk:30,def:18,spd:14}, grow:{hp:9,atk:5.2,def:3,spd:1.8}, catch:8, rarity:5, minStage:24,
    skills:['power_bite','terror_roar','stomp','death_grip'] },

  { id:'giganotosaurus', name:'기가노토사우루스', sci:'Giganotosaurus carolinii', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#6b4a3a',b:'#4a3024',c:'#d05a3a',belly:'#b9956b'}, size:1.22,
    base:{hp:44,atk:31,def:16,spd:16}, grow:{hp:8.5,atk:5.4,def:2.6,spd:2.1}, catch:9, rarity:5, minStage:30,
    skills:['power_bite','death_grip','intimidate'] },

  { id:'allosaurus', name:'알로사우루스', sci:'Allosaurus fragilis', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#8a6a3a',b:'#5f4322',c:'#e0a24a',belly:'#d8c08a'}, size:1.05,
    base:{hp:38,atk:26,def:15,spd:18}, grow:{hp:7,atk:4.4,def:2.4,spd:2.4}, catch:18, rarity:4, minStage:12,
    skills:['power_bite','claw_swipe','intimidate'] },

  { id:'carnotaurus', name:'카르노타우루스', sci:'Carnotaurus sastrei', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#a04a3a',b:'#6e2e24',c:'#ffb347',belly:'#caa86b'}, size:1.0,
    base:{hp:34,atk:25,def:13,spd:24}, grow:{hp:6.4,atk:4.3,def:2,spd:3.1}, catch:20, rarity:4, minStage:16,
    skills:['horn_charge','power_bite','battle_cry'] },

  { id:'spinosaurus', name:'스피노사우루스', sci:'Spinosaurus aegyptiacus', category:'carnivore', habitat:'sea', body:'spinosaur',
    col:{a:'#3a6a7a',b:'#244a5a',c:'#ff6b9b',belly:'#c8d8c0'}, size:1.2,
    base:{hp:42,atk:28,def:16,spd:17}, grow:{hp:8,atk:4.8,def:2.6,spd:2.2}, catch:10, rarity:5, minStage:28,
    skills:['crush_jaw','tide_surge','tail_swipe','power_bite'] },

  { id:'baryonyx', name:'바리오닉스', sci:'Baryonyx walkeri', category:'carnivore', habitat:'sea', body:'spinosaur',
    col:{a:'#4a7a6a',b:'#2e5246',c:'#9eff6b',belly:'#cfe0c0'}, size:0.95,
    base:{hp:33,atk:23,def:13,spd:20}, grow:{hp:6.2,atk:4,def:2.1,spd:2.6}, catch:24, rarity:3, minStage:9,
    skills:['claw_swipe','crush_jaw','whirlpool'] },

  { id:'velociraptor', name:'벨로키랍토르', sci:'Velociraptor mongoliensis', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#8a7a3a',b:'#5e5222',c:'#e85b4b',belly:'#d8cf9a'}, size:0.7,
    base:{hp:24,atk:18,def:9,spd:30}, grow:{hp:4.6,atk:3.4,def:1.4,spd:3.6}, catch:34, rarity:3, minStage:4,
    skills:['sickle_kick','claw_swipe','swift_focus'] },

  { id:'deinonychus', name:'데이노니쿠스', sci:'Deinonychus antirrhopus', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#7a4a3a',b:'#523024',c:'#ffcf6b',belly:'#caa86b'}, size:0.78,
    base:{hp:28,atk:21,def:10,spd:28}, grow:{hp:5.2,atk:3.8,def:1.6,spd:3.3}, catch:30, rarity:3, minStage:8,
    skills:['sickle_kick','death_grip','swift_focus'] },

  { id:'utahraptor', name:'유타랍토르', sci:'Utahraptor ostrommaysi', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#6a3a3a',b:'#451f1f',c:'#ff8a5b',belly:'#b9956b'}, size:0.92,
    base:{hp:32,atk:24,def:12,spd:26}, grow:{hp:6,atk:4.2,def:2,spd:3}, catch:22, rarity:4, minStage:18,
    skills:['sickle_kick','death_grip','intimidate'] },

  { id:'dilophosaurus', name:'딜로포사우루스', sci:'Dilophosaurus wetherilli', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#5a7a3a',b:'#3a5222',c:'#ff5a8a',belly:'#cfe0a0'}, size:0.82,
    base:{hp:26,atk:19,def:10,spd:25}, grow:{hp:5,atk:3.5,def:1.6,spd:2.9}, catch:30, rarity:3, minStage:6,
    skills:['spit','claw_swipe','sand_blast'] },

  { id:'compsognathus', name:'콤프소그나투스', sci:'Compsognathus longipes', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#9a8a4a',b:'#6e6230',c:'#ffd36b',belly:'#e0d8a0'}, size:0.5,
    base:{hp:16,atk:12,def:6,spd:34}, grow:{hp:3,atk:2.4,def:1,spd:3.8}, catch:55, rarity:1, minStage:1,
    skills:['bite','swift_focus'] },

  { id:'therizinosaurus', name:'테리지노사우루스', sci:'Therizinosaurus cheloniformis', category:'herbivore', habitat:'land', body:'therizinosaur',
    col:{a:'#5a6a4a',b:'#3a4630',c:'#e8c24a',belly:'#cfe0b0'}, size:1.1,
    base:{hp:40,atk:27,def:20,spd:12}, grow:{hp:8,atk:4.6,def:3.4,spd:1.5}, catch:16, rarity:4, minStage:20,
    skills:['scythe_arms','tail_swipe','harden','battle_cry'] },

  /* ===================== 초식 (용각·각룡·검룡·곡룡·하드로 등) ===================== */
  { id:'brachiosaurus', name:'브라키오사우루스', sci:'Brachiosaurus altithorax', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#6a5a4a',b:'#473b30',c:'#caa86b',belly:'#d8c8a8'}, size:1.35,
    base:{hp:60,atk:18,def:24,spd:8}, grow:{hp:11,atk:3,def:4,spd:1}, catch:12, rarity:4, minStage:22,
    skills:['stomp','tail_swipe','earthquake','graze'] },

  { id:'brontosaurus', name:'브론토사우루스', sci:'Brontosaurus excelsus', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#5a6a5a',b:'#3a463a',c:'#9ec88a',belly:'#cfe0c0'}, size:1.3,
    base:{hp:58,atk:17,def:22,spd:9}, grow:{hp:10.5,atk:2.8,def:3.7,spd:1.1}, catch:14, rarity:4, minStage:19,
    skills:['tail_swipe','stomp','earthquake','graze'] },

  { id:'diplodocus', name:'디플로도쿠스', sci:'Diplodocus carnegii', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#6a5a6a',b:'#463a46',c:'#c8a8d8',belly:'#d8cfe0'}, size:1.32,
    base:{hp:54,atk:19,def:18,spd:12}, grow:{hp:10,atk:3.2,def:3,spd:1.6}, catch:16, rarity:3, minStage:14,
    skills:['tail_swipe','earthquake','stomp','graze'] },

  { id:'apatosaurus', name:'아파토사우루스', sci:'Apatosaurus louisae', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#5a4a3a',b:'#3a3024',c:'#caa86b',belly:'#d8c8a8'}, size:1.28,
    base:{hp:56,atk:18,def:21,spd:9}, grow:{hp:10.5,atk:2.9,def:3.6,spd:1.2}, catch:15, rarity:3, minStage:13,
    skills:['stomp','tail_swipe','harden'] },

  { id:'triceratops', name:'트리케라톱스', sci:'Triceratops horridus', category:'herbivore', habitat:'land', body:'ceratopsian',
    col:{a:'#6a4a3a',b:'#452f24',c:'#7ab0d8',belly:'#cfb88a'}, size:1.05,
    base:{hp:48,atk:24,def:26,spd:11}, grow:{hp:9,atk:4,def:4.2,spd:1.5}, catch:18, rarity:4, minStage:15,
    skills:['horn_charge','stomp','harden','intimidate'] },

  { id:'styracosaurus', name:'스티라코사우루스', sci:'Styracosaurus albertensis', category:'herbivore', habitat:'land', body:'ceratopsian',
    col:{a:'#7a5a4a',b:'#523c30',c:'#ff9b6b',belly:'#d8b890'}, size:0.95,
    base:{hp:42,atk:22,def:23,spd:13}, grow:{hp:8,atk:3.7,def:3.8,spd:1.8}, catch:22, rarity:3, minStage:10,
    skills:['gore','stomp','harden'] },

  { id:'pachyrhinosaurus', name:'파키리노사우루스', sci:'Pachyrhinosaurus canadensis', category:'herbivore', habitat:'land', body:'ceratopsian',
    col:{a:'#5a4a5a',b:'#3a303a',c:'#d8a8c8',belly:'#cfb8c8'}, size:1.0,
    base:{hp:46,atk:23,def:25,spd:10}, grow:{hp:8.6,atk:3.8,def:4,spd:1.4}, catch:20, rarity:3, minStage:17,
    skills:['head_butt','stomp','harden'] },

  { id:'stegosaurus', name:'스테고사우루스', sci:'Stegosaurus stenops', category:'herbivore', habitat:'land', body:'stegosaur',
    col:{a:'#4a6a4a',b:'#2f462f',c:'#e85b6b',belly:'#caa86b'}, size:1.08,
    base:{hp:50,atk:21,def:27,spd:9}, grow:{hp:9.2,atk:3.4,def:4.4,spd:1.2}, catch:18, rarity:4, minStage:16,
    skills:['thagomizer','stomp','harden'] },

  { id:'kentrosaurus', name:'켄트로사우루스', sci:'Kentrosaurus aethiopicus', category:'herbivore', habitat:'land', body:'stegosaur',
    col:{a:'#6a6a3a',b:'#464622',c:'#ff7a9b',belly:'#cfcf8a'}, size:0.9,
    base:{hp:40,atk:20,def:24,spd:12}, grow:{hp:7.6,atk:3.3,def:3.9,spd:1.7}, catch:24, rarity:3, minStage:11,
    skills:['thagomizer','stomp','harden'] },

  { id:'ankylosaurus', name:'안킬로사우루스', sci:'Ankylosaurus magniventris', category:'herbivore', habitat:'land', body:'ankylosaur',
    col:{a:'#5a5236',b:'#3a3422',c:'#caa86b',belly:'#b9a878'}, size:1.0,
    base:{hp:54,atk:22,def:32,spd:7}, grow:{hp:10,atk:3.6,def:5,spd:0.9}, catch:14, rarity:4, minStage:21,
    skills:['tail_club','shell_guard','earthquake'] },

  { id:'euoplocephalus', name:'에우오플로케팔루스', sci:'Euoplocephalus tutus', category:'herbivore', habitat:'land', body:'ankylosaur',
    col:{a:'#4a5236',b:'#2f3422',c:'#9ec86b',belly:'#aab978'}, size:0.92,
    base:{hp:48,atk:20,def:30,spd:8}, grow:{hp:9.2,atk:3.3,def:4.7,spd:1}, catch:20, rarity:3, minStage:13,
    skills:['tail_club','shell_guard','stomp'] },

  { id:'parasaurolophus', name:'파라사우롤로푸스', sci:'Parasaurolophus walkeri', category:'herbivore', habitat:'land', body:'hadrosaur',
    col:{a:'#4a6a7a',b:'#2f4652',c:'#ff9b3d',belly:'#cfe0e8'}, size:1.0,
    base:{hp:44,atk:18,def:18,spd:18}, grow:{hp:8.4,atk:3,def:3,spd:2.6}, catch:24, rarity:3, minStage:7,
    skills:['intimidate','head_butt','tail_swipe','graze'] },

  { id:'edmontosaurus', name:'에드몬토사우루스', sci:'Edmontosaurus regalis', category:'herbivore', habitat:'land', body:'hadrosaur',
    col:{a:'#6a5a4a',b:'#463b30',c:'#9ec88a',belly:'#cfe0c0'}, size:1.02,
    base:{hp:46,atk:17,def:19,spd:16}, grow:{hp:8.8,atk:2.9,def:3.2,spd:2.3}, catch:26, rarity:2, minStage:5,
    skills:['head_butt','tail_swipe','graze'] },

  { id:'iguanodon', name:'이구아노돈', sci:'Iguanodon bernissartensis', category:'herbivore', habitat:'land', body:'hadrosaur',
    col:{a:'#5a6a4a',b:'#3a4630',c:'#e8c24a',belly:'#cfe0b0'}, size:0.96,
    base:{hp:42,atk:19,def:18,spd:16}, grow:{hp:8,atk:3.2,def:3,spd:2.3}, catch:28, rarity:2, minStage:4,
    skills:['head_butt','claw_swipe','graze'] },

  { id:'pachycephalosaurus', name:'파키케팔로사우루스', sci:'Pachycephalosaurus wyomingensis', category:'herbivore', habitat:'land', body:'pachycephalosaur',
    col:{a:'#7a5a3a',b:'#523c24',c:'#ffb36b',belly:'#d8b890'}, size:0.85,
    base:{hp:38,atk:22,def:18,spd:20}, grow:{hp:7.2,atk:3.8,def:3,spd:2.6}, catch:28, rarity:3, minStage:9,
    skills:['dome_smash','stomp','battle_cry'] },

  { id:'gallimimus', name:'갈리미무스', sci:'Gallimimus bullatus', category:'herbivore', habitat:'land', body:'ornithomimid',
    col:{a:'#8a7a5a',b:'#5e523a',c:'#ffd36b',belly:'#e0d8b0'}, size:0.88,
    base:{hp:30,atk:15,def:11,spd:34}, grow:{hp:5.8,atk:2.6,def:1.8,spd:4}, catch:34, rarity:2, minStage:3,
    skills:['claw_swipe','swift_focus','pebble_toss'] },

  { id:'struthiomimus', name:'스트루티오미무스', sci:'Struthiomimus altus', category:'herbivore', habitat:'land', body:'ornithomimid',
    col:{a:'#7a6a5a',b:'#524639',c:'#cfe0a0',belly:'#d8cfb0'}, size:0.82,
    base:{hp:28,atk:14,def:10,spd:33}, grow:{hp:5.4,atk:2.4,def:1.6,spd:3.9}, catch:38, rarity:1, minStage:2,
    skills:['claw_swipe','swift_focus'] },

  /* ===================== 익룡 (하늘) ===================== */
  { id:'pteranodon', name:'프테라노돈', sci:'Pteranodon longiceps', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#5a6a8a',b:'#3a465e',c:'#ffcf6b',belly:'#cfd8e8'}, size:1.0,
    base:{hp:32,atk:22,def:12,spd:30}, grow:{hp:6,atk:3.9,def:2,spd:3.4}, catch:22, rarity:3, minStage:8,
    skills:['dive_peck','wing_buffet','sky_screech'] },

  { id:'quetzalcoatlus', name:'케찰코아틀루스', sci:'Quetzalcoatlus northropi', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#6a5a7a',b:'#46394e',c:'#ff8a5b',belly:'#d8cfe0'}, size:1.3,
    base:{hp:40,atk:25,def:14,spd:27}, grow:{hp:7.4,atk:4.4,def:2.4,spd:3}, catch:12, rarity:5, minStage:26,
    skills:['dive_peck','beak_jab','sky_screech','wing_buffet'] },

  { id:'pterodactylus', name:'프테로닥틸루스', sci:'Pterodactylus antiquus', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#7a7a5a',b:'#52523a',c:'#9eff6b',belly:'#cfe0b0'}, size:0.7,
    base:{hp:24,atk:17,def:9,spd:33}, grow:{hp:4.4,atk:3.1,def:1.4,spd:3.8}, catch:40, rarity:2, minStage:3,
    skills:['beak_jab','wing_buffet','swift_focus'] },

  { id:'rhamphorhynchus', name:'람포링쿠스', sci:'Rhamphorhynchus muensteri', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#8a6a4a',b:'#5e4630',c:'#ffd36b',belly:'#e0c8a0'}, size:0.62,
    base:{hp:20,atk:15,def:8,spd:36}, grow:{hp:3.8,atk:2.8,def:1.2,spd:4}, catch:46, rarity:1, minStage:1,
    skills:['beak_jab','dive_peck'] },

  { id:'dimorphodon', name:'디모르포돈', sci:'Dimorphodon macronyx', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#6a4a4a',b:'#452f2f',c:'#ff9b3d',belly:'#d8b8a8'}, size:0.68,
    base:{hp:23,atk:16,def:9,spd:32}, grow:{hp:4.3,atk:3,def:1.4,spd:3.7}, catch:42, rarity:2, minStage:5,
    skills:['dive_peck','beak_jab','wing_buffet'] },

  { id:'tropeognathus', name:'트로페오그나투스', sci:'Tropeognathus mesembrinus', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#5a7a7a',b:'#3a5252',c:'#ff6b9b',belly:'#cfe0e0'}, size:0.95,
    base:{hp:30,atk:21,def:11,spd:29}, grow:{hp:5.6,atk:3.7,def:1.9,spd:3.3}, catch:26, rarity:3, minStage:12,
    skills:['dive_peck','beak_jab','sky_screech'] },

  /* ===================== 수생 (바다) ===================== */
  { id:'mosasaurus', name:'모사사우루스', sci:'Mosasaurus hoffmannii', category:'aquatic', habitat:'sea', body:'mosasaur',
    col:{a:'#2f5a6a',b:'#1d3a46',c:'#6be8d6',belly:'#cfe0d8'}, size:1.3,
    base:{hp:50,atk:30,def:16,spd:20}, grow:{hp:9.6,atk:5,def:2.6,spd:2.6}, catch:8, rarity:5, minStage:27,
    skills:['crush_jaw','tide_surge','tail_swipe','fin_slash'] },

  { id:'tylosaurus', name:'틸로사우루스', sci:'Tylosaurus proriger', category:'aquatic', habitat:'sea', body:'mosasaur',
    col:{a:'#2f4a6a',b:'#1d2f46',c:'#5bd0e8',belly:'#cfd8e0'}, size:1.18,
    base:{hp:46,atk:28,def:15,spd:21}, grow:{hp:8.8,atk:4.7,def:2.5,spd:2.7}, catch:12, rarity:4, minStage:23,
    skills:['crush_jaw','fin_slash','whirlpool'] },

  { id:'plesiosaurus', name:'플레시오사우루스', sci:'Plesiosaurus dolichodeirus', category:'aquatic', habitat:'sea', body:'plesiosaur',
    col:{a:'#2f6a5a',b:'#1d463a',c:'#6be8a0',belly:'#cfe0d0'}, size:1.0,
    base:{hp:40,atk:20,def:18,spd:22}, grow:{hp:7.6,atk:3.4,def:3,spd:2.8}, catch:24, rarity:3, minStage:10,
    skills:['fin_slash','beak_jab','whirlpool'] },

  { id:'elasmosaurus', name:'엘라스모사우루스', sci:'Elasmosaurus platyurus', category:'aquatic', habitat:'sea', body:'plesiosaur',
    col:{a:'#2f5a7a',b:'#1d3a52',c:'#8fd0ff',belly:'#cfd8e8'}, size:1.15,
    base:{hp:44,atk:21,def:19,spd:20}, grow:{hp:8.4,atk:3.6,def:3.2,spd:2.5}, catch:18, rarity:4, minStage:20,
    skills:['beak_jab','fin_slash','tide_surge'] },

  { id:'ichthyosaurus', name:'익티오사우루스', sci:'Ichthyosaurus communis', category:'aquatic', habitat:'sea', body:'ichthyosaur',
    col:{a:'#3a6a7a',b:'#244652',c:'#7affc8',belly:'#cfe0e0'}, size:0.9,
    base:{hp:34,atk:19,def:13,spd:30}, grow:{hp:6.4,atk:3.3,def:2,spd:3.6}, catch:30, rarity:2, minStage:6,
    skills:['fin_slash','beak_jab','swift_focus'] },

  { id:'kronosaurus', name:'크로노사우루스', sci:'Kronosaurus queenslandicus', category:'aquatic', habitat:'sea', body:'plesiosaur',
    col:{a:'#3a4a6a',b:'#242f46',c:'#5b9be8',belly:'#cfd0e0'}, size:1.2,
    base:{hp:48,atk:27,def:18,spd:18}, grow:{hp:9.2,atk:4.6,def:3,spd:2.3}, catch:13, rarity:4, minStage:24,
    skills:['crush_jaw','fin_slash','tide_surge'] },

  { id:'archelon', name:'아르켈론', sci:'Archelon ischyros', category:'aquatic', habitat:'sea', body:'ichthyosaur',
    col:{a:'#4a5a3a',b:'#2f3a24',c:'#caa86b',belly:'#cfd8b0'}, size:1.0,
    base:{hp:52,atk:16,def:26,spd:14}, grow:{hp:10,atk:2.8,def:4.2,spd:1.8}, catch:22, rarity:3, minStage:15,
    skills:['shell_guard','fin_slash','tide_surge'] },

  /* ===================== 트라이아스기 (초반 등장) ===================== */
  { id:'coelophysis', name:'코일로피시스', sci:'Coelophysis bauri', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#8a6a4a',b:'#5e4630',c:'#ff8a5b',belly:'#e0cfa8'}, size:0.6,
    base:{hp:18,atk:13,def:7,spd:32}, grow:{hp:3.4,atk:2.5,def:1.1,spd:3.7}, catch:50, rarity:1, minStage:1,
    skills:['bite','claw_swipe','swift_focus'] },

  { id:'eoraptor', name:'에오랍토르', sci:'Eoraptor lunensis', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#7a5a4a',b:'#523c30',c:'#ffcf6b',belly:'#d8c0a0'}, size:0.52,
    base:{hp:16,atk:12,def:6,spd:30}, grow:{hp:3,atk:2.3,def:1,spd:3.4}, catch:55, rarity:1, minStage:1,
    skills:['bite','swift_focus'] },

  { id:'herrerasaurus', name:'헤레라사우루스', sci:'Herrerasaurus ischigualastensis', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#6a4a3a',b:'#452f24',c:'#d05a3a',belly:'#b9956b'}, size:0.85,
    base:{hp:30,atk:21,def:11,spd:22}, grow:{hp:5.6,atk:3.7,def:1.8,spd:2.5}, catch:30, rarity:3, minStage:4,
    skills:['power_bite','claw_swipe','intimidate'] },

  { id:'plateosaurus', name:'플라테오사우루스', sci:'Plateosaurus trossingensis', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#5a5a3a',b:'#3a3a24',c:'#cfe08a',belly:'#d8d0a0'}, size:0.95,
    base:{hp:40,atk:16,def:17,spd:13}, grow:{hp:7.6,atk:2.7,def:2.8,spd:1.7}, catch:30, rarity:2, minStage:2,
    skills:['tail_swipe','stomp','graze'] },

  { id:'eudimorphodon', name:'에우디모르포돈', sci:'Eudimorphodon ranzii', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#6a5a4a',b:'#46392f',c:'#ffd36b',belly:'#d8c8a8'}, size:0.6,
    base:{hp:18,atk:14,def:7,spd:33}, grow:{hp:3.4,atk:2.6,def:1.1,spd:3.7}, catch:48, rarity:1, minStage:2,
    skills:['beak_jab','dive_peck'] },

  { id:'nothosaurus', name:'노토사우루스', sci:'Nothosaurus mirabilis', category:'aquatic', habitat:'sea', body:'plesiosaur',
    col:{a:'#3a5a5a',b:'#243a3a',c:'#6be8c0',belly:'#cfe0d0'}, size:0.8,
    base:{hp:30,atk:18,def:12,spd:24}, grow:{hp:5.6,atk:3.2,def:2,spd:2.8}, catch:34, rarity:2, minStage:3,
    skills:['fin_slash','crush_jaw','whirlpool'] },

  { id:'riojasaurus', name:'리오하사우루스', sci:'Riojasaurus incertus', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#6a5a3a',b:'#464630',c:'#cfe08a',belly:'#d8d0a0'}, size:0.95,
    base:{hp:42,atk:17,def:18,spd:12}, grow:{hp:8,atk:2.8,def:3,spd:1.6}, catch:28, rarity:2, minStage:3,
    skills:['tail_swipe','stomp','graze'] },

  { id:'shonisaurus', name:'쇼니사우루스', sci:'Shonisaurus popularis', category:'aquatic', habitat:'sea', body:'ichthyosaur',
    col:{a:'#3a5a6a',b:'#244652',c:'#7affc8',belly:'#cfe0e0'}, size:1.3,
    base:{hp:56,atk:20,def:20,spd:16}, grow:{hp:10.6,atk:3.4,def:3.2,spd:2.1}, catch:16, rarity:4, minStage:6,
    skills:['fin_slash','crush_jaw','tide_surge'] },

  /* ----- 쥐라기 추가 ----- */
  { id:'ceratosaurus', name:'케라토사우루스', sci:'Ceratosaurus nasicornis', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#9a4a3a',b:'#6e2e24',c:'#ffcf6b',belly:'#caa86b'}, size:1.0,
    base:{hp:36,atk:26,def:15,spd:18}, grow:{hp:6.8,atk:4.4,def:2.4,spd:2.4}, catch:20, rarity:3, minStage:14,
    skills:['power_bite','claw_swipe','intimidate'] },

  { id:'cryolophosaurus', name:'크리올로포사우루스', sci:'Cryolophosaurus ellioti', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#5a6a8a',b:'#3a465e',c:'#ff5a8a',belly:'#cfd8e8'}, size:0.98,
    base:{hp:34,atk:25,def:14,spd:19}, grow:{hp:6.4,atk:4.3,def:2.2,spd:2.5}, catch:22, rarity:3, minStage:16,
    skills:['power_bite','claw_swipe','battle_cry'] },

  { id:'mamenchisaurus', name:'마멘키사우루스', sci:'Mamenchisaurus hochuanensis', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#6a6a4a',b:'#464630',c:'#cfe08a',belly:'#d8d0a8'}, size:1.4,
    base:{hp:62,atk:18,def:23,spd:7}, grow:{hp:11.4,atk:3,def:3.9,spd:0.9}, catch:12, rarity:4, minStage:26,
    skills:['tail_swipe','stomp','earthquake','graze'] },

  { id:'camarasaurus', name:'카마라사우루스', sci:'Camarasaurus supremus', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#7a6a5a',b:'#52463a',c:'#caa86b',belly:'#d8c8a8'}, size:1.26,
    base:{hp:54,atk:18,def:22,spd:9}, grow:{hp:10,atk:2.9,def:3.6,spd:1.2}, catch:16, rarity:3, minStage:20,
    skills:['stomp','tail_swipe','graze'] },

  { id:'tuojiangosaurus', name:'투오지앙고사우루스', sci:'Tuojiangosaurus multispinus', category:'herbivore', habitat:'land', body:'stegosaur',
    col:{a:'#5a6a4a',b:'#3a4630',c:'#ff7a4a',belly:'#cfe0a0'}, size:1.0,
    base:{hp:46,atk:20,def:26,spd:10}, grow:{hp:8.6,atk:3.3,def:4.2,spd:1.3}, catch:20, rarity:3, minStage:18,
    skills:['thagomizer','stomp','harden'] },

  { id:'liopleurodon', name:'리오플레우로돈', sci:'Liopleurodon ferox', category:'aquatic', habitat:'sea', body:'plesiosaur',
    col:{a:'#2f4a5a',b:'#1d2f3a',c:'#5bd0e8',belly:'#cfd8e0'}, size:1.2,
    base:{hp:48,atk:29,def:17,spd:19}, grow:{hp:9.2,atk:4.9,def:2.8,spd:2.4}, catch:11, rarity:4, minStage:28,
    skills:['crush_jaw','fin_slash','tide_surge'] },

  /* ----- 백악기 추가 ----- */
  { id:'acrocanthosaurus', name:'아크로칸토사우루스', sci:'Acrocanthosaurus atokensis', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#7a5a4a',b:'#523c30',c:'#e85b4b',belly:'#caa86b'}, size:1.15,
    base:{hp:42,atk:29,def:16,spd:16}, grow:{hp:8,atk:5,def:2.6,spd:2.1}, catch:10, rarity:4, minStage:44,
    skills:['power_bite','death_grip','intimidate'] },

  { id:'mapusaurus', name:'마푸사우루스', sci:'Mapusaurus roseae', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#6a4a3a',b:'#452f24',c:'#ff9b3d',belly:'#b9956b'}, size:1.12,
    base:{hp:40,atk:28,def:15,spd:17}, grow:{hp:7.6,atk:4.8,def:2.5,spd:2.2}, catch:11, rarity:4, minStage:50,
    skills:['power_bite','claw_swipe','terror_roar'] },

  { id:'suchomimus', name:'수코미무스', sci:'Suchomimus tenerensis', category:'carnivore', habitat:'sea', body:'spinosaur',
    col:{a:'#4a6a7a',b:'#2f4652',c:'#9eff6b',belly:'#cfe0e8'}, size:1.05,
    base:{hp:36,atk:25,def:14,spd:19}, grow:{hp:6.8,atk:4.3,def:2.3,spd:2.5}, catch:18, rarity:3, minStage:42,
    skills:['claw_swipe','crush_jaw','whirlpool'] },

  { id:'troodon', name:'트로오돈', sci:'Troodon formosus', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#6a7a4a',b:'#465230',c:'#ffd36b',belly:'#cfe0a0'}, size:0.72,
    base:{hp:26,atk:19,def:11,spd:29}, grow:{hp:4.8,atk:3.4,def:1.6,spd:3.4}, catch:30, rarity:3, minStage:42,
    skills:['sickle_kick','claw_swipe','swift_focus'] },

  { id:'microraptor', name:'미크로랍토르', sci:'Microraptor gui', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#3a3a4a',b:'#242430',c:'#8fd0ff',belly:'#5a5a6a'}, size:0.5,
    base:{hp:16,atk:13,def:6,spd:35}, grow:{hp:3,atk:2.5,def:1,spd:3.9}, catch:52, rarity:1, minStage:40,
    skills:['claw_swipe','swift_focus'] },

  { id:'argentinosaurus', name:'아르겐티노사우루스', sci:'Argentinosaurus huinculensis', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#6a5a4a',b:'#463b30',c:'#caa86b',belly:'#d8c8a8'}, size:1.45,
    base:{hp:70,atk:22,def:26,spd:6}, grow:{hp:12.5,atk:3.6,def:4.3,spd:0.8}, catch:7, rarity:5, minStage:60,
    skills:['stomp','earthquake','tail_swipe','graze'] },

  { id:'protoceratops', name:'프로토케라톱스', sci:'Protoceratops andrewsi', category:'herbivore', habitat:'land', body:'ceratopsian',
    col:{a:'#8a7a5a',b:'#5e523a',c:'#d8b890',belly:'#e0d8b0'}, size:0.7,
    base:{hp:32,atk:16,def:18,spd:14}, grow:{hp:6,atk:2.8,def:3,spd:2}, catch:34, rarity:2, minStage:40,
    skills:['gore','stomp','harden'] },

  { id:'centrosaurus', name:'센트로사우루스', sci:'Centrosaurus apertus', category:'herbivore', habitat:'land', body:'ceratopsian',
    col:{a:'#6a4a4a',b:'#452f2f',c:'#ff9b6b',belly:'#d8b890'}, size:0.98,
    base:{hp:44,atk:22,def:24,spd:12}, grow:{hp:8.2,atk:3.7,def:3.9,spd:1.6}, catch:20, rarity:3, minStage:48,
    skills:['horn_charge','stomp','harden'] },

  { id:'corythosaurus', name:'코리토사우루스', sci:'Corythosaurus casuarius', category:'herbivore', habitat:'land', body:'hadrosaur',
    col:{a:'#4a6a7a',b:'#2f4652',c:'#7ab0d8',belly:'#cfe0e8'}, size:1.0,
    base:{hp:44,atk:18,def:19,spd:16}, grow:{hp:8.4,atk:3,def:3.1,spd:2.3}, catch:24, rarity:2, minStage:44,
    skills:['intimidate','head_butt','graze'] },

  { id:'tapejara', name:'타페자라', sci:'Tapejara wellnhoferi', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#5a7a6a',b:'#3a5246',c:'#ff5a8a',belly:'#cfe0d0'}, size:0.85,
    base:{hp:28,atk:20,def:11,spd:29}, grow:{hp:5.2,atk:3.6,def:1.9,spd:3.3}, catch:26, rarity:3, minStage:48,
    skills:['dive_peck','wing_buffet','sky_screech'] },

  { id:'tupandactylus', name:'투판닥틸루스', sci:'Tupandactylus imperator', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#7a5a7a',b:'#52394e',c:'#ffcf6b',belly:'#d8cfe0'}, size:0.9,
    base:{hp:30,atk:21,def:12,spd:27}, grow:{hp:5.6,atk:3.7,def:2,spd:3.1}, catch:24, rarity:3, minStage:52,
    skills:['dive_peck','beak_jab','sky_screech'] },

  { id:'prognathodon', name:'프로그나토돈', sci:'Prognathodon overtoni', category:'aquatic', habitat:'sea', body:'mosasaur',
    col:{a:'#2f5a5a',b:'#1d3a3a',c:'#6be8d6',belly:'#cfe0d8'}, size:1.2,
    base:{hp:48,atk:29,def:16,spd:19}, grow:{hp:9.2,atk:4.9,def:2.7,spd:2.4}, catch:11, rarity:4, minStage:56,
    skills:['crush_jaw','tide_surge','fin_slash'] },

  /* ===================== 추가 실존 공룡 ===================== */
  { id:'tarbosaurus', name:'타르보사우루스', sci:'Tarbosaurus bataar', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#6a4a36',b:'#452f20',c:'#d05a3a',belly:'#b9956b'}, size:1.2,
    base:{hp:45,atk:30,def:17,spd:15}, grow:{hp:8.6,atk:5.1,def:2.8,spd:1.9}, catch:9, rarity:5, minStage:46,
    skills:['power_bite','terror_roar','stomp','death_grip'] },

  { id:'albertosaurus', name:'알베르토사우루스', sci:'Albertosaurus sarcophagus', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#7a5a3a',b:'#523c24',c:'#ffb347',belly:'#cab98a'}, size:1.05,
    base:{hp:38,atk:27,def:15,spd:19}, grow:{hp:7.2,atk:4.6,def:2.4,spd:2.5}, catch:14, rarity:4, minStage:44,
    skills:['power_bite','claw_swipe','intimidate'] },

  { id:'yangchuanosaurus', name:'양추아노사우루스', sci:'Yangchuanosaurus shangyouensis', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#8a5a4a',b:'#5e3c30',c:'#ffcf6b',belly:'#d8b890'}, size:1.05,
    base:{hp:37,atk:26,def:15,spd:18}, grow:{hp:7,atk:4.4,def:2.4,spd:2.4}, catch:18, rarity:3, minStage:16,
    skills:['power_bite','claw_swipe','battle_cry'] },

  { id:'megalosaurus', name:'메갈로사우루스', sci:'Megalosaurus bucklandii', category:'carnivore', habitat:'land', body:'theropod',
    col:{a:'#5a4a3a',b:'#3a3024',c:'#e0a24a',belly:'#c8b088'}, size:1.0,
    base:{hp:35,atk:25,def:14,spd:18}, grow:{hp:6.6,atk:4.3,def:2.3,spd:2.4}, catch:20, rarity:3, minStage:14,
    skills:['power_bite','claw_swipe','intimidate'] },

  { id:'austroraptor', name:'아우스트로랍토르', sci:'Austroraptor cabazai', category:'carnivore', habitat:'land', body:'raptor',
    col:{a:'#6a4a4a',b:'#452f2f',c:'#ff8a5b',belly:'#caa890'}, size:0.95,
    base:{hp:31,atk:23,def:11,spd:27}, grow:{hp:5.8,atk:4,def:1.8,spd:3.1}, catch:24, rarity:4, minStage:42,
    skills:['sickle_kick','death_grip','swift_focus'] },

  { id:'amargasaurus', name:'아마르가사우루스', sci:'Amargasaurus cazaui', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#5a5a6a',b:'#3a3a46',c:'#ff7a4a',belly:'#cfcfdc'}, size:1.1,
    base:{hp:46,atk:18,def:21,spd:11}, grow:{hp:8.6,atk:3,def:3.5,spd:1.5}, catch:18, rarity:4, minStage:48,
    skills:['tail_swipe','stomp','harden','graze'] },

  { id:'dreadnoughtus', name:'드레드노투스', sci:'Dreadnoughtus schrani', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#5a4a3a',b:'#3a3024',c:'#caa86b',belly:'#d0c0a0'}, size:1.42,
    base:{hp:68,atk:21,def:25,spd:6}, grow:{hp:12.2,atk:3.4,def:4.1,spd:0.8}, catch:8, rarity:5, minStage:62,
    skills:['stomp','earthquake','tail_swipe','graze'] },

  { id:'nigersaurus', name:'니제르사우루스', sci:'Nigersaurus taqueti', category:'herbivore', habitat:'land', body:'sauropod',
    col:{a:'#6a6a5a',b:'#46463a',c:'#cfe08a',belly:'#d8d0b0'}, size:1.0,
    base:{hp:44,atk:16,def:19,spd:12}, grow:{hp:8.2,atk:2.7,def:3.1,spd:1.6}, catch:22, rarity:3, minStage:46,
    skills:['tail_swipe','stomp','graze'] },

  { id:'pentaceratops', name:'펜타케라톱스', sci:'Pentaceratops sternbergii', category:'herbivore', habitat:'land', body:'ceratopsian',
    col:{a:'#6a4a4a',b:'#452f2f',c:'#7ab0d8',belly:'#d8b890'}, size:1.08,
    base:{hp:48,atk:24,def:26,spd:10}, grow:{hp:9,atk:4,def:4.2,spd:1.4}, catch:16, rarity:4, minStage:50,
    skills:['horn_charge','stomp','harden','intimidate'] },

  { id:'huayangosaurus', name:'화양고사우루스', sci:'Huayangosaurus taibaii', category:'herbivore', habitat:'land', body:'stegosaur',
    col:{a:'#6a6a3a',b:'#464622',c:'#ff9b6b',belly:'#cfcf8a'}, size:0.85,
    base:{hp:40,atk:20,def:24,spd:12}, grow:{hp:7.6,atk:3.3,def:3.9,spd:1.7}, catch:24, rarity:3, minStage:18,
    skills:['thagomizer','stomp','harden'] },

  { id:'saichania', name:'사이카니아', sci:'Saichania chulsanensis', category:'herbivore', habitat:'land', body:'ankylosaur',
    col:{a:'#5a5236',b:'#3a3422',c:'#9ec86b',belly:'#aab978'}, size:0.95,
    base:{hp:50,atk:21,def:31,spd:7}, grow:{hp:9.4,atk:3.4,def:4.9,spd:0.9}, catch:16, rarity:3, minStage:48,
    skills:['tail_club','shell_guard','stomp'] },

  { id:'shantungosaurus', name:'산둥고사우루스', sci:'Shantungosaurus giganteus', category:'herbivore', habitat:'land', body:'hadrosaur',
    col:{a:'#6a5a4a',b:'#463b30',c:'#9ec88a',belly:'#cfe0c0'}, size:1.15,
    base:{hp:50,atk:18,def:20,spd:15}, grow:{hp:9.6,atk:3,def:3.3,spd:2.2}, catch:18, rarity:4, minStage:52,
    skills:['head_butt','tail_swipe','graze'] },

  { id:'deinocheirus', name:'데이노케이루스', sci:'Deinocheirus mirificus', category:'herbivore', habitat:'land', body:'therizinosaur',
    col:{a:'#5a5a4a',b:'#3a3a30',c:'#e8c24a',belly:'#cfe0b0'}, size:1.15,
    base:{hp:48,atk:24,def:20,spd:14}, grow:{hp:9,atk:4,def:3.3,spd:1.9}, catch:16, rarity:4, minStage:54,
    skills:['scythe_arms','tail_swipe','harden','graze'] },

  { id:'hatzegopteryx', name:'하체곱테릭스', sci:'Hatzegopteryx thambema', category:'pterosaur', habitat:'sky', body:'pterosaur',
    col:{a:'#6a5a5a',b:'#46393a',c:'#ff8a5b',belly:'#d8cfcf'}, size:1.3,
    base:{hp:40,atk:26,def:14,spd:26}, grow:{hp:7.4,atk:4.5,def:2.4,spd:3}, catch:11, rarity:5, minStage:56,
    skills:['dive_peck','beak_jab','sky_screech','wing_buffet'] },

  { id:'albertonectes', name:'알베르토넥테스', sci:'Albertonectes vanderveldei', category:'aquatic', habitat:'sea', body:'plesiosaur',
    col:{a:'#2f5a7a',b:'#1d3a52',c:'#8fd0ff',belly:'#cfd8e8'}, size:1.25,
    base:{hp:46,atk:21,def:19,spd:20}, grow:{hp:8.8,atk:3.6,def:3.2,spd:2.5}, catch:16, rarity:4, minStage:54,
    skills:['beak_jab','fin_slash','tide_surge'] },

  { id:'ophthalmosaurus', name:'옵탈모사우루스', sci:'Ophthalmosaurus icenicus', category:'aquatic', habitat:'sea', body:'ichthyosaur',
    col:{a:'#3a6a7a',b:'#244652',c:'#8fd0ff',belly:'#cfe0e8'}, size:0.95,
    base:{hp:34,atk:19,def:13,spd:30}, grow:{hp:6.4,atk:3.3,def:2,spd:3.6}, catch:28, rarity:3, minStage:14,
    skills:['fin_slash','beak_jab','swift_focus'] }
];

/* 빠른 조회용 맵 + 보조 함수 */
DG.DINO_MAP = {};
DG.DINOS.forEach(d => DG.DINO_MAP[d.id] = d);

DG.CATEGORY_LABEL = { carnivore:'육식', herbivore:'초식', pterosaur:'익룡', aquatic:'수생' };
DG.HABITAT_LABEL  = { land:'육지', sea:'바다', sky:'하늘' };

/* 카테고리 상성: atk가 def를 상대로 갖는 배율 */
DG.typeMultiplier = function (atkCat, defCat) {
  const strong = { carnivore:'herbivore', herbivore:'pterosaur', pterosaur:'aquatic', aquatic:'carnivore' };
  if (strong[atkCat] === defCat) return 1.5;
  if (strong[defCat] === atkCat) return 0.67;
  return 1.0;
};
