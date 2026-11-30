import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ThemeToggleProps = {
  // Bouton à contour avec libellé, « Mode sombre » ou « Mode clair » (fiche du
  // cantique, web). Sans libellé : icône seule.
  withLabel?: boolean;
  className?: string;
};

// Bascule entre les thèmes clair et sombre. L'icône et le libellé montrent
// l'action possible (lune et « Mode sombre » en clair, soleil et « Mode clair »
// en sombre) : les deux sont dans le DOM et la variante `dark:` de Tailwind
// choisit ceux à afficher. `resolvedTheme` est indéfini au premier rendu, tant
// que le thème du système n'est pas lu : l'affichage n'en dépend donc pas, ce
// qui évite un scintillement. Le choix est mémorisé par next-themes (clé
// `kantica-theme`) ; sans choix, le thème suit le système.
export function ThemeToggle({ withLabel = false, className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');

  // Le nom accessible est le libellé affiché : une balise `hidden` (display:
  // none) n'en fait pas partie.
  if (withLabel) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={toggleTheme}
        className={cn(
          'h-11 gap-2 rounded-xl border-input bg-card px-4 text-base font-semibold text-link hover:text-link dark:bg-card',
          className,
        )}
      >
        <Moon className="size-5 dark:hidden" aria-hidden />
        <Sun className="hidden size-5 dark:block" aria-hidden />
        <span className="dark:hidden">Mode sombre</span>
        <span className="hidden dark:inline">Mode clair</span>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      onClick={toggleTheme}
      className={cn('size-11 rounded-full', className)}
    >
      <Moon className="size-5 dark:hidden" aria-hidden />
      <Sun className="hidden size-5 dark:block" aria-hidden />
    </Button>
  );
}
