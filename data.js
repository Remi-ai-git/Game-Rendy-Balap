/* RENDY MOTO X — data motor, spare part, cat & extra.
   Angka performa = perkiraan untuk game (bukan spesifikasi resmi pabrikan). */
(function (root) {
'use strict';
const CATS = {
  pit: 'Pit / Mini', light: 'Light e-Dirt', mx: 'Motocross', enduro: 'Enduro', trial: 'Trial',
  rendy: '★ Rendy Moto Signature', smoto: 'Supermoto / Street', moped: 'E-Moped', scooter: 'Skuter', sport: 'Sport', utility: 'Utility 2WD'
};
// id, merek, model, kategori, top km/j, akselerasi(1-10), handling(1-10), grip(1-10), harga koin, warna pabrik
const RAW = [
  ['rendy-moto', 'Rendy Moto', 'RM-1 Signature', 'rendy', 240, 12, 12, 12, 250000, '#0b0b0d'],
  ['sr-hyper', 'Sur-Ron', 'Hyper Bee', 'pit', 50, 5, 9, 6, 3000, '#ffcc00'],
  ['sr-lbs', 'Sur-Ron', 'Light Bee S', 'light', 65, 6, 8, 6, 6000, '#34c759'],
  ['sr-lbx', 'Sur-Ron', 'Light Bee X', 'light', 76, 7, 8, 7, 0, '#0a84ff'],
  ['sr-l1e', 'Sur-Ron', 'Light Bee L1e', 'light', 45, 5, 8, 7, 4000, '#8e8e93'],
  ['sr-ultra', 'Sur-Ron', 'Ultra Bee', 'light', 90, 8, 7, 7, 14000, '#ff3b30'],
  ['sr-mod72', 'Sur-Ron', 'Light Bee X Race Mod 72V', 'light', 94, 9, 8, 7, 18000, '#ff2d55'],
  ['sr-stormf', 'Sur-Ron', 'Storm Bee F', 'mx', 108, 9, 6, 7, 24000, '#ff9500'],
  ['sr-storme', 'Sur-Ron', 'Storm Bee E', 'enduro', 103, 9, 6, 8, 24000, '#bf5af2'],
  ['yz-in10', 'Yozma', 'IN 10', 'light', 64, 6, 8, 6, 5000, '#d0021b'],
  ['yz-in10pro', 'Yozma', 'IN 10 Pro', 'light', 80, 8, 8, 7, 9000, '#d0021b'],
  ['yz-in11', 'Yozma', 'IN 11', 'light', 72, 7, 9, 7, 8000, '#1c1c1e'],
  ['yz-xhunter', 'Yozma', 'XHunter Pro', 'moped', 55, 5, 6, 8, 5000, '#3a3a3c'],
  ['st-vargmx', 'Stark', 'VARG MX', 'mx', 120, 10, 7, 8, 45000, '#d70015'],
  ['st-vargmx12', 'Stark', 'VARG MX 1.2', 'mx', 122, 10, 8, 8, 50000, '#f2f2f7'],
  ['st-vargex', 'Stark', 'VARG EX', 'enduro', 118, 10, 7, 8, 48000, '#5a5f55'],
  ['st-mxfe', 'Stark', 'VARG MX Factory Edition', 'mx', 125, 10, 9, 9, 65000, '#d70015'],
  ['st-exfe', 'Stark', 'VARG EX Factory Edition', 'enduro', 122, 10, 8, 9, 65000, '#d70015'],
  ['ta-sting', 'Talaria', 'Sting', 'light', 80, 7, 8, 7, 8000, '#2c6e49'],
  ['ta-stingr', 'Talaria', 'Sting R MX4', 'light', 85, 8, 8, 7, 11000, '#2c6e49'],
  ['ta-xxx', 'Talaria', 'XXX', 'light', 72, 6, 8, 6, 6000, '#ff6a00'],
  ['ktm-fre', 'KTM', 'Freeride E-XC', 'enduro', 95, 8, 7, 8, 30000, '#ff6a00'],
  ['ktm-sxe5', 'KTM', 'SX-E 5', 'pit', 50, 5, 9, 7, 9000, '#ff6a00'],
  ['hq-ee5', 'Husqvarna', 'EE 5', 'pit', 50, 5, 9, 7, 9000, '#f2f2f7'],
  ['hq-pioneer', 'Husqvarna', 'Pioneer', 'enduro', 95, 8, 7, 8, 30000, '#1f3a93'],
  ['gg-mce5', 'GasGas', 'MC-E 5', 'pit', 50, 5, 9, 7, 9000, '#e3001b'],
  ['cake-kalkor', 'CAKE', 'Kalk OR', 'light', 90, 7, 8, 7, 20000, '#e8e4d8'],
  ['cake-ink', 'CAKE', 'Kalk INK', 'smoto', 90, 7, 8, 7, 20000, '#3a3a3c'],
  ['sg-x160', 'Segway', 'X160', 'pit', 50, 5, 9, 6, 5000, '#2f2f2f'],
  ['sg-x260', 'Segway', 'X260', 'light', 75, 7, 8, 7, 9000, '#2f2f2f'],
  ['er-ss', 'E Ride Pro', 'Pro-SS', 'light', 100, 8, 7, 7, 14000, '#00c7be'],
  ['rw-mantis', 'Rawrr', 'Mantis', 'light', 75, 7, 8, 7, 8000, '#ffd60a'],
  ['79-falcon', '79Bike', 'Falcon M', 'light', 85, 8, 8, 7, 12000, '#6e6e73'],
  ['stl-b52', 'Stealth', 'B-52', 'light', 80, 7, 8, 7, 22000, '#1c1c1e'],
  ['em-escape', 'Electric Motion', 'Escape', 'trial', 60, 6, 10, 8, 15000, '#ff6a00'],
  ['em-epure', 'Electric Motion', 'Epure Race', 'trial', 55, 6, 10, 9, 18000, '#f2f2f7'],
  ['kb-free', 'Kuberg', 'Freerider', 'pit', 45, 5, 9, 6, 4000, '#00a0e9'],
  ['kb-trial', 'Kuberg', 'Trial Hero', 'trial', 35, 4, 10, 8, 4000, '#00a0e9'],
  ['ubco-2x2', 'UBCO', '2x2 Adventure', 'utility', 50, 5, 6, 9, 10000, '#4a5d23'],
  ['s73-rx', 'Super73', 'RX', 'moped', 45, 5, 6, 7, 8000, '#ff9f0a'],
  ['s73-s2', 'Super73', 'S2', 'moped', 45, 5, 6, 7, 7000, '#30d158'],
  ['zero-fx', 'Zero', 'FX', 'smoto', 137, 9, 7, 7, 38000, '#2c2c2e'],
  ['zero-fxe', 'Zero', 'FXE', 'smoto', 137, 9, 7, 8, 40000, '#f2f2f7'],
  ['zero-dsrx', 'Zero', 'DSR/X', 'enduro', 180, 10, 5, 8, 60000, '#2c2c2e'],
  ['lw-s2', 'LiveWire', 'S2 Del Mar', 'smoto', 160, 10, 6, 8, 55000, '#ff3b30'],
  ['kw-ninjae1', 'Kawasaki', 'Ninja e-1', 'sport', 105, 6, 6, 8, 30000, '#4cd964'],
  ['kw-ze1', 'Kawasaki', 'Z e-1', 'smoto', 105, 6, 7, 8, 28000, '#2c2c2e'],
  ['kp-nomad', 'Kupprum', 'Nomad', 'enduro', 90, 7, 7, 8, 16000, '#2a5d3a'],
  ['mk-cavalry', 'Maka Motors', 'Cavalry', 'smoto', 110, 7, 6, 7, 18000, '#00c7be'],
  ['al-onexp', 'Alva', 'One XP', 'scooter', 90, 6, 6, 6, 10000, '#5e5ce6'],
  ['al-cervo', 'Alva', 'Cervo', 'scooter', 95, 6, 6, 7, 12000, '#1c1c1e'],
  ['ch-maleo', 'Charged', 'Maleo', 'scooter', 95, 6, 6, 6, 10000, '#ff375f'],
  ['pt-fox', 'Polytron', 'Fox-R', 'scooter', 90, 6, 6, 6, 8000, '#8e8e93'],
  ['un-mx1200', 'United', 'MX 1200', 'scooter', 65, 5, 6, 6, 5000, '#0a84ff'],
  ['gs-g1', 'Gesits', 'G1', 'scooter', 70, 5, 6, 6, 6000, '#ff3b30'],
  ['im-tirano', 'Indomobil', 'Tirano', 'scooter', 80, 5, 6, 6, 8000, '#f2f2f7'],
  ['rmx-proto', 'RMX', 'Prototype X (fiksi)', 'mx', 140, 10, 9, 9, 99000, '#ff5a1f'],
  ['en-ego', 'Energica', 'Ego+ RS', 'sport', 240, 10, 6, 9, 120000, '#e30613'],
  ['en-eva', 'Energica', 'Eva Ribelle RS', 'smoto', 200, 10, 7, 9, 110000, '#2c2c2e'],
  ['en-exp', 'Energica', 'Experia', 'enduro', 180, 9, 6, 8, 100000, '#3b6e8f'],
  ['lt-ls218', 'Lightning', 'LS-218', 'sport', 300, 10, 5, 9, 150000, '#f2f2f7'],
  ['dm-hs', 'Damon', 'HyperSport', 'sport', 270, 10, 6, 9, 140000, '#111111'],
  ['du-v21l', 'Ducati', 'MotoE V21L', 'sport', 275, 10, 7, 10, 160000, '#d0021b'],
  ['lw-one', 'LiveWire', 'ONE', 'smoto', 177, 10, 6, 9, 80000, '#ff6a00'],
  ['zero-srf', 'Zero', 'SR/F', 'smoto', 200, 10, 7, 9, 90000, '#2c2c2e'],
  ['zero-srs', 'Zero', 'SR/S', 'sport', 200, 10, 6, 9, 95000, '#d0021b'],
  ['zero-s', 'Zero', 'S', 'smoto', 140, 8, 7, 8, 45000, '#636366'],
  ['zero-ds', 'Zero', 'DS', 'enduro', 157, 8, 6, 8, 48000, '#636366'],
  ['zero-fxs', 'Zero', 'FXS', 'smoto', 137, 9, 8, 8, 42000, '#f2f2f7'],
  ['arc-vector', 'Arc', 'Vector', 'sport', 200, 10, 6, 9, 130000, '#1c1c1e'],
  ['uv-f77', 'Ultraviolette', 'F77 Mach 2', 'sport', 155, 9, 7, 8, 40000, '#ffcc00'],
  ['tri-te1', 'Triumph', 'TE-1 (prototipe)', 'sport', 175, 9, 7, 9, 90000, '#1c1c1e'],
  ['yd-keeness', 'Yadea', 'Keeness VFD', 'sport', 150, 8, 6, 8, 30000, '#ff3b30'],
  ['niu-rqi', 'NIU', 'RQi', 'sport', 110, 7, 6, 7, 25000, '#2c2c2e'],
  ['hd-crproto', 'Honda', 'CR Electric Proto', 'mx', 125, 10, 8, 9, 70000, '#d0021b'],
  ['ym-tye', 'Yamaha', 'TY-E 2.0', 'trial', 60, 7, 10, 9, 35000, '#1f3a93'],
  ['sd-meta', 'Sondors', 'Metacycle', 'moped', 130, 7, 6, 7, 25000, '#aeaeb2'],
  ['ry-anthem', 'Ryvid', 'Anthem', 'smoto', 120, 7, 7, 8, 28000, '#ff9500'],
  ['mv-rm1', 'Maeving', 'RM1', 'moped', 72, 5, 6, 7, 15000, '#2a5d3a'],
  ['onyx-rcr', 'Onyx', 'RCR', 'moped', 95, 7, 6, 7, 18000, '#ff375f'],
  ['cake-osa', 'CAKE', 'Ösa+', 'utility', 63, 5, 6, 8, 15000, '#d8cfb9'],
  ['cake-makka', 'CAKE', 'Makka', 'scooter', 45, 4, 7, 6, 6000, '#e8e4d8'],
  ['vc-grunt', 'Volcon', 'Grunt', 'utility', 100, 7, 5, 9, 30000, '#4a5d23'],
  ['ss-tcmax', 'Super Soco', 'TC Max', 'smoto', 100, 6, 7, 7, 15000, '#2c2c2e'],
  ['ss-cpx', 'Super Soco', 'CPx', 'scooter', 90, 6, 6, 6, 14000, '#f2f2f7'],
  ['ss-tsx', 'Super Soco', 'TSx', 'moped', 45, 4, 7, 6, 6000, '#ff3b30'],
  ['hw-cr6', 'Horwin', 'CR6 Pro', 'smoto', 105, 7, 7, 7, 20000, '#2c2c2e'],
  ['hw-sk3', 'Horwin', 'SK3', 'scooter', 90, 6, 6, 6, 14000, '#0a84ff'],
  ['niu-nqi', 'NIU', 'NQi GT', 'scooter', 70, 5, 6, 6, 10000, '#f2f2f7'],
  ['niu-mqi', 'NIU', 'MQi GT', 'scooter', 70, 5, 7, 6, 9000, '#ff3b30'],
  ['gg-ss', 'Gogoro', 'SuperSport', 'scooter', 92, 6, 6, 6, 14000, '#0a84ff'],
  ['gg-viva', 'Gogoro', 'Viva', 'scooter', 50, 4, 7, 6, 7000, '#ffcc00'],
  ['ym-neos', 'Yamaha', "NEO's", 'scooter', 50, 4, 7, 6, 8000, '#5ac8fa'],
  ['ym-e01', 'Yamaha', 'E01', 'scooter', 100, 6, 6, 7, 16000, '#1f3a93'],
  ['hd-em1', 'Honda', 'EM1 e:', 'scooter', 45, 4, 7, 6, 8000, '#ff3b30'],
  ['hd-cuv', 'Honda', 'CUV e:', 'scooter', 83, 5, 6, 7, 14000, '#f2f2f7'],
  ['bmw-ce04', 'BMW', 'CE 04', 'scooter', 120, 7, 6, 7, 40000, '#f2f2f7'],
  ['bmw-ce02', 'BMW', 'CE 02', 'moped', 95, 7, 7, 7, 30000, '#2c2c2e'],
  ['vs-elet', 'Vespa', 'Elettrica', 'scooter', 70, 5, 6, 6, 25000, '#7ec8a5'],
  ['sl-s01', 'Silence', 'S01', 'scooter', 100, 6, 6, 6, 18000, '#00c7be'],
  ['at-450x', 'Ather', '450X', 'scooter', 90, 6, 7, 6, 12000, '#aeaeb2'],
  ['at-rizta', 'Ather', 'Rizta', 'scooter', 80, 5, 6, 7, 10000, '#f2f2f7'],
  ['ola-s1pro', 'Ola', 'S1 Pro', 'scooter', 120, 7, 6, 6, 12000, '#ff9f0a'],
  ['ola-road', 'Ola', 'Roadster X', 'smoto', 118, 7, 7, 7, 13000, '#2c2c2e'],
  ['rv-rv400', 'Revolt', 'RV400', 'smoto', 85, 6, 7, 7, 11000, '#d0021b'],
  ['tk-kratos', 'Tork', 'Kratos R', 'smoto', 105, 7, 7, 7, 15000, '#ffcc00'],
  ['mt-aera', 'Matter', 'Aera', 'smoto', 105, 7, 6, 7, 16000, '#30d158'],
  ['yd-g5', 'Yadea', 'G5', 'scooter', 55, 4, 7, 6, 8000, '#f2f2f7'],
  ['ktm-sxe3', 'KTM', 'SX-E 3', 'pit', 35, 4, 9, 7, 6000, '#ff6a00'],
  ['hq-ee3', 'Husqvarna', 'EE 3', 'pit', 35, 4, 9, 7, 6000, '#f2f2f7'],
  ['tr-two', 'Torrot', 'Two', 'trial', 30, 3, 10, 7, 4000, '#ff3b30'],
  ['os-20', 'Oset', '20.0 Racing', 'trial', 35, 4, 10, 8, 6000, '#ff9500'],
  ['kb-ranger', 'Kuberg', 'Ranger', 'pit', 45, 5, 9, 7, 5000, '#00a0e9'],
  ['kb-cross', 'Kuberg', 'Cross Hero', 'pit', 45, 5, 9, 7, 5000, '#00a0e9'],
  ['vi-q1', 'Viar', 'Q1', 'scooter', 60, 4, 6, 6, 5000, '#0a84ff'],
  ['vl-401', 'Volta', '401', 'scooter', 60, 4, 6, 6, 5000, '#ffcc00'],
  ['sm-tempur', 'Smoot', 'Tempur', 'moped', 70, 5, 6, 7, 8000, '#3a3a3c'],
  ['pt-fox500', 'Polytron', 'Fox 500', 'scooter', 90, 6, 6, 6, 9000, '#2c2c2e'],
  ['gs-raya', 'Gesits', 'Raya', 'scooter', 70, 5, 6, 6, 7000, '#30d158'],
  ['al-n3', 'Alva', 'N3', 'scooter', 70, 5, 7, 6, 8000, '#ff9f0a'],
  ['un-t1800', 'United', 'T1800', 'scooter', 75, 5, 6, 6, 7000, '#5e5ce6'],
  ['rmx-hover', 'RMX', 'Hover Concept (fiksi)', 'sport', 200, 10, 10, 10, 250000, '#64d2ff'],
  ['rmx-monster', 'RMX', 'Monster Mud (fiksi)', 'utility', 90, 9, 6, 10, 80000, '#34c759'],
  ['rmx-fsp', 'RMX', 'Freestyle Pro (fiksi)', 'light', 110, 9, 11, 9, 60000, '#ff5a1f'],
  ['s73-zx', 'Super73', 'ZX', 'moped', 45, 5, 6, 7, 7000, '#2c2c2e'],
  ['s73-zmiami', 'Super73', 'Z Miami', 'moped', 45, 4, 6, 7, 6000, '#5ac8fa'],
  ['cake-kalkand', 'CAKE', 'Kalk&', 'smoto', 90, 7, 8, 7, 22000, '#e8e4d8'],
  ['ev-6061', 'Evoke', '6061', 'smoto', 230, 10, 6, 8, 60000, '#3a3a3c'],
  ['vg-tsultra', 'Verge', 'TS Ultra', 'smoto', 200, 10, 6, 9, 90000, '#1c1c1e'],
  ['lw-s2mul', 'LiveWire', 'S2 Mulholland', 'smoto', 160, 10, 6, 8, 58000, '#2c2c2e'],
  ['ola-roadpro', 'Ola', 'Roadster Pro', 'sport', 194, 10, 6, 8, 45000, '#ff9f0a'],
  ['uv-f99', 'Ultraviolette', 'F99 (konsep balap)', 'sport', 265, 10, 6, 9, 120000, '#ffcc00'],
  ['tx-ukkos', 'Tromox', 'Ukko S', 'light', 100, 8, 7, 7, 15000, '#2c2c2e'],
  ['ion-m1s', 'ION Mobility', 'M1-S', 'smoto', 95, 6, 6, 7, 14000, '#0a84ff'],
  ['sg-xyber', 'Segway', 'Xyber', 'moped', 45, 5, 6, 7, 8000, '#2f2f2f'],
  ['sg-e300se', 'Segway', 'E300SE', 'scooter', 100, 6, 6, 7, 14000, '#2f2f2f'],
  ['pi-one', 'Piaggio', '1 Active', 'scooter', 60, 4, 7, 6, 9000, '#f2f2f7'],
  ['pe-eludix', 'Peugeot', 'e-Ludix', 'scooter', 45, 4, 7, 6, 7000, '#0a84ff'],
  ['hd-benly', 'Honda', 'Benly e:', 'scooter', 60, 4, 6, 7, 9000, '#d0021b'],
  ['hd-mcompacto', 'Honda', 'Motocompacto', 'scooter', 24, 2, 8, 5, 2500, '#f2f2f7'],
  ['sz-eburgman', 'Suzuki', 'e-Burgman', 'scooter', 60, 4, 6, 7, 10000, '#1f3a93'],
  ['ym-emf', 'Yamaha', 'EMF', 'scooter', 100, 6, 6, 7, 15000, '#2c2c2e'],
  ['tm-muvi', 'Torrot', 'Muvi', 'scooter', 45, 4, 7, 6, 6000, '#30d158'],
  ['hw-ek3', 'Horwin', 'EK3', 'scooter', 90, 6, 6, 6, 12000, '#ff9500'],
  ['niu-ngt', 'NIU', 'NGT', 'scooter', 70, 5, 7, 6, 9000, '#ff3b30'],
  ['pt-foxs', 'Polytron', 'Fox-S', 'scooter', 70, 5, 6, 6, 7000, '#f2f2f7'],
  ['hq-vektorr', 'Husqvarna', 'Vektorr (konsep)', 'scooter', 45, 4, 7, 6, 8000, '#f2f2f7'],
  ['kw-elektrode', 'Kawasaki', 'Elektrode', 'pit', 16, 2, 9, 6, 2000, '#4cd964']
];
const MODELS = RAW.map(r => ({ id: r[0], brand: r[1], model: r[2], name: r[1] + ' ' + r[2], cat: r[3], kmh: r[4], acc: r[5], hand: r[6], grp: r[7], price: r[8], color: r[9] }));
const BRANDS = Array.from(new Set(MODELS.map(m => m.brand)));

const SURF = ['dirt', 'sand', 'mud', 'asphalt', 'snow', 'ice', 'moon', 'grass', 'water', 'oil'];
const SURF_NAME = { dirt: 'Tanah', sand: 'Pasir', mud: 'Lumpur', asphalt: 'Aspal', snow: 'Salju', ice: 'Es', moon: 'Debu bulan', grass: 'Rumput', water: 'Genangan air', oil: 'Tumpahan oli' };
// pengali grip ban per permukaan
const TIRE_GRIP = {
  std:    { dirt: 1, sand: 1, mud: 1, asphalt: 0.95, snow: 1, ice: 1, moon: 1, grass: 1, water: 1, oil: 1 },
  knobby: { dirt: 1.14, sand: 1.06, mud: 1.12, asphalt: 0.88, snow: 1.08, ice: 0.95, moon: 1.08, grass: 1.12, water: 1.05, oil: 1 },
  street: { dirt: 0.88, sand: 0.8, mud: 0.72, asphalt: 1.22, snow: 0.82, ice: 0.85, moon: 0.9, grass: 0.9, water: 0.95, oil: 1.05 },
  paddle: { dirt: 0.95, sand: 1.38, mud: 1.12, asphalt: 0.82, snow: 1.25, ice: 0.9, moon: 1.2, grass: 0.95, water: 1.1, oil: 0.95 },
  mudt:   { dirt: 1.06, sand: 1.02, mud: 1.38, asphalt: 0.85, snow: 1.1, ice: 0.95, moon: 1, grass: 1.08, water: 1.3, oil: 1.05 },
  spike:  { dirt: 1.02, sand: 0.95, mud: 1, asphalt: 0.86, snow: 1.4, ice: 2.4, moon: 1, grass: 1.05, water: 1, oil: 1.3 },
  fat:    { dirt: 1.02, sand: 1.25, mud: 1.1, asphalt: 1.0, snow: 1.2, ice: 0.95, moon: 1.15, grass: 1.05, water: 1.05, oil: 1 }
};
const TIRE_ROLL = { std: 1, knobby: 1, street: 1.1, paddle: 0.45, mudt: 0.75, spike: 1.05, fat: 0.7 };

const PARTS = {
  tire: { name: 'Ban', items: [
    { id: 'std', name: 'Standar', cost: 0, desc: 'Ban bawaan serba bisa.' },
    { id: 'knobby', name: 'Knobby MX', cost: 1500, desc: 'Cengkeram tanah & rumput, kurang di aspal.' },
    { id: 'street', name: 'Street Slick', cost: 1500, desc: 'Raja aspal Jakarta, licin di tanah.' },
    { id: 'paddle', name: 'Paddle Pasir', cost: 2500, desc: 'Untuk pantai, gurun & salju. Pasir tidak menahan laju.' },
    { id: 'mudt', name: 'Mud Terrain', cost: 2500, desc: 'Lumpur & genangan Kalimantan jadi mudah.' },
    { id: 'spike', name: 'Spike Es', cost: 3500, desc: 'Paku baja: es & salju seperti aspal.' },
    { id: 'fat', name: 'Fat Tire', cost: 2000, desc: 'Ban gendut stabil di pasir & salju.' }
  ] },
  susp: { name: 'Suspensi', items: [
    { id: 'std', name: 'Standar', cost: 0, desc: 'Tahan lompatan sedang.', tol: 1, k: 1, hand: 0 },
    { id: 'soft', name: 'Long Travel Soft', cost: 2000, desc: 'Empuk, aman mendarat dari tinggi.', tol: 1.3, k: 0.8, hand: 0.3 },
    { id: 'race', name: 'Race Stiff', cost: 3000, desc: 'Kaku & presisi, lebih cepat di whoops.', tol: 1.15, k: 1.25, hand: 0.6 },
    { id: 'kyb', name: 'Factory A-Kit', cost: 8000, desc: 'Suspensi pabrikan balap. Terbaik di semua kondisi.', tol: 1.5, k: 1.1, hand: 1 }
  ] },
  batt: { name: 'Baterai', items: [
    { id: 'std', name: 'Standar', cost: 0, desc: 'Kapasitas pabrik.', cap: 1, acc: 1 },
    { id: 'ext', name: 'Extended Range', cost: 2500, desc: 'Turbo lebih lama habis.', cap: 1.6, acc: 0.98 },
    { id: 'hd', name: 'High Discharge', cost: 3500, desc: 'Arus besar, tarikan lebih galak.', cap: 0.9, acc: 1.12 },
    { id: 'gph', name: 'Graphene Pro', cost: 9000, desc: 'Kapasitas besar sekaligus bertenaga.', cap: 1.7, acc: 1.12 }
  ] },
  ctrl: { name: 'Kontroler', items: [
    { id: 'stock', name: 'Stock', cost: 0, desc: 'Kontroler bawaan.', v: 1, a: 1 },
    { id: 'sport', name: 'Sport Tune', cost: 3000, desc: '+5% top speed, +8% akselerasi.', v: 1.05, a: 1.08 },
    { id: 'race', name: 'Race Controller', cost: 7000, desc: '+10% top speed, +15% akselerasi.', v: 1.1, a: 1.15 },
    { id: 'hyper', name: 'Hyper 100A', cost: 15000, desc: '+15% top speed, +22% akselerasi.', v: 1.15, a: 1.22 }
  ] },
  gear: { name: 'Gir (Sprocket)', items: [
    { id: 'std', name: 'Standar', cost: 0, desc: 'Seimbang.', v: 1, a: 1 },
    { id: 'short', name: 'Gir Pendek', cost: 800, desc: 'Akselerasi +12%, top speed -7%.', v: 0.93, a: 1.12 },
    { id: 'long', name: 'Gir Panjang', cost: 800, desc: 'Top speed +8%, akselerasi -8%.', v: 1.08, a: 0.92 }
  ] },
  brake: { name: 'Rem', items: [
    { id: 'std', name: 'Standar', cost: 0, desc: 'Rem bawaan.', b: 1 },
    { id: 'p4', name: 'Kaliper 4-Piston', cost: 1800, desc: 'Pengereman +35%. Stoppie lebih mudah.', b: 1.35 }
  ] },
  motor: { name: 'Motor Penggerak', items: [
    { id: 'stock', name: 'Stock', cost: 0, desc: 'Motor bawaan pabrik.', a: 1, v: 1 },
    { id: 'mid', name: 'Mid-Drive Sport', cost: 4000, desc: 'Torsi lebih besar: akselerasi +10%.', a: 1.1, v: 1 },
    { id: 'axial', name: 'Axial Flux', cost: 12000, desc: 'Ringan & padat: akselerasi +14%, top speed +6%.', a: 1.14, v: 1.06 },
    { id: 'dual', name: 'Dual Motor 2WD', cost: 15000, desc: 'Roda depan ikut menarik. Raja lumpur, pasir & tanjakan.', a: 1.05, v: 1, drive2: true }
  ] },
  frame: { name: 'Rangka', items: [
    { id: 'steel', name: 'Baja', cost: 0, desc: 'Rangka standar.', a: 1, hand: 0, tol: 0 },
    { id: 'alu', name: 'Aluminium', cost: 3000, desc: 'Lebih ringan: akselerasi +4%, handling +.', a: 1.04, hand: 0.4, tol: 0 },
    { id: 'carbon', name: 'Carbon Fiber', cost: 9000, desc: 'Sangat ringan: akselerasi +7%, handling ++.', a: 1.07, hand: 0.8, tol: 0 },
    { id: 'titan', name: 'Titanium', cost: 14000, desc: 'Ringan & kuat: akselerasi +6%, pendaratan lebih aman.', a: 1.06, hand: 0.6, tol: 0.15 }
  ] },
  aero: { name: 'Aerodinamika', items: [
    { id: 'none', name: 'Tanpa', cost: 0, desc: 'Tanpa paket aero.', v: 1, drag: 1 },
    { id: 'wing', name: 'Winglet', cost: 2500, desc: 'Sayap kecil: hambatan angin -10%.', v: 1.02, drag: 0.9 },
    { id: 'fairing', name: 'Full Fairing Kit', cost: 6000, desc: 'Hambatan angin -22%, top speed +5%.', v: 1.05, drag: 0.78 }
  ] },
  gyro: { name: 'Stabilizer Gyro', items: [
    { id: 'none', name: 'Tanpa', cost: 0, desc: 'Kendali udara standar.', air: 0, damp: 1 },
    { id: 'gyro', name: 'Gyro Stabilizer', cost: 5000, desc: 'Putaran di udara lebih kuat & stabil.', air: 1.2, damp: 1.3 },
    { id: 'agyro', name: 'Active Gyro Pro', cost: 12000, desc: 'Backflip super cepat, mendarat lebih mudah.', air: 2.4, damp: 1.6 }
  ] },
  chip: { name: 'Mode ECU', items: [
    { id: 'std', name: 'Standar', cost: 0, desc: 'Peta tenaga pabrik.', v: 1, a: 1, drain: 1, regen: 1 },
    { id: 'eco', name: 'Eco', cost: 1500, desc: 'Turbo terisi 60% lebih cepat dari trik.', v: 0.98, a: 0.97, drain: 0.85, regen: 1.6 },
    { id: 'sport', name: 'Sport+', cost: 4000, desc: 'Top speed +4%, akselerasi +6%.', v: 1.04, a: 1.06, drain: 1.1, regen: 1 },
    { id: 'ludicrous', name: 'Ludicrous', cost: 16000, desc: 'Top speed +9%, akselerasi +14%, turbo boros.', v: 1.09, a: 1.14, drain: 1.5, regen: 0.9 }
  ] },
  regen: { name: 'Rem Regeneratif', items: [
    { id: 'none', name: 'Tanpa', cost: 0, desc: 'Pengereman biasa.', rg: 0 },
    { id: 'l1', name: 'Regen L1', cost: 2500, desc: 'Mengerem mengisi energi turbo.', rg: 1 },
    { id: 'l2', name: 'Regen L2', cost: 6000, desc: 'Isi turbo 2x lebih cepat saat mengerem.', rg: 2 }
  ] },
  booster: { name: 'Booster Turbo', items: [
    { id: 'none', name: 'Standar', cost: 0, desc: 'Turbo standar.', pow: 1 },
    { id: 'cap', name: 'Supercapacitor', cost: 7000, desc: 'Ledakan turbo 25% lebih kuat.', pow: 1.25 },
    { id: 'plasma', name: 'Plasma Boost (fiksi)', cost: 20000, desc: 'Turbo 50% lebih kuat + api plasma biru.', pow: 1.5 }
  ] },
  sound: { name: 'Suara Mesin', items: [
    { id: 'electric', name: 'Elektrik', cost: 0, desc: 'Dengung motor listrik asli.' },
    { id: 'scifi', name: 'Futuristik', cost: 1500, desc: 'Suara pesawat luar angkasa.' },
    { id: 'twostroke', name: 'Brap 2-Tak', cost: 1500, desc: 'Suara trail bensin klasik.' },
    { id: 'vtwin', name: 'V-Twin', cost: 2000, desc: 'Suara moge berat.' },
    { id: 'turbine', name: 'Turbin Jet', cost: 3000, desc: 'Desing turbin jet.' },
    { id: 'rendy', name: 'Rendy Signature', cost: 50000, desc: 'Suara khas Rendy Moto: dengung listrik ganda + gemuruh.' }
  ] },
  rim: { name: 'Velg', items: [
    { id: 'spoke', name: 'Jari-jari', cost: 0, desc: 'Velg jari-jari klasik.' },
    { id: 'gold', name: 'Jari-jari Emas', cost: 600, desc: 'Velg anodize emas.' },
    { id: 'mag', name: 'Mag Racing', cost: 900, desc: 'Velg palang balap.' },
    { id: 'carbon', name: 'Carbon', cost: 2500, desc: 'Velg serat karbon, 5 palang.' },
    { id: 'led', name: 'LED Glow', cost: 3500, desc: 'Velg menyala neon (warna Aksen).' }
  ] }
};
const EXTRAS = [
  { id: 'scrape', name: 'Scrape Bar', cost: 2000, desc: 'Percikan api saat wheelie tinggi + menahan motor terjungkal.' },
  { id: 'hguard', name: 'Handguard', cost: 600, desc: 'Pelindung tangan berwarna.' },
  { id: 'lightbar', name: 'LED Lightbar', cost: 1500, desc: 'Lampu depan super terang di malam hari.' },
  { id: 'bash', name: 'Bash Plate', cost: 1200, desc: 'Pelindung baterai. Pendaratan keras sedikit lebih aman.' },
  { id: 'flag', name: 'Bendera Whip', cost: 500, desc: 'Tiang bendera berkibar di belakang.' },
  { id: 'neon', name: 'Neon Underglow', cost: 2500, desc: 'Lampu neon di bawah motor.' },
  { id: 'rack', name: 'Rak Belakang', cost: 700, desc: 'Rak besi + kotak.' },
  { id: 'plate', name: 'Papan Nomor', cost: 300, desc: 'Nomor start di samping motor.' },
  { id: 'magnet', name: 'Magnet Koin', cost: 4000, desc: 'Menarik koin & baterai di lintasan dari jauh.' },
  { id: 'airbag', name: 'Rompi Airbag', cost: 3000, desc: 'Bangkit lebih cepat setelah jatuh.' },
  { id: 'trail', name: 'Jejak Cahaya', cost: 2500, desc: 'Garis cahaya neon di belakang motor.' },
  { id: 'rocket', name: 'Roket Kembar', cost: 8000, desc: 'Dua roket: api saat turbo & turbo +15%.' },
  { id: 'wings', name: 'Sayap Stunt', cost: 3500, desc: 'Sayap kecil: melayang sedikit lebih lama.' }
];
const DECALS = [['rendy', 'Rendy Signature'], ['none', 'Polos'], ['stripes', 'Racing Stripe'], ['flames', 'Api'], ['camo', 'Loreng'], ['checker', 'Catur'], ['bolt', 'Petir'], ['split', 'Dua Warna'], ['batik', 'Batik Parang']];
const FORKS = [['gold', '#d4a017'], ['black', '#2a2a2a'], ['chrome', '#d9dde2'], ['blue', '#1e6fd9'], ['red', '#d0021b'], ['orange', '#ff7a00']];
const PALETTE = ['#ff3b30', '#ff6a00', '#ff9500', '#ffcc00', '#d4e157', '#34c759', '#00a86b', '#00c7be', '#64d2ff', '#0a84ff', '#1f3a93', '#5e5ce6', '#bf5af2', '#ff2d55', '#ff8fab', '#8d6e63', '#f2f2f7', '#aeaeb2', '#636366', '#2c2c2e', '#111111'];

function stockTire(cat) { return cat === 'smoto' || cat === 'scooter' || cat === 'sport' ? 'street' : cat === 'moped' ? 'fat' : 'std'; }
function defaultBuild(m) {
  if (m.cat === 'rendy') return { tire: 'knobby', susp: 'kyb', batt: 'gph', ctrl: 'hyper', gear: 'std', brake: 'p4', motor: 'dual', frame: 'carbon', aero: 'wing', gyro: 'agyro', chip: 'std', regen: 'l2', booster: 'plasma', sound: 'rendy', rim: 'led',
    extras: { scrape: true, plate: true, hguard: true, lightbar: true, neon: true, trail: true, magnet: true, airbag: true },
    paint: { body: '#0b0b0d', accent: '#ffc400', frame: '#ffc400', rim: '#ffc400', seat: '#1a1a1a', fork: 'gold', jersey: '#0b0b0d', pants: '#1a1a1a', helmet: '#ffc400' }, decal: 'rendy', number: 1 };
  return {
    tire: stockTire(m.cat), susp: 'std', batt: 'std', ctrl: 'stock', gear: 'std', brake: 'std', motor: 'stock', frame: 'steel', aero: 'none', gyro: 'none', chip: 'std', regen: 'none', booster: 'none', sound: 'electric', rim: m.cat === 'scooter' || m.cat === 'sport' || m.cat === 'smoto' ? 'mag' : 'spoke',
    extras: { scrape: false, plate: true },
    paint: { body: m.color, accent: '#ffffff', frame: '#b8bec5', rim: '#9aa0a6', seat: '#111111', fork: 'gold', jersey: m.color, pants: '#22252b', helmet: m.color },
    decal: 'stripes', number: 7
  };
}
function partItem(slot, id) { const it = PARTS[slot].items; return it.find(x => x.id === id) || it[0]; }
function buildSpec(modelId, build) {
  const m = MODELS.find(x => x.id === modelId) || MODELS[2];
  const b = Object.assign(defaultBuild(m), build || {});
  b.extras = Object.assign({}, defaultBuild(m).extras, (build && build.extras) || {});
  b.paint = Object.assign({}, defaultBuild(m).paint, (build && build.paint) || {});
  const su = partItem('susp', b.susp), ba = partItem('batt', b.batt), ct = partItem('ctrl', b.ctrl), ge = partItem('gear', b.gear), br = partItem('brake', b.brake);
  const cat = m.cat;
  let vmax = m.kmh / 3.6 * ct.v * ge.v;
  let accel = (5.6 + m.acc * 0.72) * ba.acc * ct.a * ge.a;
  let leanAir = 6.4 + m.hand * 0.45 + su.hand * 0.4;
  let leanG = 5.6 + m.hand * 0.14;
  if (cat === 'trial') { leanG += 0.8; leanAir += 0.4; }
  if (cat === 'scooter' || cat === 'sport') { leanAir -= 1.2; }
  const mo = partItem('motor', b.motor), fr = partItem('frame', b.frame), ae = partItem('aero', b.aero), gy = partItem('gyro', b.gyro), ch = partItem('chip', b.chip), rg = partItem('regen', b.regen), bo = partItem('booster', b.booster);
  vmax *= mo.v * ae.v * ch.v; accel *= mo.a * fr.a * ch.a; leanAir += fr.hand + gy.air; leanG += fr.hand * 0.3;
  const RM = cat === 'rendy';
  if (RM) { vmax *= 1.06; accel *= 1.1; leanAir += 1.2; }
  return {
    drag: ae.drag * (RM ? 0.85 : 1), airDamp: gy.damp, turboDrain: ch.drain, turboRegen: ch.regen, brakeRegen: rg.rg, turboPow: bo.pow * (b.extras.rocket ? 1.15 : 1) * (RM ? 1.2 : 1),
    magnet: !!b.extras.magnet || RM, airbag: !!b.extras.airbag || RM, special: RM, lift: b.extras.wings ? 0.9 : 0, sound: b.sound || 'electric',
    id: m.id, name: m.name, brand: m.brand, model: m.model, cat, price: m.price, color: b.paint.body,
    vmax, accel, brake: (8 + m.acc * 0.4) * br.b, leanAir, leanG, grip: 0.92 + m.grp * 0.025 + (RM ? 0.05 : 0),
    tire: b.tire, turboCap: ba.cap, suspTol: su.tol + fr.tol + (b.extras.bash ? 0.1 : 0) + (RM ? 0.4 : 0), suspK: su.k, drive2: cat === 'utility' || !!mo.drive2,
    scrape: !!b.extras.scrape, build: b, kmh: Math.round(vmax * 3.6)
  };
}
const api = { CATS, MODELS, BRANDS, SURF, SURF_NAME, TIRE_GRIP, TIRE_ROLL, PARTS, EXTRAS, DECALS, FORKS, PALETTE, defaultBuild, buildSpec, partItem };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameData = api;
})(typeof window !== 'undefined' ? window : globalThis);
