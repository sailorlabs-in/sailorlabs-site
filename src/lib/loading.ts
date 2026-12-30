export type StepId = 'engine' | 'build' | 'shaders' | 'prints' | 'dive';

export interface Step {
  id: StepId;
  /** What is happening, in words. */
  label: string;
  /** Its share of the whole, from how long each step really takes. */
  weight: number;
  done: number;
  of: number;
  /** When it started and how long it took, in milliseconds. */
  began?: number;
  took?: number;
}

export type Outcome = 'loading' | 'ready' | 'failed';

/** Where the page has got to. The scene reports in, the loader draws it. */
export function createLoading(now = () => performance.now()) {
  const step = (id: StepId, label: string, weight: number): Step => ({ id, label, weight, done: 0, of: 1 });
  const steps: Step[] = [
    step('engine', 'Fetching the 3D engine', 2),
    step('build', 'Building the sea', 1),
    step('shaders', 'Compiling shaders', 4),
    step('prints', 'Printing the sheets', 1),
    step('dive', 'Rehearsing the dive', 2),
  ];
  const total = steps.reduce((sum, s) => sum + s.weight, 0);
  const listeners = new Set<() => void>();
  let outcome: Outcome = 'loading';
  const tell = () => listeners.forEach((listen) => listen());

  return {
    steps,
    get outcome() {
      return outcome;
    },
    get progress() {
      return steps.reduce((sum, s) => sum + s.weight * Math.min(1, s.done / s.of), 0) / total;
    },
    begin(id: StepId) {
      steps.find((s) => s.id === id)!.began ??= now();
      tell();
    },
    report(id: StepId, done: number, of = 1) {
      const s = steps.find((each) => each.id === id)!;
      s.began ??= now();
      s.done = done;
      s.of = Math.max(1, of);
      if (done >= of) s.took ??= now() - s.began;
      tell();
    },
    finish(how: Exclude<Outcome, 'loading'>) {
      if (outcome !== 'loading') return;
      outcome = how;
      tell();
    },
    listen(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

export type Loading = ReturnType<typeof createLoading>;
