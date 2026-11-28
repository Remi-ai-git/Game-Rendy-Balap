/* ---------- kanvas ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let DPR = 1, W = 0, H = 0;
function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = cv.width = Math.round(innerWidth * DPR); H = cv.height = Math.round(innerHeight * DPR); }
addEventListener('resize', resize); resize();

