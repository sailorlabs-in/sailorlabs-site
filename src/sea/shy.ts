/** How far off the pointer still bothers a fish, how hard it pushes, and how a fish drifts back. */
const NEAR = 0.35;
const PUSH = 15;
const HOME = 2.6;
const DRAG = 3.1;
const FASTEST = 5;
/** How hard they turn away from the submarine. */
const SWERVE = 60;

interface Watch {
  eye: { x: number; y: number; z: number };
  /** Where the pointer looks, and how alarming it is. */
  scare: { x: number; y: number; z: number; w: number };
  /** The submarine, which everybody steers round. */
  boat: { x: number; y: number; z: number } | null;
}

/**
 * Fish that keep away from the pointer. Each has a speed of its own, so it gathers pace, swerves
 * and drifts home. It never turns up somewhere else from one frame to the next.
 * `room` is how far its middle keeps from the submarine's. Not everybody minds the pointer.
 */
export function createShy(count: number, room: number, bold = false) {
  /** How far each one has strayed from its place in the school, and how fast it's moving there. */
  const strayed = new Float32Array(count * 3);
  const rush = new Float32Array(count * 3);
  // Some are jumpier than others, so a school opens up instead of moving as one piece.
  const nerve = Float32Array.from({ length: count }, (_, i) => 0.7 + 0.6 * ((i * 0.618) % 1));

  return {
    strayed,
    rush,
    calm() {
      strayed.fill(0);
      rush.fill(0);
    },
    /** `home` gives the place in the school of each fish, written into the array it's handed. */
    step(dt: number, { eye, scare, boat }: Watch, home: (i: number, into: number[]) => void) {
      const steps = Math.max(1, Math.ceil(dt / 0.02));
      const h = dt / steps;
      const at = [0, 0, 0];
      for (let i = 0; i < count; i++) {
        const k = i * 3;
        home(i, at);
        for (let s = 0; s < steps; s++) {
          // From the nearest point on the line you're looking along, to the fish.
          let x = at[0] + strayed[k] - eye.x;
          let y = at[1] + strayed[k + 1] - eye.y;
          let z = at[2] + strayed[k + 2] - eye.z;
          const along = Math.max(0, x * scare.x + y * scare.y + z * scare.z);
          x -= scare.x * along;
          y -= scare.y * along;
          z -= scare.z * along;
          const d2 = x * x + y * y + z * z;
          // Nothing right on the line, where there's no telling which way is away.
          const push = bold ? 0 : (PUSH * nerve[i] * scare.w * Math.exp(-d2 * NEAR)) / Math.sqrt(d2 + 0.16);
          // Steer round the submarine, harder the nearer it gets.
          let [ax, ay, az] = [0, 0, 0];
          if (boat) {
            const [bx, by, bz] = [at[0] + strayed[k] - boat.x, at[1] + strayed[k + 1] - boat.y, at[2] + strayed[k + 2] - boat.z];
            const far = Math.hypot(bx, by, bz);
            if (far < room) {
              const steer = (SWERVE * (1 - far / room)) / (far + 0.05);
              [ax, ay, az] = [bx * steer, by * steer, bz * steer];
            }
          }
          rush[k] += h * (ax + x * push - HOME * strayed[k] - DRAG * rush[k]);
          rush[k + 1] += h * (ay + y * push - HOME * strayed[k + 1] - DRAG * rush[k + 1]);
          rush[k + 2] += h * (az + z * push - HOME * strayed[k + 2] - DRAG * rush[k + 2]);
          const pace = Math.hypot(rush[k], rush[k + 1], rush[k + 2]);
          const held = pace > FASTEST ? FASTEST / pace : 1;
          for (let axis = 0; axis < 3; axis++) {
            rush[k + axis] *= held;
            strayed[k + axis] += h * rush[k + axis];
          }
        }
        // The submarine can be faster than any fish. Then it shoulders them aside.
        if (boat) {
          const [bx, by, bz] = [at[0] + strayed[k] - boat.x, at[1] + strayed[k + 1] - boat.y, at[2] + strayed[k + 2] - boat.z];
          const far = Math.hypot(bx, by, bz);
          const least = room * 0.7;
          if (far < least) {
            const out = far > 0.001 ? (least - far) / far : 0;
            strayed[k] += far > 0.001 ? bx * out : 0;
            strayed[k + 1] += far > 0.001 ? by * out : least;
            strayed[k + 2] += far > 0.001 ? bz * out : 0;
          }
        }
      }
    },
  };
}
