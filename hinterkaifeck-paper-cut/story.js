// Single source of truth for the timeline (seconds): picture, sound and subtitles all read this.
export const DUR = 129;
export const VO = [['L01', .8], ['L02', 7.0], ['L03', 11.4], ['L04', 20.7], ['L05', 28.5], ['L06', 37.2], ['L07', 44.5], ['L08', 49.4], ['L09', 58.3], ['L10', 70.4], ['L11', 73.6], ['L12', 81.8], ['L13', 87.6], ['L14', 96.3], ['L15', 102.2], ['L16', 117.2], ['L17', 124.0]].map(([id, t]) => ({ id, t }));
export const T = {
  prints: 1.3, none: 5.4, creak: [7.8, 9.0, 10.1], ger: 12.8, y1922: 14.0, days: 16.4,
  andreas: 21.4, sign: 23.0, q: 25.0,
  news: 29.2, key: 31.6, keyGone: 33.4, noise: 34.8,
  maid: 38.0, haunted: 41.2,
  ghostGone: 45.2, eyes: 47.2, inside: 48.2,
  mar: 50.0, noone: 54.6,
  normal: 59.0, smoke: 62.4, fed: 65.6, still: 68.2, dark: 70.8,
  days2: 74.0, neigh: 75.6, door: 79.4,
  six: 82.0, candles: [82.2, 82.5, 82.8, 83.1, 83.4], maidC: 84.4, snuff: [85.4, 85.7, 86.0, 86.3, 86.6, 86.9],
  susp: 88.0, mot: 90.2, stamp: 93.8,
  hundred: 97.0, unsolved: 99.4,
  stranger: 102.6, cross: 106.2,
  reveal: 107.8, already: 109.2, listen: 112.0, learn: 113.8, wait: 115.5,
  hatch: 118.0, eyes2: 124.1, black: 127.4
};
export const SC = [
  [0, 7.0, 'field', 'cut'], [7.0, 20.7, 'attic', 'slide'], [20.7, 28.5, 'gruber', 'slide'], [28.5, 37.2, 'clues', 'slide'], [37.2, 44.5, 'maid', 'slide'], [44.5, 49.4, 'inside', 'slide'],
  [49.4, 58.3, 'march', 'cut'], [58.3, 70.4, 'normal', 'cut'], [70.4, 73.6, 'dead', 'cut'], [73.6, 81.8, 'neigh', 'slide'], [81.8, 87.6, 'six', 'cut'], [87.6, 96.3, 'unsolved', 'slide'],
  [96.3, 102.2, 'century', 'slide'], [102.2, 107.4, 'stranger', 'slide'], [107.4, 117.2, 'hiding', 'cut'], [117.2, DUR, 'ceiling', 'cut']
];
