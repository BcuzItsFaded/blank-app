// Single source of truth for the timeline (seconds). Picture, sound and subtitles all read this.
export const DUR = 194;
// narration starts: id → t (durations come from voices/dur.json)
export const VO = [
  ['L01', 6.0], ['L02', 13.4], ['L03', 22.6], ['L04', 28.6], ['L05', 32.8],
  ['L06', 38.0], ['L07', 47.5], ['L08', 54.8], ['L09', 64.7],
  ['L10', 76.6], ['L11', 86.4], ['L12', 91.0], ['L13', 99.8], ['L14', 102.4], ['L15', 113.6],
  ['L16', 122.4], ['L17', 133.0], ['L18', 139.0], ['L19', 156.4], ['L20', 167.0]
].map(([id, t]) => ({ id, t }));
export const T = {
  sheetUp: 5.4,                           // title sheet peels up, town appears
  knock: [82.9, 83.5, 84.1],              // three soft taps; then silence until L11
  dimL: 91.8, dimR: 93.6, dimDoor: 95.0,   // the Ortega windows go dark one by one (L12)
  neighbors: [95.2, 96.4, 97.4],          // neighbours' lights come on (911 calls)
  nine: 100.0,                            // nine blossoms light, one per 0.22 s
  peel: 112.6,                            // black sheet peels away: the house
  fire: 114.0, fireOut: 124.0,
  sirens: [114.8, 123.5],
  dark2: 130.0,                           // distant window goes out
  plane: 134.0,
  dawn: 156.0,
  knock2: [178.2, 178.8, 179.4], bell: 181.0, refold: [186.0, 188.5], lamp: 190.0
};
export const SC = [   // scene table [start, end, name]
  [0, 5.8, 'title'], [5.8, 38, 'town'], [38, 76, 'objects'], [76, 99.5, 'street'], [99.5, 113, 'nine'], [113, 122.4, 'fire'],
  [122.4, 133, 'window'], [133, 138.8, 'ticket'], [138.8, 156, 'count'], [156, 177.8, 'dawn'], [177.8, 186, 'knock'], [186, DUR, 'refold']
];
