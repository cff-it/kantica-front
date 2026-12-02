import { cn } from '@/lib/utils';

// Pictogramme « lecture » d'un lien YouTube (KAN-100) : un triangle dans un
// rectangle arrondi, à la couleur du texte (lucide n'a plus de logo de marque).
// Décoratif : le texte ou le nom accessible dit toujours « YouTube » ou
// « Écouter ».
export function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-5', className)}
    >
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3z" fill="currentColor" />
    </svg>
  );
}
