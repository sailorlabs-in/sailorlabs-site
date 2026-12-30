import { GITHUB } from '../lib/products';
import { Settings, type Setting } from './Settings';

export function Header({ settings }: { settings: Setting[] }) {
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
      <Settings settings={settings} />
    </header>
  );
}
