/* ===========================================================
   생태 메타데이터 — 모든 공룡에 시대/사회성/체온형을 부여하고
   먹이사슬 위치·크기 등급 헬퍼를 제공한다.
   (별도 파일로 분리해 dinosaurs.js 본문을 건드리지 않고 확장)

   - period : triassic / jurassic / cretaceous   → 시대 시너지 & 스테이지 시대
   - social : pack(무리사냥) / solo(단독)         → 무리 시너지
   - thermo : ecto(변온) / endo(정온)             → 멸종 이벤트(한랭화) 적응
   - 크기 등급(sizeClass) 은 기존 size 값에서 자동 도출 → 스프라이트와 항상 일치
   - 먹이사슬(foodChain): herb(피식자)/carn(중간포식자)/apex(최상위) → 발굴 난이도
   =========================================================== */
(function () {
  // 시대 (사실 기반)
  const PERIOD = {
    triassic: ['coelophysis', 'eoraptor', 'herrerasaurus', 'plateosaurus', 'eudimorphodon', 'nothosaurus',
      'riojasaurus', 'shonisaurus'],
    jurassic: ['allosaurus', 'dilophosaurus', 'compsognathus', 'brachiosaurus', 'brontosaurus',
      'diplodocus', 'apatosaurus', 'stegosaurus', 'kentrosaurus', 'pterodactylus',
      'rhamphorhynchus', 'dimorphodon', 'plesiosaurus', 'ichthyosaurus',
      'ceratosaurus', 'cryolophosaurus', 'mamenchisaurus', 'camarasaurus', 'tuojiangosaurus', 'liopleurodon',
      'yangchuanosaurus', 'megalosaurus', 'huayangosaurus', 'ophthalmosaurus'],
    cretaceous: ['tyrannosaurus', 'giganotosaurus', 'carnotaurus', 'spinosaurus', 'baryonyx',
      'velociraptor', 'deinonychus', 'utahraptor', 'therizinosaurus', 'triceratops',
      'styracosaurus', 'pachyrhinosaurus', 'ankylosaurus', 'euoplocephalus', 'parasaurolophus',
      'edmontosaurus', 'iguanodon', 'pachycephalosaurus', 'gallimimus', 'struthiomimus',
      'pteranodon', 'quetzalcoatlus', 'tropeognathus', 'mosasaurus', 'tylosaurus',
      'elasmosaurus', 'kronosaurus', 'archelon',
      'acrocanthosaurus', 'mapusaurus', 'suchomimus', 'troodon', 'microraptor', 'argentinosaurus',
      'protoceratops', 'centrosaurus', 'corythosaurus', 'tapejara', 'tupandactylus', 'prognathodon',
      'tarbosaurus', 'albertosaurus', 'austroraptor', 'amargasaurus', 'dreadnoughtus', 'nigersaurus',
      'pentaceratops', 'saichania', 'shantungosaurus', 'deinocheirus', 'hatzegopteryx', 'albertonectes']
  };
  // 무리사냥/무리생활 종 (나머지는 단독)
  const PACK = new Set([
    'velociraptor', 'deinonychus', 'utahraptor', 'dilophosaurus', 'compsognathus',
    'coelophysis', 'eoraptor', 'brachiosaurus', 'brontosaurus', 'diplodocus', 'apatosaurus',
    'plateosaurus', 'triceratops', 'styracosaurus', 'pachyrhinosaurus', 'parasaurolophus',
    'edmontosaurus', 'iguanodon', 'pachycephalosaurus', 'gallimimus', 'struthiomimus',
    'pteranodon', 'pterodactylus', 'rhamphorhynchus', 'eudimorphodon', 'ichthyosaurus',
    'riojasaurus', 'mamenchisaurus', 'camarasaurus', 'troodon', 'microraptor', 'argentinosaurus',
    'protoceratops', 'centrosaurus', 'corythosaurus', 'tapejara', 'tupandactylus',
    'amargasaurus', 'dreadnoughtus', 'nigersaurus', 'pentaceratops', 'shantungosaurus', 'austroraptor', 'albertosaurus'
  ]);
  // 변온(해양 파충류 위주). 나머지는 정온.
  const ECTO = new Set([
    'mosasaurus', 'tylosaurus', 'plesiosaurus', 'elasmosaurus', 'ichthyosaurus',
    'kronosaurus', 'archelon', 'nothosaurus',
    'shonisaurus', 'liopleurodon', 'prognathodon',
    'albertonectes', 'ophthalmosaurus', 'platecarpus'
  ]);

  const periodOf = {};
  Object.keys(PERIOD).forEach(p => PERIOD[p].forEach(id => periodOf[id] = p));

  // 종별 시각 특징(볏/돛/등가시/깃털/무늬) — 같은 골격이라도 구분되게
  const FEAT = {
    dilophosaurus: { crest: 'dual', pattern: 'stripes' },
    cryolophosaurus: { crest: 'fan' },
    ceratosaurus: { crest: 'horn', pattern: 'stripes' },
    carnotaurus: { crest: 'brow', pattern: 'bands' },
    spinosaurus: { pattern: 'stripes' },
    suchomimus: { sail: true, pattern: 'bands' },
    baryonyx: { pattern: 'spots' },
    acrocanthosaurus: { sail: true },
    giganotosaurus: { pattern: 'stripes' },
    mapusaurus: { pattern: 'stripes' },
    allosaurus: { crest: 'brow', pattern: 'spots' },
    tyrannosaurus: { pattern: 'none' },
    herrerasaurus: { pattern: 'stripes' },
    velociraptor: { feathers: true, pattern: 'stripes' },
    deinonychus: { feathers: true, pattern: 'bands' },
    utahraptor: { feathers: true, pattern: 'stripes' },
    troodon: { feathers: true, pattern: 'spots' },
    microraptor: { feathers: true },
    coelophysis: { pattern: 'stripes' },
    compsognathus: { pattern: 'spots' },
    therizinosaurus: { feathers: true },
    ankylosaurus: { dorsal: true },
    euoplocephalus: { dorsal: true, pattern: 'bands' },
    kentrosaurus: { dorsal: true },
    iguanodon: { pattern: 'bands' },
    edmontosaurus: { pattern: 'spots' },
    corythosaurus: { crest: 'fan' },
    pachycephalosaurus: { crest: 'knob' },
    protoceratops: { pattern: 'spots' },
    triceratops: { pattern: 'none' },
    centrosaurus: { crest: 'horn' },
    pteranodon: { pattern: 'none' },
    quetzalcoatlus: { crest: 'spike' },
    tapejara: { crest: 'fan' },
    tupandactylus: { crest: 'fan' },
    tropeognathus: { crest: 'knob' },
    dimorphodon: { pattern: 'bands' },
    mosasaurus: { pattern: 'bands' },
    tylosaurus: { pattern: 'stripes' },
    prognathodon: { pattern: 'bands' },
    liopleurodon: { pattern: 'spots' },
    elasmosaurus: { pattern: 'bands' },
    ichthyosaurus: { pattern: 'bands' },
    shonisaurus: { pattern: 'spots' },
    tarbosaurus: { pattern: 'none' }, albertosaurus: { pattern: 'stripes' },
    yangchuanosaurus: { crest: 'horn', pattern: 'stripes' }, megalosaurus: { pattern: 'spots' },
    austroraptor: { feathers: true, pattern: 'stripes' }, amargasaurus: { pattern: 'bands' },
    dreadnoughtus: { pattern: 'none' }, nigersaurus: { pattern: 'spots' },
    pentaceratops: { pattern: 'none' }, huayangosaurus: { dorsal: true },
    saichania: { dorsal: true, pattern: 'bands' }, shantungosaurus: { pattern: 'spots' },
    deinocheirus: { feathers: true }, hatzegopteryx: { crest: 'spike' },
    albertonectes: { pattern: 'bands' }, ophthalmosaurus: { pattern: 'bands' }
  };
  function defFeat(d) {
    const pats = ['stripes', 'spots', 'bands', 'none'];
    let h = 0; for (let i = 0; i < d.id.length; i++) h = (h * 31 + d.id.charCodeAt(i)) >>> 0;
    return { pattern: pats[h % pats.length] };
  }

  // 종별 비율(모양 차별화): 수각류 머리/주둥이, 용각류·장경룡 목 길이/각도
  const PROP = {
    tyrannosaurus: { head: 1.28, snout: 1.0 }, giganotosaurus: { head: 1.15, snout: 1.15 },
    carnotaurus: { head: 1.12, snout: 0.66 }, allosaurus: { head: 0.95, snout: 1.12 },
    ceratosaurus: { head: 1.02, snout: 1.05 }, cryolophosaurus: { head: 1.0, snout: 1.0 },
    acrocanthosaurus: { head: 1.1, snout: 1.1 }, mapusaurus: { head: 1.12, snout: 1.12 },
    herrerasaurus: { head: 0.85, snout: 1.0 }, tarbosaurus: { head: 1.22, snout: 1.05 },
    albertosaurus: { head: 1.0, snout: 1.1 }, yangchuanosaurus: { head: 1.05, snout: 1.05 },
    megalosaurus: { head: 1.0, snout: 1.05 },
    brachiosaurus: { neck: 1.25, neckUp: 1.0 }, brontosaurus: { neck: 1.05, neckUp: 0.6 },
    diplodocus: { neck: 1.3, neckUp: 0.3 }, apatosaurus: { neck: 1.0, neckUp: 0.55 },
    mamenchisaurus: { neck: 1.45, neckUp: 0.55 }, camarasaurus: { neck: 0.95, neckUp: 0.85 },
    riojasaurus: { neck: 0.9, neckUp: 0.7 }, plateosaurus: { neck: 0.85, neckUp: 0.6 },
    argentinosaurus: { neck: 1.2, neckUp: 0.6 }, amargasaurus: { neck: 0.8, neckUp: 0.6, neckSpines: true },
    dreadnoughtus: { neck: 1.15, neckUp: 0.6 }, nigersaurus: { neck: 0.9, neckUp: 0.4 },
    plesiosaurus: { neck: 1.0 }, elasmosaurus: { neck: 1.5 }, albertonectes: { neck: 1.6 },
    kronosaurus: { neck: 0.5 }, liopleurodon: { neck: 0.5 }, nothosaurus: { neck: 0.85 }
  };

  DG.DINOS.forEach(d => {
    d.period = periodOf[d.id] || 'jurassic';
    d.social = PACK.has(d.id) ? 'pack' : 'solo';
    d.thermo = ECTO.has(d.id) ? 'ecto' : 'endo';
    d.feat = Object.assign(defFeat(d), FEAT[d.id] || {});
    d.prop = PROP[d.id] || {};
  });

  // 크기 등급(1~5) 자동 도출 (스프라이트 size 와 일치)
  DG.sizeClass = function (sp) {
    const z = sp.size || 1;
    return z < 0.7 ? 1 : z < 0.9 ? 2 : z < 1.12 ? 3 : z < 1.26 ? 4 : 5;
  };

  // 먹이사슬 위치: 초식=herb, 최상위(전설급 포식자)=apex, 그 외 포식자=carn
  DG.foodChain = function (sp) {
    if (sp.category === 'herbivore') return 'herb';
    if (sp.rarity >= 5) return 'apex';
    return 'carn';
  };

  // 능력치 기반 등급: 일반 / 고급 / 희귀 / 전설
  DG.powerScore = function (sp) {
    const b = sp.base;
    return b.hp * 1.0 + b.atk * 2.0 + b.def * 1.3 + b.spd * 1.2;
  };
  DG.tierOf = function (sp) {
    const p = DG.powerScore(sp);
    return p < 100 ? 'common' : p < 120 ? 'uncommon' : p < 140 ? 'rare' : 'legendary';
  };
  DG.TIER_LABEL = { common: '일반', uncommon: '고급', rare: '희귀', legendary: '전설' };
  DG.TIER_COLOR = { common: '#b9c0a8', uncommon: '#6bd66b', rare: '#5b9be8', legendary: '#e8b94a' };
  DG.TIER_ORDER = { common: 0, uncommon: 1, rare: 2, legendary: 3 };

  // 라벨
  DG.PERIOD_LABEL = { triassic: '트라이아스기', jurassic: '쥐라기', cretaceous: '백악기' };
  DG.PERIOD_ICON  = { triassic: '🌋', jurassic: '🌿', cretaceous: '🦴' };
  DG.SOCIAL_LABEL = { pack: '무리사냥', solo: '단독' };
  DG.THERMO_LABEL = { ecto: '변온', endo: '정온' };
  DG.SIZE_LABEL   = { 1: '초소형', 2: '소형', 3: '중형', 4: '대형', 5: '초대형' };
  DG.FOODCHAIN_LABEL = { herb: '초식 · 피식자', carn: '육식 · 중간 포식자', apex: '최상위 포식자' };
})();
