/** How deep the seabed lies. */
export const BED = -46.8;
/** The sheet of sand: its size, how many squares it's cut into, and how far back its middle is. */
export const SAND = { wide: 144, deep: 72, across: 112, back: 60, z: -14 };

/** The octopus's patch, and how much room its arms need. */
export const DEN = { x: -4.6, z: 3.4, room: 2.7 };

const rolling = (x: number, z: number) => BED + 0.55 * Math.sin(x * 0.33 + 0.4) + 0.45 * Math.sin(z * 0.41 + x * 0.17) + 0.2 * Math.sin(x * 0.9 - z * 0.7);

/** Height of the sand as it's drawn: flat triangles between the corners, so nothing sinks in where they cut across a hollow. */
export function seabed(x: number, z: number) {
  const [w, d] = [SAND.wide / SAND.across, SAND.deep / SAND.back];
  const [left, far] = [-SAND.wide / 2, SAND.z - SAND.deep / 2];
  const [i, j] = [Math.floor((x - left) / w), Math.floor((z - far) / d)];
  const [u, v] = [(x - left) / w - i, (z - far) / d - j];
  const corner = (a: number, b: number) => rolling(left + (i + a) * w, far + (j + b) * d);
  const [right, near] = [corner(1, 0), corner(0, 1)];
  if (u + v <= 1) {
    const h = corner(0, 0);
    return h + u * (right - h) + v * (near - h);
  }
  const h = corner(1, 1);
  return h + (1 - u) * (near - h) + (1 - v) * (right - h);
}
