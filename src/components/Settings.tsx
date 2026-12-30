export interface Setting {
  /** Used by the styles, and by the check that keeps the first click on Music from counting twice. */
  id: 'music' | 'motion' | 'jump' | 'blueprint';
  name: string;
  /** What it does, in a few words. */
  does: string;
  on: boolean;
  /** Set when something else has to be on first. */
  disabled?: boolean;
  onSwitch: () => void;
}

/** Everything a visitor can turn on and off, in one menu. The browser opens it, closes it on Escape or a click outside, and minds the focus. */
export function Settings({ settings }: { settings: Setting[] }) {
  return (
    <div className="settings">
      <button type="button" popoverTarget="settings">
        Settings
      </button>
      <div id="settings" popover="auto" role="group" aria-label="Settings">
        {settings.map(({ id, name, does, on, disabled, onSwitch }) => (
          <button
            key={id}
            type="button"
            role="switch"
            aria-checked={on}
            aria-labelledby={`${id}-name`}
            aria-describedby={`${id}-does`}
            disabled={disabled}
            data-setting={id}
            onClick={onSwitch}
          >
            <span id={`${id}-name`}>{name}</span>
            <small id={`${id}-does`}>{does}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
