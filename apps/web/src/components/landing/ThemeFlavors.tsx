export type StoryTheme = 'print' | 'pop' | 'terminal';

const THEMES: { id: StoryTheme; label: string }[] = [
  { id: 'print', label: 'Print' },
  { id: 'pop', label: 'Pop' },
  { id: 'terminal', label: 'Terminal' },
];

type ThemeFlavorsProps = {
  value: StoryTheme;
  onChange: (theme: StoryTheme) => void;
};

export function ThemeFlavors({ value, onChange }: ThemeFlavorsProps) {
  return (
    <div className="aw-themes">
      <div className="aw-themes-head">
        <span>Themes</span>
        <span style={{ fontSize: '0.72rem', fontWeight: 500, letterSpacing: '0.04em' }}>
          Story · video · share card
        </span>
      </div>
      <div className="aw-theme-row" role="group" aria-label="Recap visual themes">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className="aw-theme-btn"
            aria-pressed={value === theme.id}
            onClick={() => onChange(theme.id)}
          >
            <span className={`aw-theme-swatch ${theme.id}`}>{theme.label}</span>
            <span className="aw-theme-label">{theme.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}