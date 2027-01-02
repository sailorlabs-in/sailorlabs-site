import { Group, type Scene } from 'three';
import { assemble, PAINT } from './charms';
import type { Shade } from './garden';
import type { Shared } from './moment';
import { foldBoat } from './paper';
import { WRECK } from './places';
import { seabed } from './sand';

/** What's at an address that leads nowhere: a paper boat that went down, in a clearing of its own. Made the first time it's needed. */
export function createSunk(scene: Scene, shared: Shared, ground: Shade, plant: (spot: { x: number; z: number }) => readonly Parameters<Scene['add']>[0][]) {
  let group: Group | null = null;
  return {
    ready() {
      if (group) return;
      group = new Group();
      const boat = assemble([{ shape: foldBoat(), tint: PAINT.white }], shared, 'lost');
      const { x, z } = WRECK;
      // It lies on its side with its stern in the sand, the way it came down.
      boat.position.set(x, seabed(x, z) + 0.02, z);
      boat.rotation.set(0.5, 0.5, 0.3, 'YXZ');
      boat.scale.setScalar(0.82);
      ground.add([
        { x: x - 0.3, z: z + 0.2, r: 1.5, dark: 0.8 },
        { x: x + 1.1, z: z - 0.5, r: 1, dark: 0.5 },
        { x: x - 1.3, z: z + 0.8, r: 1, dark: 0.7 },
      ]);
      group.add(boat, ...plant(WRECK));
      scene.add(group);
    },
    show(on: boolean) {
      if (group) group.visible = on;
    },
  };
}
