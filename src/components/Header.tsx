import { GITHUB } from '../lib/products';
import { Out } from './Out';
import { Go } from './sea';
import { Settings, type Setting } from './Settings';

export function Header({ settings }: { settings: Setting[] }) {
  return (
    <header className="header">
      <Go className="logo" href="/#top" aria-label="SailorLabs, back to the surface">
        <img className="on-light" src="/brand/sailorlabs-horizontal-color-on-light.svg" alt="" width="137" height="36" />
        <img className="on-dark" src="/brand/sailorlabs-horizontal-color-on-dark.svg" alt="" width="137" height="36" />
      </Go>
      <nav aria-label="Main">
        <Go href="/#provide">What we make</Go>
        <Go href="/#blogforge">Products</Go>
        <Go className="spare" href="/#projects">Projects</Go>
        <Go className="roomy" href="/#questions">Questions</Go>
        <Go href="/#contact">Contact</Go>
        <Out className="extra" href={GITHUB}>GitHub</Out>
      </nav>
      <Settings settings={settings} />
    </header>
  );
}
