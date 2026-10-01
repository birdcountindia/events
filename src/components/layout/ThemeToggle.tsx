import { cn } from '@/lib/cn';
import { MoonIcon, SunIcon } from '@/components/icons';
import { useTheme } from '@/theme/themeContext';

/** Sun/moon pill switch, as in the mockups. */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      onClick={toggleTheme}
      className="relative flex h-9 items-center gap-1 rounded-full border-2 border-line bg-surface p-0.5"
    >
      <span
        aria-hidden
        className={cn(
          'absolute top-0.5 left-0.5 size-7 rounded-full bg-panel transition-transform duration-300 dark:bg-[#3a3a1e]',
          dark && 'translate-x-8',
        )}
      />
      <span className="relative grid size-7 place-items-center">
        <SunIcon className={cn('size-4', dark ? 'text-muted' : 'text-mustard')} />
      </span>
      <span className="relative grid size-7 place-items-center">
        <MoonIcon className={cn('size-4', dark ? 'text-mustard' : 'text-muted')} />
      </span>
    </button>
  );
}
