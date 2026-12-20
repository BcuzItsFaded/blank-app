// Single source of truth for the timeline (seconds): picture, sound and subtitles all read this.
export const DUR = 118;
export const VO = [['L01', 2.4], ['L02', 15.6], ['L03', 26.2], ['L04', 30.2], ['L05', 48.0], ['L06', 83.0], ['L07', 105.6]].map(([id, t]) => ({ id, t }));
export const T = {
  title: .4, third: 5.2, land: 8.4, nob: 11.6, punct: 12.4, mIn: 11.8, kneel: 14.0, screech: 21.0, snap: 21.7,
  gunUp: 25.6, eyes: 36.0, spines: 40.5, hiss: 58.5, dart: 58.7, vanish: 60.6, search: 61.5,
  back: 70.2, thud: 78.5, aimUp: 79.2, swingToTruck: 84.6, fumble: 86.0, whip: 95.2, onHood: 100.4,
  lunge: 105.0, bang: 107.4, gurgle: 109.6, dead: 113.6
};
export const SC = [[0, 8.4, 'grass'], [8.4, 25, 'goat'], [25, 70, 'mesq'], [70, 84.6, 'barn'], [84.6, DUR, 'truck']];
