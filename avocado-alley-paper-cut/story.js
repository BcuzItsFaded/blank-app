// Single source of truth for the timeline (seconds): picture, sound and subtitles all read this.
export const DUR = 116;
export const VO = [['N01', 1.2], ['N02', 12.3], ['N03', 20.3], ['N04', 24.5], ['N05', 35.4], ['N06', 42.2], ['N07', 51.2], ['N08', 59.8], ['N09', 69.2], ['N10', 79.2], ['N11', 85.4], ['N12', 89.6], ['N13', 94.0], ['N14', 104.4]].map(([id, t]) => ({ id, t }));
export const T = {
  coy: 2.4, wide: 7.2,
  card: 12.5, stampC: 13.6, tagAve: 15.0, tagCol: 17.4, dark: 19.4,
  midnight: 20.6, local: 21.6, alone: 22.6,
  niche: 25.2, legend: 28.4, crime: 32.6,
  thirties: 36.0, revol: 38.6,
  officer: 43.4, walks: 47.4,
  boy: 52.0, medalsGleam: 55.0, play: 57.6,
  snap: 60.6, tree: 63.4, out: 64.6, ball: 66.0,
  oneV: 69.8, candles: [72.0, 73.2, 74.4, 75.6, 76.8],
  anotherV: 79.6, sway: 81.0,
  never: 86.0, laugh: [86.4, 87.4, 88.2],
  today: 90.0, still: 91.6, linger: 94.4, pace: 98.0, whispers: 100.4,
  pull: 104.6, fade: 111.6
};
export const SC = [
  [0, 12.3, 'alley', 'cut'], [12.3, 20.3, 'postcard', 'fade'], [20.3, 24.5, 'midnight', 'cut'], [24.5, 35.2, 'shrine', 'fade'], [35.2, 42.0, 'archive', 'fade'], [42.0, 51.0, 'medals', 'fade'],
  [51.0, 59.6, 'boy', 'fade'], [59.6, 69.0, 'shadow', 'cut'], [69.0, 79.0, 'altar', 'fade'], [79.0, 85.2, 'tree', 'fade'], [85.2, 89.4, 'whisper', 'cut'], [89.4, 104.2, 'today', 'fade'], [104.2, DUR, 'pullback', 'fade']
];
