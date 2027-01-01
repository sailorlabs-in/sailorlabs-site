import { Scene, type SkinnedMesh, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { createOctopus } from './octopus';
import { DEN, seabed } from './sand';

it('the octopus keeps its arms on the sand and out of each other', () => {
  const size = 0.95;
  const octopus = createOctopus(new Scene(), {}, DEN, size, seabed);
  const mesh = octopus.mesh as SkinnedMesh;
  const arms = Array.from({ length: 8 }, (_, a) => mesh.skeleton.bones.filter((b) => b.name.startsWith(`arm${a}_`)));
  let [nearest, lowest, furthest] = [9, 9, 0];
  for (let t = 0; t < 9; t += 0.25) {
    octopus.step(0.25, { x: 0, y: 0 });
    mesh.updateWorldMatrix(true, true);
    // Past the web, where they come apart.
    const places = arms.map((links) => links.slice(4).map((b) => new Vector3().setFromMatrixPosition(b.matrixWorld)));
    places.forEach((own, a) => {
      for (const p of own) {
        lowest = Math.min(lowest, p.y - seabed(p.x, p.z));
        furthest = Math.max(furthest, Math.hypot(p.x - DEN.x, p.z - DEN.z));
        for (const other of places.slice(0, a)) for (const q of other) nearest = Math.min(nearest, p.distanceTo(q));
      }
    });
  }
  expect(lowest).toBeGreaterThan(0);
  expect(nearest).toBeGreaterThan(0.15);
  // The corals leave it this much room.
  expect(furthest).toBeLessThan(DEN.room);
});
