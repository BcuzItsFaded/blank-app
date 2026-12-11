// Single source of truth for the timeline (seconds): picture, sound and subtitles all read this.
export const DUR = 147;
export const VO = [
  ['L01', 3.8], ['L02', 16.8], ['L03', 23.6], ['L04', 35.4], ['L05', 41.4], ['L06', 46.8], ['L07', 53.6], ['L08', 59.2], ['L09', 69.2], ['L10', 74.2],
  ['L11', 82.4], ['L12', 91.0], ['L13', 99.2], ['L14', 109.8], ['L15', 113.2], ['L16', 118.8], ['L17', 125.8], ['L18', 129.6], ['L19', 134.8], ['L20', 137.8]
].map(([id, t]) => ({ id, t }));
export const T = {
  steps: [5.2, 6.4, 7.6, 8.6, 9.5, 10.3], shadow: 8.0, wake: 12.0,
  pop: 19.6, tagHorns: 28.2, tagFur: 30.4, tagHoof: 32.4, tagTongue: 33.6,
  strike: 38.4, props: [41.9, 43.3, 44.7], sackDrop: 51.2, hellOn: 50.0,
  bell: 55.0, nacht: [54.6, 55.0, 55.4], masks: [59.8, 60.8, 61.8], maskOn: 65.4,
  paradeIn: 69.4, ring: 77.0, solar: 84.0, qmark: 88.2, together: 91.2, coal: 104.4, grab: 107.0, stamp: 115.7,
  chains: [118.9, 120.6, 122.2, 123.8], doorOpen: 125.9, doorFull: 128.6, silhouette: 129.8, sit: 134.9, eyes: 139.2, black: 145.2
};
export const SC = [   // [t0, t1, scene, transition]
  [0, 3.5, 'title', 'cut'], [3.5, 16.6, 'bedroom1', 'peel'], [16.6, 35.2, 'specimen', 'slide'], [35.2, 41.2, 'versus', 'slide'], [41.2, 46.6, 'props', 'slide'],
  [46.6, 53.4, 'sack', 'slide'], [53.4, 59.0, 'calendar', 'slide'], [59.0, 69.0, 'masks', 'slide'], [69.0, 82.2, 'parade', 'peel'], [82.2, 91.0, 'origins', 'slide'],
  [91.0, 99.0, 'together', 'slide'], [99.0, 109.6, 'coal', 'slide'], [109.6, 113.0, 'today', 'slide'], [113.0, 118.6, 'folklore', 'slide'],
  [118.6, 125.6, 'hallway', 'peel'], [125.6, 129.4, 'door', 'cut'], [129.4, 134.6, 'silhouette', 'cut'], [134.6, 137.6, 'sitUp', 'cut'], [137.6, DUR, 'ending', 'cut']
];
