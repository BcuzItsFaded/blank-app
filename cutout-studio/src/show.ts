/** The show's name. It appears on the shop sign, the shop window and the title screen. */
export const SHOW = {
  first: "BARELY", second: "BARBERS",
  /** title screen lettering: size and centre of each word, and where the scissors sit between them */
  wide: { first: { x: -515, size: 200 }, second: { x: 425, size: 200 }, scissors: -95 },
  tall: { first: { size: 270 }, second: { size: 228 } },
};
export const SHOW_NAME = `${SHOW.first} ${SHOW.second}`;
