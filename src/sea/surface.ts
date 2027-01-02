import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type IUniform,
  Matrix4,
  Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  type Scene,
  ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { barycentric } from './bary';
import { colour, type Moment, type Shared } from './moment';
import { berthAt, boatRoom, COURIER, crowding, LANDING, RIDING } from './mooring';
import { createFolding, type Rect } from './folding';
import { foldBoat } from './paper';
import { boatFragment, boatVertex, MAX_BOATS, MAX_SHOALS, RIPPLES, STIRS, seaFragment, seaVertex, skyFragment, skyVertex } from './shaders';
import type { createShore } from './shore';
import { turnTo } from './trip';
import { waveAt } from './waves';

const BOAT_PAPERS = ['#ffffff', '#a9cdff', '#ffd23f', '#ff7a4d', '#ff9ad0'];
/** What the water mirrors is also on this layer, so the reflection can be drawn without the rest. */
export const MIRRORED = 1;

const PALETTES = {
  day: { uDeep: '#06406f', uScatter: '#1b86b8', uZenith: '#4a97dc', uSkyTop: '#8fcbea', uHaze: '#dfe9e2', uLightColor: '#fff0d4', uShade: '#8fa9d4' },
  night: { uDeep: '#04102b', uScatter: '#154a92', uZenith: '#14306b', uSkyTop: '#0b1f4b', uHaze: '#1c3a75', uLightColor: '#cfe0ff', uShade: '#5478b8' },
};

/** A sheet that is fine near the camera and coarse toward the horizon. */
function seaGeometry(cols: number, rows: number) {
  const position = new Float32Array((cols + 1) * (rows + 1) * 3);
  const index: number[] = [];
  let v = 0;
  for (let r = 0; r <= rows; r++) {
    const far = r / rows;
    const z = 20 - 30 * far - 150 * far ** 3;
    const halfWidth = 26 + (20 - z) * 0.95;
    for (let c = 0; c <= cols; c++) {
      position[v++] = ((c / cols) * 2 - 1) * halfWidth;
      v++;
      position[v++] = z;
      if (r === rows || c === cols) continue;
      const a = r * (cols + 1) + c;
      const d = a + cols + 1;
      index.push(a, a + 1, d, a + 1, d + 1, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(index);
  return geometry;
}

/** The folded boat, with what each of its triangles needs to fly apart and come back. */
function boatGeometry() {
  const geometry = new BufferGeometry();
  const folds = foldBoat();
  geometry.setAttribute('position', new BufferAttribute(folds, 3));
  geometry.setAttribute('bary', barycentric(folds.length / 3));
  const middles = new Float32Array(folds.length);
  const flings = new Float32Array((folds.length / 3) * 4);
  for (let t = 0; t < folds.length; t += 9) {
    const fling = [Math.random() * 2 - 1, Math.random() * 1.2 - 0.2, Math.random() * 2 - 1, Math.random() * 0.8];
    for (let v = 0; v < 3; v++) {
      for (let axis = 0; axis < 3; axis++) middles[t + v * 3 + axis] = (folds[t + axis] + folds[t + 3 + axis] + folds[t + 6 + axis]) / 3;
      flings.set(fling, (t / 3 + v) * 4);
    }
  }
  geometry.setAttribute('middle', new BufferAttribute(middles, 3));
  geometry.setAttribute('fling', new BufferAttribute(flings, 4));
  return geometry;
}

export interface Vessel {
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  scale: number;
}


/** Everything at the top: the sea and the sky, the boats on it, their wakes and what the water mirrors. */
export function createSurface(scene: Scene, camera: PerspectiveCamera, shared: Shared, now: Moment, boats: number, small: boolean, plain: boolean, clouds: Texture) {
  const mirror = new WebGLRenderTarget(1, 1, { samples: 4 });
  const ripples = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -99, 0));
  const uniforms = {
    ...shared,
    uDeep: colour(),
    uScatter: colour(),
    uZenith: colour(),
    uSkyTop: colour(),
    uRipples: { value: ripples },
    uBoats: { value: Array.from({ length: MAX_BOATS }, () => new Vector4(0, 0, 0, 1)) },
    uBoatCount: { value: 0 },
    uStirs: { value: Array.from({ length: STIRS }, () => new Vector4(0, 0, -99, 0)) },
    uStirred: { value: 0 },
    uShoals: { value: Array.from({ length: MAX_SHOALS }, () => new Vector4()) },
    uClouds: { value: clouds },
    uMirror: { value: mirror.texture },
    uScreen: { value: new Vector2(1, 1) },
    uUnproject: { value: camera.projectionMatrixInverse },
    uCamera: { value: camera.matrixWorld },
  } satisfies Record<string, IUniform>;
  const tinted: Record<keyof typeof PALETTES.day, { value: Color }> = { uDeep: uniforms.uDeep, uScatter: uniforms.uScatter, uZenith: uniforms.uZenith, uSkyTop: uniforms.uSkyTop, uHaze: shared.uHaze, uLightColor: shared.uLightColor, uShade: shared.uShade };

  const sea = new Mesh(seaGeometry(small ? 80 : 130, small ? 80 : 120), new ShaderMaterial({ vertexShader: seaVertex, fragmentShader: seaFragment, uniforms, defines: { OCTAVES: small || plain ? 13 : 19 }, side: DoubleSide }));
  sea.frustumCulled = false;
  sea.renderOrder = 1;
  const sky = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: skyVertex, fragmentShader: skyFragment, uniforms, depthWrite: false }));
  sky.frustumCulled = false;
  // Drawn last, only where nothing covers it.
  sky.renderOrder = 2;
  scene.add(sea, sky);

  const folded = boatGeometry();
  function vessel(sheet: string, x: number, z: number, yaw: number, scale: number): Vessel {
    const mesh = new Mesh(folded, new ShaderMaterial({ vertexShader: boatVertex, fragmentShader: boatFragment, uniforms: { ...shared, uPaper: { value: new Color(sheet) }, uApart: { value: 0 }, uFresh: { value: 0 } }, side: DoubleSide }));
    // Pieces fly well outside the folded shape.
    mesh.frustumCulled = false;
    mesh.layers.enable(MIRRORED);
    scene.add(mesh);
    return { mesh, x, z, yaw, speed: 0, scale };
  }

  const home = { x: 0, z: 0, yaw: 0, scale: 1 };
  const target = new Vector2();
  const hero = vessel('#ffffff', 3, -3, 0, 1);
  /** The letter, once it has been sent and folded: it sails out to join the others. Another letter sends it on, over the horizon. */
  const courier = { ...vessel('#ffffff', 0, 0, Math.PI / 2, 0.8), bound: 'nowhere' as 'nowhere' | 'berth' | 'horizon' };
  const fleet = Array.from({ length: boats }, (_, i) => ({ ...vessel(BOAT_PAPERS[i % BOAT_PAPERS.length], 0, 9 + i * 3, Math.PI / 2, 0.8), berth: new Vector2() }));

  const [up, forward, side, spot] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const basis = new Matrix4();
  const tilt = new Quaternion();
  let nextRipple = 0;
  let lastWake = 0;
  /** Time since the boat last came apart. It bursts quickly and folds itself back slowly. */
  let burst = 9;
  /** Whether the pointer is leading the boat. */
  let led = false;

  const stirs = uniforms.uStirs.value;
  let nextStir = 0;
  const lastStir = { x: 99, z: 99 };
  /** Wakes the plankton here, if nothing just did. */
  function stir(x: number, z: number, strength: number, every = 0.4) {
    if (!now.night || now.still || Math.hypot(x - lastStir.x, z - lastStir.z) < every) return;
    Object.assign(lastStir, { x, z });
    stirs[nextStir].set(x, z, now.time, strength);
    nextStir = (nextStir + 1) % STIRS;
  }

  function ripple(x: number, z: number, strength: number) {
    ripples[nextRipple].set(x, z, now.time, strength);
    nextRipple = (nextRipple + 1) % RIPPLES;
  }

  /** Sits a boat on the water: height and lean come from the wave under it. */
  function float(v: Vessel) {
    const wave = waveAt(v.x, v.z, now.time);
    v.mesh.position.set(v.x, wave.y + 0.12 * v.scale, v.z);
    v.mesh.scale.setScalar(v.scale);
    up.set(-wave.slopeX * 1.3, 1, -wave.slopeZ * 1.3).normalize();
    forward.set(Math.cos(v.yaw), 0, -Math.sin(v.yaw));
    side.crossVectors(forward, up).normalize();
    forward.crossVectors(up, side);
    tilt.setFromRotationMatrix(basis.makeBasis(forward, up, side));
    v.mesh.quaternion.slerp(tilt, now.dt === 0 ? 1 : 1 - Math.exp(-6 * now.dt));
  }

  function sail(v: Vessel, tx: number, tz: number, restYaw: number, top: number) {
    const [dx, dz, dt] = [tx - v.x, tz - v.z, now.dt];
    const distance = Math.hypot(dx, dz);
    const moving = distance > 0.5;
    const wanted = moving ? Math.min(top, distance * 0.7) : 0;
    v.speed += (wanted - v.speed) * (1 - Math.exp(-1.6 * dt));
    const yaw = moving ? Math.atan2(-dz, dx) : restYaw;
    v.yaw += turnTo(v.yaw, yaw) * (1 - Math.exp(-(moving ? 1.8 : 0.5) * dt));
    // Boats go where they point, which gives a curved approach.
    v.x += Math.cos(v.yaw) * v.speed * dt;
    v.z -= Math.sin(v.yaw) * v.speed * dt;
  }

  /** Moves a boat aside, a little at a time, for whoever is in its way. */
  function giveWay(v: Vessel, others: readonly (readonly { x: number; z: number; r: number }[])[]) {
    const share = 1 - Math.exp(-5 * now.dt);
    for (const o of others) {
      const { gap, x, z } = crowding(boatRoom(v.x, v.z, v.yaw, v.scale), o);
      v.x += x * gap * share;
      v.z += z * gap * share;
    }
  }

  function apart() {
    if (burst < 0.45) return 1 - (1 - burst / 0.45) ** 3;
    const back = Math.min(1, (burst - 0.45) / 1.7);
    return 1 - back * back * (3 - 2 * back);
  }

  function wake(v: Vessel, behind: number, every: number, strength: number) {
    if (now.time - lastWake <= every) return;
    ripple(v.x - Math.cos(v.yaw) * behind, v.z + Math.sin(v.yaw) * behind, strength);
    lastWake = now.time;
  }

  const landing = new Vector3();
  const folding = createFolding(scene, camera, shared, now, (at, turn) => {
    Object.assign(courier, { x: at.x, z: at.z, yaw: LANDING.yaw, speed: 0.9, bound: 'berth' });
    courier.mesh.quaternion.copy(turn);
    // It sets down in a ring of light.
    ripple(at.x, at.z, 0.8);
    for (let i = 0; i < 7; i++) stir(at.x + Math.cos(i * 0.9) * 0.75, at.z + Math.sin(i * 0.9) * 0.6, 0.9, 0);
  });

  const flip = new Matrix4();
  const upright = new Matrix4();
  /** Where the last reflection was seen from, and whether there's anything in it yet. */
  const seenFrom = new Matrix4();
  let [odd, stale] = [false, true];

  return {
    uniforms,
    hero,
    fleet,
    ripple,
    /** Boats that are out now. */
    afloat: (): Vessel[] => (now.night ? (courier.mesh.visible ? [...fleet, courier] : fleet) : [hero]),

    light() {
      for (const [name, hex] of Object.entries(PALETTES[now.night ? 'night' : 'day'])) tinted[name as keyof typeof tinted].value.set(hex);
      shared.uNight.value = now.night ? 1 : 0;
      // By day the sun stands over the boat. At night the moon hangs over open water.
      if (!now.night) shared.uLightDir.value.set(now.portrait ? 0.11 : 0.33, now.portrait ? 0.34 : 0.31, now.portrait ? -0.93 : -0.89);
      else shared.uLightDir.value.set(now.portrait ? 0.1 : 0.2, now.portrait ? 0.45 : 0.3, -0.95);
      shared.uLightDir.value.normalize();
    },

    /** Everybody to their places. `called` is whether the fleet is due at its berths. */
    settle(called: boolean) {
      const { portrait, aspect } = now;
      home.x = portrait ? 0.1 : Math.min(5, aspect * 2.3);
      home.z = portrait ? 0 : -2.2;
      home.yaw = Math.PI - 0.55;
      home.scale = portrait ? 0.86 : 1;
      fleet.forEach((b, i) => {
        const { x, z } = berthAt(i, portrait, aspect);
        b.berth.set(x, z);
        // Until they're called in, they wait out of sight on their own side.
        if (!called) Object.assign(b, { x: x + (x < 0 ? -9 : 9), z, yaw: x < 0 ? 0 : Math.PI });
      });
    },
    /** Tells the water where the land is. */
    ground: (shoals: readonly (readonly [x: number, z: number, wide: number, shallows: number])[]) => uniforms.uShoals.value.forEach((v, i) => (shoals[i] ? v.set(...shoals[i]) : v.set(0, 0, 0, 1))),
    moor() {
      Object.assign(hero, { x: home.x, z: home.z, yaw: home.yaw });
    },

    step(near: boolean, called: boolean, shoals: readonly { x: number; z: number; r: number }[], moored: readonly (readonly { x: number; z: number; r: number }[])[]) {
      const { night, still, dt } = now;
      hero.mesh.visible = !night && near;
      for (const b of fleet) b.mesh.visible = night && near;
      courier.mesh.visible = night && near && (courier.bound !== 'nowhere' || now.rehearsing);
      if (!night || still) folding.stop();
      folding.step(dt);
      let live = 0;
      for (const s of stirs) if (s.w > 0 && now.time - s.z < 9) live = STIRS;
      uniforms.uStirred.value = night ? live : 0;
      sea.visible = near;
      if (hero.mesh.visible) {
        if (still) this.moor();
        else {
          const lead = led && now.route < 0.5;
          sail(hero, lead ? target.x : home.x, lead ? target.y : home.z, home.yaw, 2.6);
          giveWay(hero, [shoals]);
        }
        hero.scale = home.scale;
        burst += dt;
        hero.mesh.material.uniforms.uApart.value = still ? 0 : apart();
        float(hero);
        if (hero.speed > 0.5) wake(hero, 1.8, 0.4, 0.1 * hero.speed);
      }
      if (!night || !near) return;
      const crowd = [...fleet, ...(courier.bound !== 'nowhere' ? [courier] : [])];
      if (!still) for (const b of crowd) giveWay(b, [...moored, ...crowd.filter((o) => o !== b).map((o) => boatRoom(o.x, o.z, o.yaw, o.scale))]);
      for (const b of fleet) {
        if (still) [b.x, b.z] = [b.berth.x, b.berth.y];
        else if (called) sail(b, b.berth.x, b.berth.y, RIDING, 4.5);
        float(b);
      }
      if (!courier.mesh.visible) return;
      const berth = COURIER(now.portrait, now.aspect);
      if (still) Object.assign(courier, { ...berth, yaw: RIDING });
      else if (courier.bound === 'horizon') sail(courier, -4, -90, Math.PI / 2, 5.5);
      else if (courier.bound === 'berth') sail(courier, berth.x, berth.z, RIDING, 2.6);
      float(courier);
      if (courier.speed > 0.35) {
        wake(courier, 1.4, 0.35, 0.3);
        // The light runs off both sides of its stern.
        for (const side of [-0.32, 0.32]) stir(courier.x - Math.cos(courier.yaw) * 1.35 + Math.sin(courier.yaw) * side, courier.z + Math.sin(courier.yaw) * 1.35 + Math.cos(courier.yaw) * side, Math.min(1.1, courier.speed * 0.7), 0.3);
      }
      if (courier.z < -84) courier.bound = 'nowhere';
    },

    /** Draws the boats and the coast upside down below their own waterlines, for the water to mirror. */
    reflect(renderer: WebGLRenderer, coast: ReturnType<typeof createShore>) {
      const boats = this.afloat();
      boats.forEach((b, i) => uniforms.uBoats.value[i].set(b.x, b.z, b.yaw, b.scale));
      uniforms.uBoatCount.value = boats.length;
      // Every other frame will do while the view holds still: the ripples hide the difference.
      const turned = !seenFrom.equals(camera.matrixWorld);
      seenFrom.copy(camera.matrixWorld);
      odd = !odd;
      if (!(odd || turned || stale || !now.dt)) return;
      stale = false;
      const mirrored = [...boats.map(({ mesh, x, z }) => ({ mesh, level: waveAt(x, z, now.time).y })), ...coast.mirrored.filter((m) => m.visible).map((mesh) => ({ mesh, level: coast.level(mesh, now.time) }))];
      shared.uFlip.value = -1;
      const before = mirrored.map(({ mesh, level }) => {
        mesh.updateMatrix();
        const kept = mesh.matrix.clone();
        flip.makeScale(1, -1, 1).setPosition(0, 2 * level, 0);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(upright.multiplyMatrices(flip, kept));
        mesh.matrixWorldNeedsUpdate = true;
        return kept;
      });
      camera.layers.set(MIRRORED);
      renderer.setRenderTarget(mirror);
      renderer.setClearColor(0xffffff, 0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      camera.layers.set(0);
      mirrored.forEach(({ mesh }, i) => {
        mesh.matrix.copy(before[i]);
        mesh.matrixAutoUpdate = true;
        mesh.matrixWorldNeedsUpdate = true;
      });
      shared.uFlip.value = 1;
    },
    mirror,
    resize(width: number, height: number) {
      uniforms.uScreen.value.set(width, height);
      stale = true;
      mirror.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
    },

    /** Where the boat for each product is on screen, for its name. */
    names() {
      return fleet.map((b) => {
        spot.set(b.x, b.mesh.position.y + 2.45 * b.scale, b.z).project(camera);
        return { x: ((spot.x + 1) / 2) * now.width, y: ((1 - spot.y) / 2) * now.height, away: spot.z };
      });
    },

    /** The pointer's way over the water, from the camera. A click may hit the boat, which comes apart and folds itself back. */
    lead(way: Vector3, splash: boolean) {
      led = true;
      up.copy(hero.mesh.position).sub(camera.position);
      up.y += 0.8 * hero.scale;
      const reachOf = up.dot(way);
      if (splash && burst > 2.2 && up.addScaledVector(way, -reachOf).length() < 2.1 * hero.scale) burst = 0;
      spot.copy(way);
      if (spot.y > -0.02) spot.y = -0.02;
      spot.multiplyScalar(-camera.position.y / spot.y).add(camera.position);
      if (splash) ripple(spot.x, spot.z, 0.45);
      // Trail a hand in it and it lights up.
      if (way.y < -0.03) stir(spot.x, spot.z, splash ? 1.8 : 1.0);
      const reach = now.portrait ? 2.6 : now.aspect * 3.4;
      target.set(Math.max(-reach, Math.min(reach, spot.x)), Math.max(-8, Math.min(now.portrait ? 5 : 1.5, spot.z)));
    },
    release() {
      led = false;
    },

    /** Where the boat is on screen, for the loader to land its own boat on. */
    berth() {
      const { width: w, height: h } = now;
      spot.copy(hero.mesh.position).project(camera);
      const away = camera.position.distanceTo(hero.mesh.position);
      return { x: ((spot.x + 1) / 2) * w, y: ((1 - spot.y) / 2) * h, metre: (h / (2 * away * Math.tan((camera.fov * Math.PI) / 360))) * hero.scale, yaw: hero.yaw };
    },
    /** The boat has just been set down on the water. */
    land() {
      if (now.still) return;
      ripple(hero.x, hero.z, 0.75);
      ripple(hero.x + 0.8, hero.z + 0.3, 0.4);
    },
    /** A letter has been sent from this place on the page. Says whether it folds itself up, or is simply there, as when nothing may move. */
    send(from: Rect) {
      if (now.still || !now.night || !sea.visible) {
        courier.bound = 'berth';
        return false;
      }
      if (courier.bound === 'berth') courier.bound = 'horizon';
      const { x, z } = LANDING.at(now.portrait, now.aspect);
      folding.start(from, landing.set(x, waveAt(x, z, now.time).y + 0.1, z), LANDING.yaw, courier.scale);
      return true;
    },

    dispose() {
      for (const mesh of [sea, sky]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      mirror.dispose();
      folding.dispose();
      folded.dispose();
      for (const v of [hero, courier, ...fleet]) v.mesh.material.dispose();
    },
  };
}
