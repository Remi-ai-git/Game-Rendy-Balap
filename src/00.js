
const C = window.GameCore, D = window.GameData, TAU = Math.PI * 2, clamp = C.clamp;
const PLAYERS = null; // (diganti roster)
const COLORS = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff2d55', '#f2f2f7', '#2c2c2e'];
const LAPS = [1, 2, 3, 5, 7, 10];
const DIFFS = ['Mudah', 'Sedang', 'Sulit'];
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));

