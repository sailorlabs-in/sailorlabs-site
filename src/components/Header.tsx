import { GITHUB } from '../lib/products';

interface Props {
  music: boolean;
  onMusic: () => void;
  still: boolean;
  onStill: () => void;
  blueprint: boolean;
  onBlueprint: () => void;
}

export function Header({ music, onMusic, still, onStill, blueprint, onBlueprint }: Props) {
  return (
    <header className="header">
      <a className="logo" href="#top" aria-label="SailorLabs, back to the surface">
        <img className="on-light" src="/brand/sailorlabs-horizontal-color-on-light.svg" alt="" width="137" height="36" />
        <img className="on-dark" src="/brand/sailorlabs-horizontal-color-on-dark.svg" alt="" width="137" height="36" />
      </a>
      <nav aria-label="Main">
        <a href="#provide">What we provide</a>
        <a href="#blogforge">Products</a>
        <a className="spare" href="#projects">Projects</a>
        <a className="roomy" href="#questions">Questions</a>
        <a href="#contact">Contact</a>
        <a className="extra" href={GITHUB}>GitHub</a>
      </nav>
      <div className="switches">
        <button type="button" data-music aria-pressed={music} onClick={onMusic}>
          Music
        </button>
        <button type="button" aria-pressed={!still} onClick={onStill}>
          Motion
        </button>
        <button type="button" aria-pressed={blueprint} onClick={onBlueprint}>
          Blueprint
        </button>
      </div>
    </header>
  );
}
