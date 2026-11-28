/* RENDY MOTO X — daftar lokasi & atribut spesial */
(function (root) {
'use strict';
// lokasi lama (gaya landmark khusus)
const CLASSIC = [
  { id: 'sentul', group: 'Indonesia', name: 'Sentul Supercross', region: 'Bogor, Jawa Barat', uniq: 'Stadion penuh penonton, lompatan beruntun & lumpur di tikungan', length: 760, seed: 11, gravity: 9.8, surface: 'dirt',
    hillAmp: 1.6, hillCount: 3, spacing: [14, 30], jumpH: [2.2, 4.2], feat: { jump: 5, table: 3, whoops: 2, bump: 1 }, zones: [{ t: 'mud', n: 2, len: [7, 12] }], props: [{ t: 'hay', n: 3 }],
    sky: ['#3b8fdc', '#cbeaff'], haze: '#d6ecf7', far: '#7fa7a0', mid: '#5b8a55', ground: ['#8a5a33', '#3b2414'], sc: '#b07a43', grassTop: '#6da544', landmark: 'stadium', weather: 'none', deco: ['flag', 'tire', 'banner', 'flag', 'cone'], decoSpace: 14, sun: [0.8, 0.18] },
  { id: 'kuta', group: 'Indonesia', name: 'Pantai Kuta', region: 'Bali', uniq: 'Pasir pantai empuk, ombak & kolam pasang yang memperlambat', length: 880, seed: 22, gravity: 9.8, surface: 'sand',
    hillAmp: 2.2, hillCount: 5, spacing: [25, 50], jumpH: [1.8, 3.4], feat: { bump: 4, jump: 2, whoops: 2 }, zones: [{ t: 'water', n: 3, len: [8, 14] }], props: [{ t: 'driftwood', n: 3 }],
    sky: ['#ff8a5c', '#ffe1a8'], haze: '#ffd9b0', far: '#2a7fb8', mid: '#e8cf8f', ground: ['#efd394', '#b38b4f'], sc: '#f7e2ad', landmark: 'sea', weather: 'gulls', deco: ['palm', 'palm', 'umbrella', 'board', 'palm'], decoSpace: 18, sun: [0.72, 0.42], sunset: true },
  { id: 'bromo', group: 'Indonesia', name: 'Gunung Bromo', region: 'Jawa Timur', uniq: 'Lautan pasir vulkanik, hujan abu & angin kencang saat melompat', length: 1040, seed: 33, gravity: 9.8, surface: 'sand', wind: 2.4,
    hillAmp: 5.0, hillCount: 4, spacing: [25, 45], jumpH: [2.5, 4.5], feat: { bump: 3, jump: 3, table: 1 }, zones: [], props: [{ t: 'boulder', n: 3 }],
    sky: ['#c98a6a', '#f3dcc0'], haze: '#e8cdb6', far: '#6b5a55', mid: '#7d6f66', ground: ['#62574f', '#2a2522'], sc: '#857a71', landmark: 'volcano', weather: 'ash', deco: ['rock', 'grass', 'rock', 'pura'], decoSpace: 20, sun: [0.25, 0.2] },
  { id: 'kalimantan', group: 'Indonesia', name: 'Hutan Kalimantan', region: 'Kalimantan Tengah', uniq: 'Hujan deras, kubangan lumpur, genangan & batang kayu tumbang', length: 800, seed: 44, gravity: 9.8, surface: 'dirt',
    hillAmp: 2.6, hillCount: 4, spacing: [18, 36], jumpH: [1.8, 3.4], feat: { whoops: 3, jump: 2, bump: 2, table: 1 }, zones: [{ t: 'mud', n: 4, len: [8, 16] }, { t: 'water', n: 2, len: [6, 10] }], props: [{ t: 'log', n: 5 }],
    sky: ['#4f6f5a', '#a9c4a6'], haze: '#8fae96', far: '#2f5d3a', mid: '#1f4428', ground: ['#4e3520', '#1f140b'], sc: '#5e4126', grassTop: '#3f7a2c', landmark: 'jungle', weather: 'rain', deco: ['bigtree', 'tree', 'fern', 'bigtree', 'orangutan'], decoSpace: 10, overcast: true },
  { id: 'duri', group: 'Indonesia', name: 'Ladang Minyak Duri', region: 'Bengkalis, Riau', uniq: 'Lompati pipa minyak, hindari tumpahan oli licin & api flare', length: 960, seed: 55, gravity: 9.8, surface: 'dirt',
    hillAmp: 1.2, hillCount: 3, spacing: [20, 40], jumpH: [2.0, 4.0], feat: { table: 4, jump: 3, bump: 1 }, zones: [{ t: 'oil', n: 3, len: [6, 10] }], props: [{ t: 'pipe', n: 4 }],
    sky: ['#e8763f', '#ffd49a'], haze: '#ffc58e', far: '#7b6a5a', mid: '#5b6b3a', ground: ['#9b6a3a', '#4a2f17'], sc: '#c08a4f', landmark: 'refinery', weather: 'heat', deco: ['pump', 'pipe', 'tank', 'palmoil'], decoSpace: 22, sun: [0.3, 0.3] },
  { id: 'toba', group: 'Indonesia', name: 'Danau Toba', region: 'Sumatera Utara', uniq: 'Bukit curam berumput di tepi danau, Pulau Samosir & rumah Bolon', length: 1120, seed: 66, gravity: 9.8, surface: 'grass',
    hillAmp: 6.0, hillCount: 5, spacing: [25, 50], jumpH: [2.2, 4.0], feat: { bump: 3, jump: 3, table: 1 }, zones: [{ t: 'mud', n: 1, len: [6, 10] }], props: [{ t: 'log', n: 2 }],
    sky: ['#4f9fe0', '#e2f3ff'], haze: '#cfe6f5', far: '#3d6b8a', mid: '#3f7a44', ground: ['#6d4a2a', '#2c1e10'], sc: '#5f8f3a', grassTop: '#79b043', landmark: 'lake', weather: 'leaves', deco: ['pine', 'tree', 'batak', 'pine', 'tree'], decoSpace: 17, sun: [0.75, 0.2] },
  { id: 'jakarta', group: 'Indonesia', name: 'Jakarta Night Run', region: 'DKI Jakarta', uniq: 'Aspal malam basah, neon, Monas, banjir & pembatas beton', length: 880, seed: 77, gravity: 9.8, surface: 'asphalt',
    hillAmp: 0.8, hillCount: 2, spacing: [16, 34], jumpH: [2.0, 4.0], feat: { jump: 4, table: 3, bump: 1 }, zones: [{ t: 'water', n: 3, len: [8, 14] }], props: [{ t: 'barrier', n: 3 }],
    sky: ['#050816', '#2a2f6b'], haze: '#3b3470', far: '#141c38', mid: '#1d2748', ground: ['#3a3d45', '#15161a'], sc: '#4d5058', landmark: 'city', weather: 'rain', deco: ['lamp', 'billboard', 'lamp', 'cone', 'neon'], decoSpace: 15, night: true },
  { id: 'sahara', group: 'Afrika & Timur Tengah', name: 'Gurun Sahara', region: 'Afrika Utara', uniq: 'Bukit pasir raksasa, badai pasir, angin & piramida', length: 1200, seed: 88, gravity: 9.8, surface: 'sand', wind: 3.2,
    hillAmp: 6.5, hillCount: 6, spacing: [30, 60], jumpH: [2.0, 3.6], feat: { bump: 5, jump: 2 }, zones: [], props: [{ t: 'boulder', n: 2 }],
    sky: ['#e8934a', '#fff0cf'], haze: '#f6d3a0', far: '#d79a55', mid: '#e5b06b', ground: ['#e7b878', '#a2703a'], sc: '#f3c98e', landmark: 'pyramids', weather: 'sandstorm', deco: ['rock', 'shrub', 'camel', 'skull'], decoSpace: 26, sun: [0.7, 0.16] },
  { id: 'salju', group: 'Eropa', name: 'Pegunungan Alpen', region: 'Swiss', uniq: 'Salju tebal, danau beku super licin & kereta gantung', length: 960, seed: 99, gravity: 9.8, surface: 'snow',
    hillAmp: 4.0, hillCount: 4, spacing: [22, 44], jumpH: [2.2, 4.2], feat: { jump: 3, bump: 2, table: 2 }, zones: [{ t: 'ice', n: 3, len: [10, 18] }], props: [],
    sky: ['#7fb2e0', '#f2f8ff'], haze: '#e6f0fa', far: '#c8d6e6', mid: '#9fb3c8', ground: ['#e9f1f8', '#9fb2c4'], sc: '#ffffff', landmark: 'alps', weather: 'snow', deco: ['snowpine', 'snowpine', 'snowman', 'chalet', 'snowpine'], decoSpace: 15, sun: [0.2, 0.15] },
  { id: 'bulan', group: 'Luar Angkasa', name: 'Kawah Bulan', region: 'Bulan • gravitasi 1/3', uniq: 'Gravitasi rendah: lompatan sangat tinggi, kawah & pendarat bulan', length: 1040, seed: 111, gravity: 3.2, surface: 'moon',
    hillAmp: 3.0, hillCount: 4, spacing: [25, 50], jumpH: [3.0, 6.0], feat: { jump: 3, valley: 2, bump: 2 }, zones: [], props: [{ t: 'boulder', n: 3 }],
    sky: ['#000000', '#10102a'], haze: '#1a1a33', far: '#3a3a44', mid: '#55555f', ground: ['#8a8a92', '#3a3a40'], sc: '#b4b4bc', landmark: 'moon', weather: 'stars', deco: ['crater', 'rock', 'flagmoon', 'lander', 'rock'], decoSpace: 24, night: true, space: true }
];

/* tema untuk lokasi baru (scene = lapisan latar yang disusun) */
const TH = {
  ijen: { sky: ['#03050c', '#1b2440'], haze: '#24304a', ground: ['#5a5a52', '#1e1e1a'], sc: '#8a8a70', night: true, weather: 'sulfur', deco: ['rock', 'deadtree', 'rock'], scene: [{ t: 'cone', d: 0, col: '#1d212c', glow: 'blue' }, { t: 'hills', d: 0.55, col: '#272b36' }] },
  rice: { sky: ['#5bb4ef', '#e8f6ff'], haze: '#d9eef8', ground: ['#6b4a2a', '#2c1e10'], sc: '#5f8f3a', grassTop: '#86c34a', deco: ['palm', 'scarecrow', 'hut', 'palm', 'tree'], scene: [{ t: 'peaks', d: 0, col: '#7895ab' }, { t: 'terraces', d: 0.35, col: '#5aa03c' }, { t: 'trees', d: 0.7, kind: 'palm', col: '#2f6b2f' }], sun: [0.75, 0.18] },
  temple: { sky: ['#f4b887', '#fde7c8'], haze: '#fbe3c6', ground: ['#7a5a3a', '#2f2010'], sc: '#9b7a52', grassTop: '#6c9a3e', fog: 0.28, deco: ['tree', 'stupa', 'stone', 'tree'], scene: [{ t: 'peaks', d: 0, col: '#9aa4b4' }, { t: 'struct', d: 0.2, kind: 'stupa', col: '#5f5a55' }, { t: 'trees', d: 0.6, kind: 'round', col: '#3f6b3a' }], sun: [0.25, 0.3], sunset: true },
  island: { sky: ['#38b6ff', '#e2fbff'], haze: '#d4f4ff', ground: ['#f4ead0', '#c2a874'], sc: '#fff4d6', weather: 'gulls', deco: ['palm', 'palm', 'boat', 'umbrella'], scene: [{ t: 'water', d: 0.05, col: '#0f8fc0', col2: '#4fe0d8' }, { t: 'karst', d: 0.1, col: '#2f7a4a' }, { t: 'karst', d: 0.4, col: '#245f3a' }], sun: [0.8, 0.16] },
  savanna: { sky: ['#e9a85a', '#fbe2b2'], haze: '#f7d7a8', ground: ['#a8743f', '#4f3017'], sc: '#c79a5a', grassTop: '#c8b45a', deco: ['acacia', 'shrub', 'rock', 'acacia'], scene: [{ t: 'hills', d: 0, col: '#b08a64' }, { t: 'trees', d: 0.4, kind: 'acacia', col: '#4a3a24' }], sun: [0.7, 0.22], sunset: true },
  mine: { sky: ['#9fb3c3', '#e3e8ea'], haze: '#d8dde0', ground: ['#3a3533', '#141210'], sc: '#4a4440', deco: ['excavator', 'truck', 'rock', 'cone'], scene: [{ t: 'terraces', d: 0.05, col: '#7a6f66' }, { t: 'struct', d: 0.35, kind: 'excav', col: '#e0a800' }], sun: [0.6, 0.2] },
  harbor: { sky: ['#6aa9d8', '#dbeefa'], haze: '#d4e8f5', ground: ['#4a4d55', '#1a1b20'], sc: '#5d6068', deco: ['container', 'bollard', 'cone', 'lamp'], scene: [{ t: 'skyline', d: 0, col: '#8ea4b8' }, { t: 'water', d: 0.15, col: '#2c5f83', col2: '#3f7fa8' }, { t: 'struct', d: 0.2, kind: 'harbor', col: '#d0021b' }], sun: [0.3, 0.2] },
  circuit: { sky: ['#4aa3e8', '#d8f0ff'], haze: '#cfe6f5', ground: ['#3d4048', '#16171b'], sc: '#55585f', deco: ['flag', 'tire', 'banner', 'flag'], scene: [{ t: 'hills', d: 0, col: '#7fae8f' }, { t: 'struct', d: 0.35, kind: 'grandstand', col: '#d0021b' }], sun: [0.8, 0.2] },
  pine: { sky: ['#8fc3e8', '#eaf6ff'], haze: '#dcebf2', ground: ['#5a4028', '#22170c'], sc: '#6f5236', grassTop: '#5f9a3f', fog: 0.18, rays: true, deco: ['pine', 'pine', 'log', 'mushroom'], scene: [{ t: 'peaks', d: 0, col: '#7c95a8' }, { t: 'trees', d: 0.3, kind: 'pine', col: '#2e5c45' }, { t: 'trees', d: 0.65, kind: 'pine', col: '#1f4632' }], sun: [0.3, 0.12] },
  crater: { sky: ['#a9b8c0', '#eef3f4'], haze: '#e8eeee', ground: ['#cfcbb8', '#7d7866'], sc: '#e6e1cc', fog: 0.35, weather: 'sulfur', deco: ['deadtree', 'rock', 'deadtree'], scene: [{ t: 'peaks', d: 0, col: '#8a9a8f' }, { t: 'water', d: 0.15, col: '#7fd6bd', col2: '#c9f2e2' }], overcast: true },
  sakura: { sky: ['#9fd3ff', '#ffeef6'], haze: '#ffe6f0', ground: ['#6b4a2a', '#2c1e10'], sc: '#6f9a46', grassTop: '#8cc45a', weather: 'petals', deco: ['sakura', 'torii', 'lantern', 'sakura'], scene: [{ t: 'fuji', d: 0, col: '#6d84b0' }, { t: 'struct', d: 0.3, kind: 'pagoda', col: '#b3262b' }, { t: 'trees', d: 0.6, kind: 'sakura', col: '#f7a8c8' }], sun: [0.8, 0.2] },
  tokyo: { sky: ['#06051a', '#3a1e5c'], haze: '#3a2a66', ground: ['#34363e', '#121317'], sc: '#4a4c55', night: true, weather: 'rain', deco: ['neon', 'vending', 'lamp', 'neon'], scene: [{ t: 'skyline', d: 0, col: '#14183a', neon: true, tower: 'tokyo' }, { t: 'skyline', d: 0.5, col: '#1e2448', neon: true }] },
  himalaya: { sky: ['#3f7ccf', '#e4efff'], haze: '#dde8f6', ground: ['#e9f1f8', '#8fa2b6'], sc: '#ffffff', weather: 'snow', deco: ['prayerflag', 'rock', 'stupa', 'prayerflag'], scene: [{ t: 'peaks', d: 0, col: '#a8b8d0', snow: true, amp: 200 }, { t: 'peaks', d: 0.4, col: '#8fa3bc', snow: true, amp: 90 }], sun: [0.2, 0.12] },
  dunes: { sky: ['#e8934a', '#fff0cf'], haze: '#f6d3a0', ground: ['#e7b878', '#a2703a'], sc: '#f3c98e', weather: 'sandstorm', deco: ['rock', 'shrub', 'camel'], scene: [{ t: 'dunes', d: 0, col: '#d79a55' }, { t: 'dunes', d: 0.5, col: '#e5b06b' }], sun: [0.7, 0.16] },
  dubai: { sky: ['#f08c4a', '#ffe3b5'], haze: '#ffd5a0', ground: ['#eab676', '#a06d36'], sc: '#f6cd94', deco: ['camel', 'rock', 'palm'], scene: [{ t: 'skyline', d: 0, col: '#9a7f6c', tower: 'burj' }, { t: 'dunes', d: 0.4, col: '#e2a866' }], sun: [0.25, 0.3], sunset: true },
  aurora: { sky: ['#020814', '#123048'], haze: '#18394f', ground: ['#dbe7f2', '#7f93a8'], sc: '#f2f8ff', night: true, aurora: true, weather: 'snow', deco: ['snowpine', 'cabin', 'snowpine'], scene: [{ t: 'peaks', d: 0, col: '#2a3f55', snow: true }, { t: 'trees', d: 0.55, kind: 'pine', col: '#0f2230' }] },
  autumn: { sky: ['#7db4e0', '#f6ead6'], haze: '#efe0c8', ground: ['#5a3e26', '#22160b'], sc: '#7a5432', grassTop: '#b86b2a', weather: 'leaves', deco: ['autumn', 'autumn', 'log', 'mushroom'], scene: [{ t: 'hills', d: 0, col: '#9a8a7a' }, { t: 'trees', d: 0.3, kind: 'autumn', col: '#d2691e' }, { t: 'trees', d: 0.65, kind: 'autumn', col: '#a8401c' }], sun: [0.7, 0.25] },
  tulip: { sky: ['#5aaeea', '#e6f5ff'], haze: '#d9eef8', ground: ['#5a4028', '#22170c'], sc: '#6a9a3a', grassTop: '#7cbf45', deco: ['windmill', 'tulip', 'tulip', 'tulip'], scene: [{ t: 'hills', d: 0, col: '#8fb39a' }, { t: 'struct', d: 0.3, kind: 'windmill', col: '#8b4a2b' }, { t: 'tulips', d: 0.7 }], sun: [0.75, 0.18] },
  canyon: { sky: ['#4f9fe0', '#fbe6c6'], haze: '#f4d9b6', ground: ['#b5562f', '#5a2412'], sc: '#cf7a4a', deco: ['cactus', 'rock', 'skull', 'cactus'], scene: [{ t: 'mesas', d: 0, col: '#c26a40' }, { t: 'mesas', d: 0.45, col: '#a44c2c' }], sun: [0.7, 0.15] },
  salt: { sky: ['#2f8fe8', '#eaf6ff'], haze: '#eaf4fb', ground: ['#f4f6f8', '#c2c9d0'], sc: '#ffffff', deco: ['flag', 'rock'], scene: [{ t: 'peaks', d: 0, col: '#8c8aa8' }, { t: 'water', d: 0.2, mirror: true }], sun: [0.3, 0.15] },
  funpark: { sky: ['#8fd3ff', '#ffe4f6'], haze: '#ffe8f4', ground: ['#ff9fd0', '#b24f8c'], sc: '#ffd23f', grassTop: '#7be08c', deco: ['candy', 'mushroom', 'balloon', 'candy'], scene: [{ t: 'hills', d: 0, col: '#b9e8a8' }, { t: 'struct', d: 0.3, kind: 'ferris', col: '#ff5a8a' }], sun: [0.8, 0.18] },
  cyber: { sky: ['#03010f', '#2a0a4a'], haze: '#2a0f55', ground: ['#1a1030', '#07040f'], sc: '#00e5ff', night: true, deco: ['neon', 'crystal', 'neon'], scene: [{ t: 'skyline', d: 0, col: '#120a2c', neon: true, cyber: true }, { t: 'grid', d: 0.6 }] },
  hell: { sky: ['#1a0303', '#ff5a1f'], haze: '#ff7a3a', ground: ['#3a1410', '#100404'], sc: '#5a2418', weather: 'embers', deco: ['rock', 'deadtree', 'rock'], scene: [{ t: 'cone', d: 0, col: '#2a0c08', glow: 'lava' }, { t: 'mesas', d: 0.45, col: '#3a1410' }] },
  crystal: { sky: ['#7ec0ff', '#eaf6ff'], haze: '#dff0ff', ground: ['#cfeaff', '#6c9ac0'], sc: '#e8f6ff', weather: 'snow', deco: ['crystal', 'crystal', 'snowpine'], scene: [{ t: 'peaks', d: 0, col: '#9fd0f5', snow: true }, { t: 'struct', d: 0.35, kind: 'crystals', col: '#7fd6ff' }], sun: [0.3, 0.15] },
  floating: { sky: ['#6ab8ff', '#f4fbff'], haze: '#eaf6ff', ground: ['#6b4a2a', '#2c1e10'], sc: '#6a9a3a', grassTop: '#86c34a', deco: ['tree', 'crystal', 'tree'], scene: [{ t: 'floaters', d: 0.1 }, { t: 'floaters', d: 0.5 }], sun: [0.75, 0.15] },
  heavy: { sky: ['#4a3a5a', '#c9a8d8'], haze: '#b896c8', ground: ['#5a4a6a', '#1e1628'], sc: '#7a6a8a', deco: ['crystal', 'rock'], scene: [{ t: 'peaks', d: 0, col: '#6a5a7a' }, { t: 'mesas', d: 0.45, col: '#4a3a5a' }], sky2: { planets: [{ x: 0.7, y: 0.2, r: 0.14, col: '#e0a070', ring: true }] } },
  mars: { sky: ['#b8683a', '#f0b98a'], haze: '#e8a878', ground: ['#a4502a', '#4a2010'], sc: '#c86a3a', weather: 'dust', deco: ['rover', 'rock', 'rock'], scene: [{ t: 'mesas', d: 0, col: '#8a3e22' }, { t: 'hills', d: 0.5, col: '#9c4a28' }], sky2: { moons: true }, sun: [0.3, 0.2] },
  asteroid: { sky: ['#000000', '#0e0c22'], haze: '#14122a', ground: ['#6a6a75', '#2a2a32'], sc: '#8a8a95', night: true, space: true, deco: ['rock', 'crystal', 'rock'], scene: [{ t: 'hills', d: 0.2, col: '#3a3a45' }], sky2: { planets: [{ x: 0.65, y: 0.25, r: 0.13, col: '#d9a066', ring: true }] } },
  europa: { sky: ['#000000', '#0c1424'], haze: '#162236', ground: ['#d8e6f0', '#7f93a8'], sc: '#eef6ff', night: true, space: true, deco: ['crystal', 'rock'], scene: [{ t: 'peaks', d: 0.1, col: '#5f7890', snow: true }], sky2: { planets: [{ x: 0.7, y: 0.28, r: 0.22, col: '#d8a878', bands: true }] } },
  titan: { sky: ['#8a5a1a', '#e0b060'], haze: '#d8a850', ground: ['#7a5a2a', '#2e200c'], sc: '#9a7a40', fog: 0.4, deco: ['rock', 'crystal'], scene: [{ t: 'hills', d: 0, col: '#a87a3a' }, { t: 'water', d: 0.3, col: '#3a2a10', col2: '#5a4218' }], sky2: { planets: [{ x: 0.3, y: 0.18, r: 0.1, col: '#e8d0a0', ring: true }] }, overcast: true }
};
// [id, grup, nama, wilayah, tema, deskripsi keunikan, atribut]
const NEW = [
  ['ijen', 'Indonesia', 'Kawah Ijen', 'Banyuwangi, Jawa Timur', 'ijen', 'Malam berasap belerang & api biru — jangan diam di atas api!', { surface: 'rock', zones: [{ t: 'bluefire', n: 3, len: [6, 10] }], props: [{ t: 'boulder', n: 3 }], hillAmp: 4 }],
  ['tegallalang', 'Indonesia', 'Sawah Tegallalang', 'Gianyar, Bali', 'rice', 'Sawah berundak, pematang becek & genangan air', { surface: 'grass', zones: [{ t: 'mud', n: 3, len: [8, 14] }, { t: 'water', n: 2, len: [6, 10] }], hillAmp: 4, feat: { whoops: 3, bump: 3, jump: 2 } }],
  ['borobudur', 'Indonesia', 'Candi Borobudur', 'Magelang, Jawa Tengah', 'temple', 'Kabut pagi di kaki candi, batu-batu andesit', { surface: 'dirt', props: [{ t: 'boulder', n: 3 }], hillAmp: 2.5 }],
  ['rajaampat', 'Indonesia', 'Raja Ampat', 'Papua Barat Daya', 'island', 'Pantai pasir putih, laguna biru & bukit karst', { surface: 'sand', zones: [{ t: 'water', n: 4, len: [8, 14] }], props: [{ t: 'driftwood', n: 2 }], hillAmp: 3 }],
  ['komodo', 'Indonesia', 'Pulau Komodo', 'Nusa Tenggara Timur', 'savanna', 'Bukit savana kering, angin laut & komodo berjemur', { surface: 'dirt', wind: 2, deco: ['komodo', 'acacia', 'shrub', 'rock'], hillAmp: 5 }],
  ['dieng', 'Indonesia', 'Dataran Tinggi Dieng', 'Wonosobo, Jawa Tengah', 'pine', 'Kabut super tebal, jalan berlumpur & telaga', { surface: 'dirt', fog: 0.5, zones: [{ t: 'mud', n: 4, len: [8, 14] }], hillAmp: 5, overcast: true, weather: 'rain' }],
  ['puncak', 'Indonesia', 'Kebun Teh Puncak', 'Bogor, Jawa Barat', 'rice', 'Tanjakan kebun teh hijau & gerimis', { surface: 'grass', weather: 'rain', overcast: true, hillAmp: 6, deco: ['tree', 'hut', 'tree'], zones: [{ t: 'mud', n: 2, len: [6, 10] }] }],
  ['merapi', 'Indonesia', 'Gunung Merapi', 'Yogyakarta', 'hell', 'Aliran lava pijar & hujan abu — lewati lava dengan cepat!', { surface: 'rock', weather: 'ash', zones: [{ t: 'lava', n: 3, len: [6, 9] }], props: [{ t: 'boulder', n: 3 }], hillAmp: 4, sky: ['#3a2a2a', '#d88a5a'], haze: '#c8805a', ground: ['#4a3a34', '#1a1210'], sc: '#6a5a52' }],
  ['tambang', 'Indonesia', 'Tambang Batu Bara', 'Kalimantan Timur', 'mine', 'Jalan tambang curam, lumpur hitam & truk raksasa', { surface: 'dirt', zones: [{ t: 'mud', n: 3, len: [8, 14] }], props: [{ t: 'boulder', n: 4 }], hillAmp: 6, jumpH: [2.5, 4.8] }],
  ['priok', 'Indonesia', 'Pelabuhan Tanjung Priok', 'Jakarta Utara', 'harbor', 'Lompat antar kontainer, crane raksasa & boost pad', { surface: 'asphalt', zones: [{ t: 'boost', n: 3, len: [6, 8] }, { t: 'oil', n: 1, len: [6, 8] }], props: [{ t: 'barrier', n: 3 }], hillAmp: 0.8, feat: { table: 4, jump: 4 } }],
  ['parangkusumo', 'Indonesia', 'Gumuk Pasir Parangkusumo', 'Bantul, Yogyakarta', 'dunes', 'Gumuk pasir pantai selatan & angin laut kencang', { surface: 'sand', wind: 3, weather: 'none', hillAmp: 5 }],
  ['labuanbajo', 'Indonesia', 'Bukit Labuan Bajo', 'Manggarai Barat, NTT', 'island', 'Bukit senja di atas teluk, tanjakan berbatu', { surface: 'dirt', sunset: true, sky: ['#ff8a5c', '#ffe1a8'], haze: '#ffd0a0', hillAmp: 6, props: [{ t: 'boulder', n: 2 }] }],
  ['kelimutu', 'Indonesia', 'Danau Kelimutu', 'Ende, NTT', 'crater', 'Tiga danau beda warna & tebing kawah curam', { surface: 'rock', weather: 'none', fog: 0.15, overcast: false, scene: [{ t: 'peaks', d: 0, col: '#7f8f86' }, { t: 'water', d: 0.15, tri: true }], hillAmp: 5 }],
  ['ngarai', 'Indonesia', 'Ngarai Sianok', 'Bukittinggi, Sumatera Barat', 'canyon', 'Ngarai hijau dengan tebing terjal & lembah dalam', { surface: 'grass', grassTop: '#6aa83e', scene: [{ t: 'mesas', d: 0, col: '#5f8a5a' }, { t: 'trees', d: 0.5, kind: 'round', col: '#2f6b2f' }], hillAmp: 5, feat: { jump: 3, bump: 3, table: 1 } }],
  ['mandalika', 'Indonesia', 'Sirkuit Mandalika', 'Lombok, NTB', 'circuit', 'Sirkuit kelas dunia: aspal mulus & boost pad', { surface: 'asphalt', zones: [{ t: 'boost', n: 4, len: [6, 8] }], hillAmp: 1.2, feat: { table: 3, jump: 3, bump: 1 } }],
  ['mangunan', 'Indonesia', 'Hutan Pinus Mangunan', 'Bantul, Yogyakarta', 'pine', 'Cahaya matahari menembus pinus & akar melintang', { surface: 'dirt', props: [{ t: 'log', n: 4 }], hillAmp: 3.5 }],
  ['kawahputih', 'Indonesia', 'Kawah Putih', 'Ciwidey, Jawa Barat', 'crater', 'Danau toska berkabut belerang & tanah putih', { surface: 'sand', zones: [{ t: 'water', n: 3, len: [8, 14] }], hillAmp: 3 }],
  ['pantaipink', 'Indonesia', 'Pantai Pink', 'Pulau Komodo, NTT', 'island', 'Pasir merah muda & kolam pasang', { surface: 'sand', ground: ['#f4b8c8', '#b86a84'], sc: '#ffd0dc', zones: [{ t: 'water', n: 3, len: [8, 12] }], hillAmp: 2.5 }],
  ['fuji', 'Asia', 'Gunung Fuji', 'Jepang', 'sakura', 'Kelopak sakura berguguran, pagoda & torii', { surface: 'grass', hillAmp: 4 }],
  ['tokyo', 'Asia', 'Tokyo Neon', 'Jepang', 'tokyo', 'Jalan basah penuh neon, banjir & boost pad', { surface: 'asphalt', zones: [{ t: 'boost', n: 3, len: [6, 8] }, { t: 'water', n: 2, len: [8, 12] }], props: [{ t: 'barrier', n: 2 }], hillAmp: 1, feat: { jump: 4, table: 3 } }],
  ['himalaya', 'Asia', 'Himalaya', 'Nepal', 'himalaya', 'Puncak dunia: angin badai, es & bendera doa', { surface: 'snow', wind: 3.5, zones: [{ t: 'ice', n: 3, len: [8, 14] }], hillAmp: 7 }],
  ['gobi', 'Asia', 'Gurun Gobi', 'Mongolia', 'dunes', 'Gurun dingin berbatu & badai pasir', { surface: 'sand', wind: 2.8, props: [{ t: 'boulder', n: 3 }], hillAmp: 4, sky: ['#6aa0d0', '#f2e0c0'] }],
  ['halong', 'Asia', 'Teluk Ha Long', 'Vietnam', 'island', 'Ribuan bukit karst di teluk & pantai berbatu', { surface: 'sand', zones: [{ t: 'water', n: 3, len: [8, 12] }], hillAmp: 3, sky: ['#7fb8d8', '#e8f2f0'], overcast: true }],
  ['dubai', 'Afrika & Timur Tengah', 'Gurun Dubai', 'Uni Emirat Arab', 'dubai', 'Bukit pasir senja dengan Burj di kejauhan & boost pad', { surface: 'sand', zones: [{ t: 'boost', n: 2, len: [6, 8] }], hillAmp: 6, wind: 1.5 }],
  ['serengeti', 'Afrika & Timur Tengah', 'Savana Serengeti', 'Tanzania', 'savanna', 'Padang rumput luas, akasia & jerapah', { surface: 'grass', deco: ['acacia', 'giraffe', 'shrub', 'acacia'], hillAmp: 3 }],
  ['aurora', 'Eropa', 'Aurora Norwegia', 'Tromsø, Norwegia', 'aurora', 'Cahaya aurora, malam bersalju & danau beku', { surface: 'snow', zones: [{ t: 'ice', n: 4, len: [10, 16] }], hillAmp: 4 }],
  ['blackforest', 'Eropa', 'Hutan Musim Gugur', 'Black Forest, Jerman', 'autumn', 'Daun berguguran, jalur becek & batang kayu', { surface: 'dirt', zones: [{ t: 'mud', n: 3, len: [6, 12] }], props: [{ t: 'log', n: 4 }], hillAmp: 4 }],
  ['belanda', 'Eropa', 'Ladang Tulip', 'Belanda', 'tulip', 'Kincir angin, ladang tulip & angin kencang', { surface: 'grass', wind: 2.5, hillAmp: 1.5, zones: [{ t: 'water', n: 2, len: [6, 10] }] }],
  ['islandia', 'Eropa', 'Islandia Vulkanik', 'Islandia', 'hell', 'Pasir hitam, lava & es dalam satu lintasan', { surface: 'sand', zones: [{ t: 'lava', n: 2, len: [6, 8] }, { t: 'ice', n: 2, len: [8, 12] }], sky: ['#5a6a7a', '#c8d0d8'], haze: '#a8b4c0', ground: ['#2a2a2e', '#0c0c0e'], sc: '#3a3a40', weather: 'snow', hillAmp: 4 }],
  ['erzberg', 'Eropa', 'Erzberg Rodeo', 'Austria', 'mine', 'Hard enduro di tambang bijih: tanjakan ekstrem & batu besar', { surface: 'rock', props: [{ t: 'boulder', n: 6 }], hillAmp: 8, jumpH: [2.5, 5], feat: { bump: 4, jump: 3, whoops: 2 }, sky: ['#8aa0b8', '#dde4ea'] }],
  ['grandcanyon', 'Amerika', 'Grand Canyon', 'Arizona, AS', 'canyon', 'Tebing merah raksasa & angin lembah', { surface: 'dirt', wind: 2.2, props: [{ t: 'boulder', n: 3 }], hillAmp: 5, feat: { jump: 3, table: 2, bump: 2 } }],
  ['amazon', 'Amerika', 'Hutan Amazon', 'Brasil', 'pine', 'Hutan hujan tropis terlebat: sungai, lumpur & hujan', { surface: 'mud', weather: 'rain', overcast: true, zones: [{ t: 'water', n: 3, len: [8, 14] }], props: [{ t: 'log', n: 4 }], scene: [{ t: 'trees', d: 0.1, kind: 'round', col: '#2a5a30' }, { t: 'trees', d: 0.5, kind: 'round', col: '#1a4220' }], sky: ['#6f8f72', '#c4d8c0'], haze: '#a8c0a8', ground: ['#4a3420', '#1a1008'], sc: '#5a3e22', grassTop: '#3a7a2c', hillAmp: 3 }],
  ['uyuni', 'Amerika', 'Salar de Uyuni', 'Bolivia', 'salt', 'Dataran garam cermin raksasa — grip mantap, top speed!', { surface: 'salt', zones: [{ t: 'water', n: 3, len: [10, 16] }], hillAmp: 0.6, hillCount: 2, feat: { jump: 4, table: 2 } }],
  ['anaheim', 'Amerika', 'Supercross Malam', 'Anaheim, AS', 'circuit', 'Stadion malam bersorot lampu, ritme lompatan rapat', { surface: 'dirt', night: true, sky: ['#05070f', '#1a2240'], haze: '#222c4a', ground: ['#6a4a2a', '#2a1a0c'], sc: '#8a6a42', landmark: 'stadium', scene: null, feat: { jump: 6, table: 3, whoops: 3 }, spacing: [10, 22], hillAmp: 1 }],
  ['patagonia', 'Amerika', 'Patagonia', 'Argentina', 'himalaya', 'Angin terkencang di dunia & puncak granit', { surface: 'dirt', wind: 4.2, weather: 'none', ground: ['#6a5a4a', '#2a2018'], sc: '#8a7a62', grassTop: '#9aa04a', hillAmp: 5 }],
  ['trampolin', 'Ekstrem (fiksi)', 'Taman Trampolin', 'Dunia fantasi', 'funpark', 'Pad trampolin melontarkan motor tinggi + boost pad!', { surface: 'grass', zones: [{ t: 'bounce', n: 5, len: [4, 6] }, { t: 'boost', n: 3, len: [5, 7] }], hillAmp: 2 }],
  ['cyber', 'Ekstrem (fiksi)', 'Kota Masa Depan 2099', 'Neo-Jakarta', 'cyber', 'Jalan neon melayang penuh boost pad', { surface: 'asphalt', zones: [{ t: 'boost', n: 5, len: [6, 8] }, { t: 'bounce', n: 1, len: [4, 5] }], hillAmp: 2, feat: { jump: 4, table: 2, valley: 1 } }],
  ['sungailava', 'Ekstrem (fiksi)', 'Sungai Lava', 'Inti bumi', 'hell', 'Banyak kolam lava — terbang atau terbakar!', { surface: 'rock', zones: [{ t: 'lava', n: 6, len: [5, 8] }], weather: 'embers', hillAmp: 4, jumpH: [3, 5] }],
  ['kuilkristal', 'Ekstrem (fiksi)', 'Kuil Es Kristal', 'Kutub fantasi', 'crystal', 'Seluruh lintasan es! Wajib ban spike', { surface: 'ice', hillAmp: 3 }],
  ['pulaumelayang', 'Ekstrem (fiksi)', 'Pulau Melayang', 'Langit fantasi', 'floating', 'Gravitasi ringan di atas awan', { surface: 'grass', gravity: 6, hillAmp: 4, jumpH: [3, 6] }],
  ['gravitasi', 'Ekstrem (fiksi)', 'Planet Gravitasi Super', 'Sistem bintang jauh', 'heavy', 'Gravitasi 1,5x bumi: lompatan rendah & pendaratan keras', { surface: 'rock', gravity: 15, hillAmp: 3, jumpH: [1.5, 3] }],
  ['mars', 'Luar Angkasa', 'Planet Mars', 'Kawah Gale', 'mars', 'Gravitasi 0,38: badai debu merah & dua bulan', { surface: 'sand', gravity: 3.7, wind: 2.5, props: [{ t: 'boulder', n: 3 }], hillAmp: 4, jumpH: [3, 6] }],
  ['asteroid', 'Luar Angkasa', 'Sabuk Asteroid', 'Antara Mars & Jupiter', 'asteroid', 'Gravitasi sangat rendah: melayang sangat lama', { surface: 'moon', gravity: 1.6, props: [{ t: 'boulder', n: 3 }], hillAmp: 3, jumpH: [2, 4] }],
  ['europa', 'Luar Angkasa', 'Europa', 'Bulan Jupiter', 'europa', 'Permukaan es & Jupiter raksasa di langit', { surface: 'ice', gravity: 1.3, hillAmp: 3, jumpH: [2, 4] }],
  ['titan', 'Luar Angkasa', 'Titan', 'Bulan Saturnus', 'titan', 'Kabut jingga tebal & danau metana', { surface: 'dirt', gravity: 1.35, zones: [{ t: 'water', n: 3, len: [8, 14] }], hillAmp: 3, jumpH: [2, 4] }]
];
const TRACKS = CLASSIC.slice();
NEW.forEach((r, i) => {
  const th = TH[r[4]], a = r[6] || {};
  const t = Object.assign({ id: r[0], group: r[1], name: r[2], region: r[3], uniq: r[5], length: 820 + (i * 137) % 480, seed: 300 + i * 17, gravity: 9.8, surface: 'dirt',
    hillAmp: 3, hillCount: 4, spacing: [20, 42], jumpH: [2.2, 4.2], feat: { jump: 3, table: 2, bump: 2, whoops: 1 }, zones: [], props: [],
    far: '#777', mid: '#555', decoSpace: 18, weather: 'none' }, th, a);
  t.scene = a.scene === null ? null : (a.scene || th.scene);
  t.surfCol = t.sc || '#8a7a62';
  if (!t.landmark) t.landmark = 'scene';
  TRACKS.push(t);
});
CLASSIC.forEach(t => { t.surfCol = t.sc; });
// kota wisata dunia — landmark realistis & sederhana
const CITY_BASE = { group: 'Kota Wisata Dunia', sky: ['#5aa3e0', '#e4f2fb'], haze: '#dce9f2', ground: ['#5d6068', '#22242a'], sc: '#6b6e76', surface: 'asphalt', hillAmp: 1.8, hillCount: 3, spacing: [18, 36], jumpH: [2.0, 4.0], feat: { jump: 4, table: 3, bump: 1 }, zones: [], props: [{ t: 'barrier', n: 2 }], decoSpace: 15, weather: 'none', sun: [0.75, 0.18], far: '#8a9aaa', mid: '#6a7a8a' };
const CITIES = [
  ['paris', 'Paris', 'Prancis', 'eiffel', '#6b5440', 'Menara Eiffel, jalan batu & kafe tepi Sungai Seine', { surface: 'cobble', sc: '#8a8580', deco: ['lamp', 'cafe', 'bench', 'tree'], water: '#5f7f90' }],
  ['london', 'London', 'Inggris', 'bigben', '#c9b38a', 'Big Ben, London Eye & gerimis khas Inggris', { overcast: true, weather: 'rain', sky: ['#8a98a6', '#d6dde3'], haze: '#c8d0d6', deco: ['phonebox', 'lamp', 'bench', 'car'], water: '#5a6e7a', extra: 'londoneye' }],
  ['newyork', 'New York', 'Amerika Serikat', 'liberty', '#6ea893', 'Patung Liberty, gedung pencakar langit & taksi kuning', { deco: ['car', 'lamp', 'bench'], water: '#4f7590', tall: true }],
  ['roma', 'Roma', 'Italia', 'colosseum', '#c9a77c', 'Colosseum kuno & jalan batu Romawi', { surface: 'cobble', sc: '#9a8a76', deco: ['tree', 'cafe', 'lamp'], sky: ['#68b0e8', '#fbeedc'] }],
  ['sydney', 'Sydney', 'Australia', 'opera', '#f2efe6', 'Gedung Opera, Harbour Bridge & pelabuhan biru', { deco: ['palm', 'bench', 'lamp'], water: '#2f78b0', extra: 'harbourbridge' }],
  ['rio', 'Rio de Janeiro', 'Brasil', 'christ', '#e8e4dc', 'Cristo Redentor di puncak bukit & pantai Copacabana', { surface: 'sand', sc: '#f4e2b4', ground: ['#efd394', '#b38b4f'], deco: ['palm', 'umbrella', 'palm'], water: '#2a8fc0', extra: 'sugarloaf', zones: [{ t: 'water', n: 2, len: [8, 12] }] }],
  ['istanbul', 'Istanbul', 'Turki', 'mosque', '#d8d2c4', 'Kubah & menara masjid di tepi Selat Bosphorus', { deco: ['lamp', 'cafe', 'tree'], water: '#3f6f9a', sky: ['#6fa8d8', '#f6e6d2'] }],
  ['agra', 'Agra', 'India', 'tajmahal', '#f4f1ea', 'Taj Mahal putih & taman dengan kolam pantul', { surface: 'grass', sc: '#6f9a46', grassTop: '#86c34a', ground: ['#7a5a3a', '#2f2010'], deco: ['tree', 'bench', 'tree'], zones: [{ t: 'water', n: 2, len: [8, 12] }], sky: ['#8ab8d8', '#f6ecd8'] }],
  ['beijing', 'Tembok Besar', 'Beijing, Tiongkok', 'greatwall', '#8a7a62', 'Tembok Besar meliuk di pegunungan hijau', { surface: 'dirt', sc: '#9b7a52', ground: ['#7a5a3a', '#2f2010'], grassTop: '#6c9a3e', hillAmp: 5, deco: ['tree', 'lantern', 'stone'] }],
  ['singapura', 'Singapura', 'Singapura', 'mbs', '#cfd6dc', 'Marina Bay Sands, Merlion & taman kota', { deco: ['palm', 'lamp', 'bench'], water: '#2f6f9a', tall: true }],
  ['kualalumpur', 'Kuala Lumpur', 'Malaysia', 'petronas', '#c0c7cf', 'Menara Kembar Petronas & jalan layang', { deco: ['palm', 'lamp', 'car'], tall: true }],
  ['bangkok', 'Bangkok', 'Thailand', 'watarun', '#e6d7bf', 'Wat Arun di tepi Sungai Chao Phraya', { deco: ['palm', 'lantern', 'car'], water: '#6a7f6a', sky: ['#78b4e0', '#fbe9cf'] }],
  ['barcelona', 'Barcelona', 'Spanyol', 'sagrada', '#b8a688', 'Menara-menara Sagrada Família & pohon palem', { deco: ['palm', 'cafe', 'bench'], sky: ['#4fa3ea', '#f3eede'] }],
  ['sanfrancisco', 'San Francisco', 'Amerika Serikat', 'goldengate', '#c0362c', 'Golden Gate berkabut & jalan menanjak super curam', { hillAmp: 7, fog: 0.22, deco: ['car', 'lamp', 'tree'], water: '#4a7088' }],
  ['venesia', 'Venesia', 'Italia', 'venice', '#b0603a', 'Kanal, gondola & menara lonceng San Marco', { surface: 'cobble', sc: '#a89880', deco: ['lamp', 'cafe', 'boat'], water: '#3f7f86', zones: [{ t: 'water', n: 4, len: [6, 10] }] }],
  ['santorini', 'Santorini', 'Yunani', 'santorini', '#f6f6f2', 'Rumah putih berkubah biru di tebing Laut Aegea', { surface: 'rock', sc: '#c8b8a0', ground: ['#9a8270', '#3a2a20'], hillAmp: 4, deco: ['umbrella', 'bench', 'windmill'], water: '#1f6fb0', sky: ['#3f9ae8', '#e8f6ff'] }],
  ['moskwa', 'Moskwa', 'Rusia', 'stbasil', '#c0392b', 'Kubah warna-warni Katedral St. Basil di musim salju', { surface: 'snow', sc: '#ffffff', ground: ['#e9f1f8', '#9fb2c4'], weather: 'snow', zones: [{ t: 'ice', n: 2, len: [8, 12] }], deco: ['snowpine', 'lamp', 'bench'], sky: ['#9fb8d0', '#eef3f8'] }],
  ['seoul', 'Seoul', 'Korea Selatan', 'nseoul', '#e8e8e8', 'N Seoul Tower di atas bukit & daun musim gugur', { weather: 'leaves', deco: ['autumn', 'lamp', 'car'], tall: true }],
  ['pisa', 'Pisa', 'Italia', 'pisa', '#efe8dc', 'Menara Miring Pisa & lapangan rumput Piazza', { surface: 'grass', sc: '#6f9a46', grassTop: '#86c34a', ground: ['#7a5a3a', '#2f2010'], deco: ['tree', 'bench', 'lamp'] }],
  ['athena', 'Athena', 'Yunani', 'parthenon', '#e0d6c2', 'Parthenon di atas bukit Akropolis', { surface: 'rock', sc: '#c8b8a0', ground: ['#a89070', '#4a3a28'], hillAmp: 3.5, deco: ['tree', 'stone'], sky: ['#4fa3ea', '#f6ead2'] }],
  ['machupicchu', 'Machu Picchu', 'Peru', 'machupicchu', '#8a8a80', 'Reruntuhan Inca di antara puncak berkabut', { surface: 'grass', sc: '#5f8f3a', grassTop: '#79b043', ground: ['#6d4a2a', '#2c1e10'], hillAmp: 6, fog: 0.25, deco: ['stone', 'tree'], feat: { bump: 3, jump: 2, table: 2 } }],
  ['capetown', 'Cape Town', 'Afrika Selatan', 'tablemountain', '#7a7268', 'Table Mountain beralas awan & angin laut', { wind: 2.5, deco: ['palm', 'car', 'bench'], water: '#2f78b0' }],
  ['lasvegas', 'Las Vegas', 'Amerika Serikat', 'vegas', '#ff2d95', 'Neon The Strip, papan Welcome & boost pad', { night: true, sky: ['#05030f', '#2a1a4a'], haze: '#3a2a5a', zones: [{ t: 'boost', n: 3, len: [6, 8] }], deco: ['neon', 'car', 'palm'] }],
  ['kairo', 'Kairo', 'Mesir', 'giza', '#d9a868', 'Piramida Giza, Sphinx & gurun di tepi kota', { surface: 'sand', sc: '#f3c98e', ground: ['#e7b878', '#a2703a'], deco: ['camel', 'palm', 'rock'], sky: ['#6aa8e0', '#fbe6c0'], wind: 1.5 }]
];
CITIES.forEach((c, i) => {
  const o = c[6] || {}, t = Object.assign({}, CITY_BASE, { id: c[0], name: c[1], region: c[2], uniq: c[5], seed: 7000 + i * 31, length: 860 + (i * 113) % 420 }, o);
  t.scene = [{ t: 'hills', d: 0, col: '#8fa3b5', amp: 50 }, { t: 'skyline', d: 0.04, col: t.night ? '#14122e' : (o.tall ? '#8f9eae' : '#a8b4c0'), neon: !!t.night }];
  if (o.water) t.scene.push({ t: 'water', d: 0.25, col: o.water, col2: o.water });
  t.scene.push({ t: 'struct', d: 0.14, kind: c[3], col: c[4], big: true });
  if (o.extra) t.scene.push({ t: 'struct', d: 0.2, kind: o.extra, col: c[4], big: true, off: 0.5 });
  t.scene.push({ t: 'trees', d: 0.75, kind: t.surface === 'snow' ? 'pine' : 'round', col: t.surface === 'snow' ? '#5f7d86' : '#3f6b3a' });
  t.surfCol = t.sc; t.landmark = 'scene'; delete t.water; delete t.extra; delete t.tall;
  TRACKS.push(t);
});

// varian Malam & Hujan (tata letak lintasan berbeda)
const VAR_NIGHT = ['paris', 'newyork', 'singapura', 'sydney', 'kualalumpur', 'seoul', 'sentul', 'kuta', 'bromo', 'duri', 'toba', 'sahara', 'salju', 'tegallalang', 'borobudur', 'rajaampat', 'komodo', 'tambang', 'priok', 'mandalika', 'fuji', 'himalaya', 'dubai', 'serengeti', 'grandcanyon', 'uyuni', 'trampolin', 'mars', 'blackforest', 'belanda'];
const VAR_RAIN = ['sentul', 'toba', 'mandalika', 'borobudur', 'fuji', 'blackforest', 'grandcanyon', 'mangunan', 'labuanbajo', 'serengeti', 'erzberg', 'belanda'];
const base = TRACKS.slice();
VAR_NIGHT.forEach((id, i) => { const b = base.find(t => t.id === id); if (!b) return; const t = JSON.parse(JSON.stringify(b));
  Object.assign(t, { id: id + '-malam', name: b.name + ' (Malam)', uniq: 'Versi malam: ' + b.uniq.charAt(0).toLowerCase() + b.uniq.slice(1) + ' — andalkan lampu motor', seed: b.seed + 5000 + i, night: true, dim: 0.5, sunset: false, sun: null,
    sky: b.space ? b.sky : ['#03050f', '#1c2448'], haze: b.space ? b.haze : '#222a4a', length: Math.round(b.length * 0.95) });
  TRACKS.push(t); });
VAR_RAIN.forEach((id, i) => { const b = base.find(t => t.id === id); if (!b) return; const t = JSON.parse(JSON.stringify(b));
  t.zones = (t.zones || []).concat([{ t: 'mud', n: 2, len: [6, 12] }, { t: 'water', n: 2, len: [6, 10] }]);
  Object.assign(t, { id: id + '-hujan', name: b.name + ' (Hujan)', uniq: 'Versi hujan badai: genangan & lumpur di mana-mana', seed: b.seed + 9000 + i, weather: 'rain', overcast: true, dim: 0.18, sunset: false,
    sky: ['#56636e', '#a9b5bd'], haze: '#9aa6ae', length: Math.round(b.length * 1.05) });
  TRACKS.push(t); });

const TRAINING = { id: 'training', group: 'Training', name: 'Training Land', region: 'Area bebas freestyle', uniq: 'Mega ramp, halfpipe, trampolin & bukit untuk terbang', length: 3200, seed: 2026, gravity: 9.8, surface: 'grass', surfCol: '#79b043', sc: '#79b043',
  hillAmp: 7.0, hillCount: 6, spacing: [25, 55], jumpH: [3, 6], feat: { mega: 3, jump: 3, valley: 3, bump: 2, table: 1 }, zones: [{ t: 'bounce', n: 4, len: [4, 6] }, { t: 'boost', n: 3, len: [6, 8] }], props: [],
  sky: ['#ff6e5a', '#ffc58a'], haze: '#ffcfa4', far: '#8a5a7a', mid: '#4f7a4a', ground: ['#5c7d34', '#2a3a17'], grassTop: '#8fc653', landmark: 'balloons', weather: 'none', deco: ['tree', 'cone', 'sign', 'tree', 'ramp'], decoSpace: 18, training: true, sun: [0.78, 0.35], sunset: true };
const GROUPS = ['Semua', 'Kota Wisata Dunia', 'Indonesia', 'Asia', 'Eropa', 'Amerika', 'Afrika & Timur Tengah', 'Ekstrem (fiksi)', 'Luar Angkasa'];
function badges(t) {
  const b = [];
  if (t.gravity < 9) b.push('🪐 Gravitasi ' + (t.gravity / 9.8).toFixed(2) + 'x'); else if (t.gravity > 10) b.push('🏋 Gravitasi ' + (t.gravity / 9.8).toFixed(1) + 'x');
  if (t.wind) b.push('🌬 Angin');
  const zt = new Set((t.zones || []).map(z => z.t));
  const ZN = { lava: '🌋 Lava', bluefire: '🔵 Api biru', boost: '⚡ Boost pad', bounce: '🟣 Trampolin', ice: '❄ Es', oil: '🛢 Oli', water: '💦 Genangan', mud: '🟤 Lumpur' };
  zt.forEach(z => ZN[z] && b.push(ZN[z]));
  if (t.surface === 'ice') b.push('❄ Es total');
  if (t.night) b.push('🌙 Malam');
  if (t.fog >= 0.3) b.push('🌫 Kabut');
  if (t.weather === 'rain') b.push('🌧 Hujan'); if (t.weather === 'snow') b.push('🌨 Salju'); if (t.weather === 'sandstorm' || t.weather === 'dust') b.push('🌪 Badai');
  if ((t.props || []).length) b.push('🪵 Rintangan');
  return b;
}
TRACKS.forEach(t => { if (!(t.gravity > 0)) t.gravity = 9.8; });
const api = { TRACKS, TRAINING, GROUPS, badges };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameTracks = api;
})(typeof window !== 'undefined' ? window : globalThis);
