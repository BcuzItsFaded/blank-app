// Single source of truth for the timeline (seconds): picture, sound and subtitles all read this.
export const DUR = 118;
export const VO = [['N01', 1.0], ['N02', 9.6], ['N03', 19.0], ['N04', 29.0], ['N05', 32.0], ['N06', 38.6], ['N07', 47.2], ['N08', 57.0], ['N09', 60.8], ['N10', 75.4], ['N11', 84.2], ['N12', 97.6]].map(([id, t]) => ({ id, t }));
export const T = {
  title: .3, offTrail: 3.6, riverbend: 5.4, notAlone: 7.2, eyes: 7.6,
  folk: 10.2, chan: 12.2, mischief: 13.6, earth: 15.2, forests: 16.2, flowing: 17.2,
  child: 20.0, quick: 22.0, meet: 25.0,
  guard: 29.4, trees: 34.4, wild: 35.0, crops: 35.7, water: 36.5,
  rain: 40.2, earthG: 42.0, tend: 44.4,
  reward: 47.6, bloom: 49.6, careless: 51.0, gust: 52.6, twig: 55.4,
  trick: 57.4, wander: 61.2, hide: 66.4, echo: 68.2, twist: 70.0, lost: 72.4,
  flip: 76.4, flipBack: 83.6,
  charm: 86.0, inside: 91.2, astray: 94.4,
  campfire: 99.0, attention: 102.6, humble: 104.2, respect: 105.8, end: 110.0, fade: 112.0
};
export const SC = [
  [0, 9.6, 'trail', 'cut'], [9.6, 19.0, 'river', 'fade'], [19.0, 29.0, 'spirits', 'fade'], [29.0, 38.6, 'guardians', 'fade'], [38.6, 47.2, 'deities', 'fade'], [47.2, 57.0, 'care', 'fade'],
  [57.0, 75.4, 'trick', 'fade'], [75.4, 84.2, 'upside', 'cut'], [84.2, 97.6, 'charm', 'fade'], [97.6, DUR, 'close', 'fade']
];
