import { Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, type PerspectiveCamera, PlaneGeometry, type Scene, ShaderMaterial, SRGBColorSpace, type Texture, TextureLoader, Vector2, Vector3, Vector4, type WebGLRenderer } from 'three';
import { barycentric } from './bary';
import { type Charm, createCharm } from './charms';
import { createFlask, FLASK_ROOM } from './flask';
import type { Moment, Shared } from './moment';
import { pleat, PLEATS, TOKENS, type Token } from './paper';
import { BEATS, beatAt } from './scroll';
import { sheetFragment, sheetVertex, tokenFragment, tokenVertex } from './shaders';
import type { Ball, Wall } from './shy';
import { turnTo } from './trip';

export interface Print {
  name: string;
  image: string;
  aspect: number;
  /** What comes out of the sheet when it opens. */
  token: Token;
}

/** An empty space on the page that the scene fills: its middle and width in pixels, and how far it is from arriving. */
export interface Slot {
  x: number;
  y: number;
  width: number;
  approach: number;
}

/** What the long page tells the scene about the things it keeps room for. */
export interface Spaces {
  sheets: readonly Slot[];
  /** The small models in "What we make", and whether each is being pointed at. */
  charms: readonly (Slot & { hover: boolean })[];
  /** The message in its flask, and how far through its steps the reader is. */
  letter: Slot & { progress: number; steps: number };
}

const SHEET_DISTANCE = 6;
const LETTER_DISTANCE = 8;
const TOKEN_PAPERS: Record<Token, string[]> = {
  page: ['#ffffff', '#ffffff', '#a9cdff', '#ffd23f'],
  envelope: ['#ffffff', '#ffffff', '#a9cdff', '#ff7a4d'],
  bell: ['#ffd23f', '#ffd23f', '#ffffff'],
  bubble: ['#ffffff', '#3d8bff', '#ffffff', '#a9cdff'],
  bracket: ['#ff007f', '#00e5ff', '#ffee00', '#ffffff'],
};

/** The same folded shape many times over, in even places round a ring, so there is never a gap or a clump. */
function shoal(folds: Float32Array, count: number, tints: string[]) {
  const geometry = new InstancedBufferGeometry();
  geometry.instanceCount = count;
  geometry.setAttribute('position', new BufferAttribute(folds, 3));
  geometry.setAttribute('bary', barycentric(folds.length / 3));
  const seed = new Float32Array(count * 4);
  const tint = new Float32Array(count * 3);
  const loose = () => Math.random() + Math.random() - 1;
  for (let i = 0; i < count; i++) {
    seed.set([(i + Math.random() * 0.15) / count, loose(), loose(), loose()], i * 4);
    new Color(tints[i % tints.length]).toArray(tint, i * 3);
  }
  geometry.setAttribute('seed', new InstancedBufferAttribute(seed, 4));
  geometry.setAttribute('tint', new InstancedBufferAttribute(tint, 3));
  return geometry;
}

/**
 * Everything that hangs in front of the camera, in the spaces the page keeps for it: the printed sheets with their folded papers, the small
 * models in "What we make", and the message in its flask.
 */
export function createHeld(scene: Scene, camera: PerspectiveCamera, renderer: WebGLRenderer, shared: Shared, now: Moment, prints: readonly Print[], kinds: readonly Charm[], small: boolean, changed: () => void) {
  /** The submarine as the floating papers see it: from the camera, and how much room to give it. */
  const boat = new Vector4(0, 0, 9, 0);
  let disposed = false;

  const sheets = prints.map(({ image, aspect, token }, i) => {
    const uniforms = {
      ...shared,
      uPrint: { value: null as Texture | null },
      uPrinted: { value: 0 },
      uNext: { value: null as Texture | null },
      uSoak: { value: 0 },
      uAspect: { value: aspect },
      uCorner: { value: 0.055 },
      uNear: { value: SHEET_DISTANCE + 0.5 },
      uSlack: { value: 0 },
      uCreases: { value: Array.from({ length: PLEATS + 1 }, () => new Vector2()) },
    };
    const mesh = new Mesh(new PlaneGeometry(1, 1, PLEATS * 8, 10), new ShaderMaterial({ vertexShader: sheetVertex, fragmentShader: sheetFragment, uniforms, side: DoubleSide }));
    camera.add(mesh);
    const tokens = new Mesh(
      shoal(TOKENS[token](), small ? 9 : 15, TOKEN_PAPERS[token]),
      new ShaderMaterial({
        vertexShader: tokenVertex,
        fragmentShader: tokenFragment,
        defines: { HUSHED: 1 },
        uniforms: {
          ...shared,
          uAt: { value: mesh.position },
          uTurn: { value: mesh.quaternion },
          uLift: { value: 0 },
          uReach: { value: new Vector2() },
          uText: { value: 0 },
          uOut: { value: 0 },
          uBoat: { value: boat },
          uSize: { value: 0.3 },
        },
        side: DoubleSide,
      }),
    );
    scene.add(tokens);
    for (const m of [mesh, tokens]) m.frustumCulled = m.visible = false;
    return { mesh, tokens, aspect, uniforms, image, asked: false, soaking: false, from: (i % 2 ? 1 : -1) as -1 | 1, creases: new Float32Array((PLEATS + 1) * 2) };
  });
  const charms = kinds.map((kind) => {
    const mesh = createCharm(kind, shared);
    camera.add(mesh);
    return { mesh, turned: 0, pace: 0 };
  });
  const flask = createFlask(shared);
  camera.add(flask.group);

  const loader = new TextureLoader();
  const printed = new Map<string, Promise<Texture>>();
  /** Fetches a picture once and puts it on the graphics card. */
  function print(url: string) {
    let made = printed.get(url);
    if (!made) {
      made = loader.loadAsync(url).then((texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        if (!disposed) renderer.initTexture(texture);
        return texture;
      });
      // A failed download can be asked for again.
      made.catch(() => printed.delete(url));
      printed.set(url, made);
    }
    return made;
  }
  async function hangPrint(i: number) {
    const s = sheets[i];
    if (s.asked) return;
    s.asked = true;
    const url = s.image;
    try {
      const texture = await print(url);
      if (disposed || s.image !== url) return;
      s.uniforms.uPrint.value = texture;
      s.uniforms.uPrinted.value = 1;
      changed();
    } catch {
      s.asked = false;
    }
  }

  /** Metres to a pixel, so many metres off. */
  const unitAt = (away: number) => (2 * away * Math.tan((camera.fov * Math.PI) / 360)) / now.height;

  /** Puts each sheet over the space the page keeps for it, then folds and swings it by how far away that is. */
  function hang(slots: Spaces['sheets'], first: number) {
    const { width: w, height: h, still, dt, time, look } = now;
    const unit = unitAt(SHEET_DISTANCE);
    const px = shared.uTall.value / h;
    shared.uPrintAt.value.set(0, 0, 0, 0);
    sheets.forEach((s, i) => {
      const { x, y, width, approach } = slots[i];
      if (Math.abs(approach) < 0.5) shared.uPrintAt.value.set(x * px, (h - y) * px, (width / 2 + 6) * px, (width / 2 / s.aspect + 6) * px);
      const near = Math.abs(approach) < 1;
      s.mesh.visible = near && (!still || approach === 0 || Math.abs(approach) < 0.5);
      if (Math.abs(now.route - i - first) < 1.6 && !s.asked) void hangPrint(i);
      if (s.soaking) {
        s.uniforms.uSoak.value = still ? 1 : Math.min(1, s.uniforms.uSoak.value + dt * 1.15);
        if (s.uniforms.uSoak.value === 1) {
          s.uniforms.uPrint.value = s.uniforms.uNext.value;
          s.uniforms.uSoak.value = 0;
          s.soaking = false;
        }
      }
      const open = still ? Number(approach === 0) : Math.min(1, Math.max(0, 1 - Math.abs(approach) * 1.7));
      s.tokens.visible = near && open > 0;
      if (!s.mesh.visible) return;
      const coming = still ? 0 : Math.max(0, approach);
      const going = still ? 0 : Math.max(0, -approach);
      const away = coming * coming * (3 - 2 * coming);
      const drift = still ? 0 : 1;
      s.mesh.position.set(
        (x - w / 2) * unit - s.from * away * 1.6,
        (h / 2 - y) * unit + Math.sin(time * 0.8 + i) * 0.035 * drift,
        // It comes in from the side and never from far behind, where the fish are.
        -SHEET_DISTANCE - away * 1.1 + going * 1.6,
      );
      s.mesh.rotation.set(
        -going * 1.15 + away * 0.5 - look.y * 0.13 * drift,
        -s.from * away * 1.5 + s.from * going * 0.5 + look.x * 0.22 * drift + Math.sin(time * 0.5 + i * 2) * 0.02 * drift,
        s.from * away * 0.35 + s.from * going * 0.12,
      );
      s.mesh.scale.setScalar(width * unit);
      const u = s.tokens.material.uniforms;
      u.uOut.value = open;
      u.uText.value = width > w * 0.62 || now.portrait ? 0 : x > w / 2 ? -1 : 1;
      u.uReach.value.set(width * unit * 0.5, (width * unit * 0.5) / s.aspect);
      u.uSize.value = Math.min(0.3, width * unit * 0.12);
      s.uniforms.uSlack.value = drift * (0.0035 + (coming + going) * 0.02);
      // Turned down by a fixed number of pixels, whatever the size.
      s.uniforms.uCorner.value = Math.min(0.08, 30 / width);
      pleat(Math.min(1, coming * 1.5) * 0.98 + going * 0.25, s.from, s.creases);
      s.uniforms.uCreases.value.forEach((c, k) => c.fromArray(s.creases, k * 2));
      u.uLift.value = width * unit * s.creases.reduce((most, z, k) => (k % 2 ? Math.max(most, z) : most), 0);
    });
  }

  /** Floats each charm in the space the page keeps for it. Point at one and it takes a spin. */
  function floatCharms(slots: Spaces['charms']) {
    const { width: w, height: h, still, dt, time } = now;
    const unit = unitAt(SHEET_DISTANCE);
    charms.forEach((c, i) => {
      const { x, y, width, approach, hover } = slots[i];
      c.mesh.visible = still ? Math.abs(approach) < 0.5 : Math.abs(approach) < 0.95;
      if (!c.mesh.visible) return;
      const late = i * 0.09;
      const here = still ? 1 : Math.min(1, Math.max(0, (1 - Math.abs(approach) * 1.25 - late) / (1 - 0.27)));
      const grown = here * here * (3 - 2 * here);
      if (hover && !still && c.pace < 1.5) c.pace = 9;
      c.pace *= Math.exp(-1.5 * dt);
      c.turned += c.pace * dt;
      // Coming to rest, it finds its front again.
      if (c.pace < 1.5) c.turned += turnTo(c.turned, 0) * (1 - Math.exp(-2.4 * dt));
      const sway = still ? 0 : 1;
      c.mesh.position.set((x - w / 2) * unit, (h / 2 - y) * unit + Math.sin(time * 0.9 + i * 1.7) * 0.05 * sway, -SHEET_DISTANCE);
      c.mesh.rotation.set(0.28 + Math.sin(time * 0.6 + i) * 0.1 * sway, -0.24 + Math.sin(time * 0.45 + i * 2.1) * 0.22 * sway + c.turned + (1 - grown) * 7, Math.sin(time * 0.5 + i * 3) * 0.06 * sway);
      c.mesh.scale.setScalar(Math.max(0.001, width * unit * 0.8 * grown));
    });
  }

  /** Holds the message in the space the page keeps for it, as far into its journey as the reader has got. */
  function holdMessage(l: Spaces['letter']) {
    const { width: w, height: h, still, time, look } = now;
    const unit = unitAt(LETTER_DISTANCE);
    const { group } = flask;
    group.visible = still ? Math.abs(l.approach) < 0.5 : Math.abs(l.approach) < 1;
    shared.uSpark.value.w = 0;
    if (!group.visible) return;
    const coming = still ? 0 : Math.max(0, l.approach);
    const going = still ? 0 : Math.max(0, -l.approach);
    const drift = still ? 0 : 1;
    // With motion off there's nothing to scroll through, so it's shown delivered.
    group.position.set((l.x - w / 2) * unit + coming * coming * 1.5, (h / 2 - l.y) * unit - coming * 3 + going * going * 7, -LETTER_DISTANCE - coming * 1.5 + going);
    group.rotation.set(look.y * -0.08 * drift + coming * 0.4, look.x * 0.14 * drift - coming * 0.9, going * 0.25);
    group.scale.setScalar((l.width * unit) / 5.6);
    const spark = shared.uSpark.value;
    flask.pose(still ? BEATS : beatAt(l.progress, l.steps), still ? 1 : 1 - Math.min(1, coming * 1.4), time, drift, ((l.width / 5.6) * shared.uTall.value) / h, spark);
    spark.w *= 1 - Math.min(1, Math.abs(l.approach) * 2);
  }

  const [at, out] = [new Vector3(), new Vector3()];
  const message: Ball = { x: 0, y: 0, z: 0, r: 0 };

  return {
    boat,
    /** `first` is the stop of the first sheet. */
    step(spaces: Spaces, first: number) {
      hang(spaces.sheets, first);
      floatCharms(spaces.charms);
      holdMessage(spaces.letter);
    },
    /** What the animals go round, and what they go behind. */
    obstacles(balls: Ball[], walls: Wall[]) {
      if (flask.group.visible) {
        const { x, y, z } = flask.group.getWorldPosition(at);
        balls.push(Object.assign(message, { x, y, z, r: FLASK_ROOM * flask.group.scale.x }));
      }
      for (const { mesh } of charms) {
        if (!mesh.visible) continue;
        const { x, y, z } = mesh.getWorldPosition(at);
        balls.push({ x, y, z, r: 0.75 * mesh.scale.x });
      }
      for (const { mesh, aspect } of sheets) {
        if (!mesh.visible) continue;
        mesh.updateWorldMatrix(true, false);
        const axis = (k: number) => new Vector3().setFromMatrixColumn(mesh.matrixWorld, k).normalize();
        const [right, up, front] = [axis(0), axis(1), axis(2)];
        const middle = new Vector3().setFromMatrixPosition(mesh.matrixWorld);
        // Turned edge on, its back could be either side. The animals take the far one.
        if (front.dot(out.copy(camera.position).sub(middle)) < 0) front.negate();
        walls.push({ at: middle, right, up, out: front, wide: mesh.scale.x / 2, high: mesh.scale.x / 2 / aspect });
      }
    },
    /** Fetches every picture. Tells how many are up as they come. */
    fetch: (report: (done: number, of: number) => void) => Promise.all(sheets.map((_, i) => hangPrint(i).then(() => report(sheets.filter((s) => s.uniforms.uPrinted.value).length, sheets.length)))),
    /** Puts a different picture on a sheet. The old one soaks away. */
    async reprint(i: number, url: string) {
      const s = sheets[i];
      if (s.image === url) return;
      s.image = url;
      const texture = await print(url).catch(() => null);
      if (!texture || disposed || s.image !== url) return;
      if (s.soaking || !s.uniforms.uPrinted.value) s.uniforms.uPrint.value = s.uniforms.uNext.value ?? texture;
      s.uniforms.uPrinted.value = 1;
      s.uniforms.uNext.value = texture;
      s.uniforms.uSoak.value = 0;
      s.asked = s.soaking = true;
      changed();
    },
    print,
    dispose() {
      disposed = true;
      for (const mesh of [...charms.map((c) => c.mesh), ...sheets.flatMap((s) => [s.mesh, s.tokens])]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      flask.dispose();
      for (const made of printed.values()) made.then((texture) => texture.dispose(), () => {});
    },
  };
}
