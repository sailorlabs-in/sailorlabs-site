import { GITHUB } from '../lib/products';
import { Settings, type Setting } from './Settings';

/** `away` is for a page other than the home page, always under water. */
export function Header({ settings, away = false }: { settings: Setting[]; away?: boolean }) {
  const to = (id: string) => (away ? `/#${id}` : `#${id}`);
  return (
    <header className={away ? 'header away' : 'header'}>
      <a className="logo" href={away ? '/' : '#top'} aria-label={away ? 'SailorLabs, home' : 'SailorLabs, back to the surface'}>
        <img className="on-light" src="/brand/sailorlabs-horizontal-color-on-light.svg" alt="" width="137" height="36" />
        <img className="on-dark" src="/brand/sailorlabs-horizontal-color-on-dark.svg" alt="" width="137" height="36" />
      </a>
      <nav aria-label="Main">
        <a href={to('provide')}>What we make</a>
        <a href={to('blogforge')}>Products</a>
        <a className="spare" href={to('projects')}>Projects</a>
        <a className="roomy" href={to('questions')}>Questions</a>
        <a href={to('contact')}>Contact</a>
        <a className="extra" href={GITHUB}>GitHub</a>
      </nav>
      <Settings settings={settings} />
    </header>
  );
}
