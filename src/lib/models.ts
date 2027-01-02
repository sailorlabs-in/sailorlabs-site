import type { Model } from '../sea/models';
import { beatsOf, SUBJECTS } from './studies';

/** Every project, as the scene needs to know it: parts and pipes by number, without the words. */
export const MODELS: Model[] = SUBJECTS.map(({ id, stop, product, study }) => {
  const at = (part: string) => study.parts.findIndex((p) => p.id === part);
  return {
    id,
    stop,
    parts: study.parts,
    pipes: study.pipes.map(([a, b]) => [at(a), at(b)] as const),
    paths: study.flow.steps.map(({ along }) => along.map(at)),
    beats: beatsOf(study),
    print: product?.shot.src,
    company: study.company,
  };
});
