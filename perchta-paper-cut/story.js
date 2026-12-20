// Single source of truth for the timeline (seconds): picture, sound and subtitles all read this.
export const DUR = 117.5;
export const VO = [
  ['L01', 3.8], ['L02', 13.6], ['L03', 23.4], ['L04', 36.2], ['L05', 42.8], ['L06', 53.8], ['L07', 70.4], ['L08', 78.4], ['L09', 85.0], ['L10', 102.0], ['L11', 109.5]
].map(([id, t]) => ({ id, t }));
export const T = {
  creak: 5.6, aus: 15.6, bav: 17.0, coal: 19.2, name: 20.6,
  chimney: 24.2, moons: 29.0, hunched: 31.4, ragged: 32.6, human: 34.0, swan: 35.0,
  peerIn: 37.0, work: 40.4, loaves: [46.4, 47.4, 48.4, 49.4], loom: 50.8,
  noIdle: 55.0, thread: 59.4, chore: 62.1, table: 64.0, porridge: 66.6,
  spotless: 71.0, spindle: 72.4, coin: 74.0, wool: 80.0, bowl: 81.8, dim: 83.6,
  open: 86.4, foot: 89.0, knife: 90.4, raise: 92.2, knifeTag: 94.4, straw: 96.0, stones: 97.4, snap: 99.6,
  dec24: 104.2, figure: 106.8, tally: [110.4, 111.1, 111.8, 112.5, 113.2], slash: 113.8, windowOff: 114.8, black: 116.2
};
export const SC = [   // [t0, t1, scene, transition]
  [0, 3.5, 'title', 'cut'], [3.5, 13.0, 'frost', 'peel'], [13.0, 23.0, 'village', 'slide'], [23.0, 36.0, 'trail', 'slide'], [36.0, 42.0, 'peer', 'slide'],
  [42.0, 53.4, 'winter', 'slide'], [53.4, 70.0, 'rules', 'slide'], [70.0, 78.0, 'shoe', 'slide'], [78.0, 84.7, 'lazy', 'slide'],
  [84.7, 94.3, 'bed', 'cut'], [94.3, 99.4, 'stuff', 'cut'], [99.4, 102.0, 'candle', 'cut'], [102.0, 109.0, 'sink', 'slide'], [109.0, DUR, 'count', 'cut']
];
