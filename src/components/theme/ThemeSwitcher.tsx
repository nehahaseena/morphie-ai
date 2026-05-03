import { useSessionStore } from '../../store/useSessionStore';
import { Sun, Moon, Scale } from 'lucide-react';
import { cn } from '../../lib/utils';

export function ThemeSwitcher() {
  const theme = useSessionStore((state) => state.theme);
  const setTheme = useSessionStore((state) => state.setTheme);

  const THEMES = [
    { id: 'light', icon: Sun, label: 'Light' },
    { id: 'dark', icon: Moon, label: 'Dark' },
    { id: 'balanced', icon: Scale, label: 'Balanced' }
  ] as const;

  return (
    <div className="flex items-center gap-1 bg-black/20 p-1 rounded-full border border-white/10 glass">
      {THEMES.map((t) => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          className={cn(
            "p-2 rounded-full transition-all duration-300",
            theme === t.id 
              ? "bg-[var(--accent)] text-white shadow-lg" 
              : "text-white/40 hover:text-white/70 hover:bg-white/5"
          )}
          title={t.label}
        >
          <t.icon size={16} />
        </button>
      ))}
    </div>
  );
}
