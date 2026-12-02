import { FileImage, FileText } from 'lucide-react';

import { cn } from '@/lib/utils';

// Icône d'une partition (KAN-100) selon son type : page de texte pour un PDF,
// image pour un JPEG ou un PNG. Décorative : le nom du fichier la suit.
export function ScoreIcon({
  mime,
  className,
}: {
  mime: string;
  className?: string;
}) {
  const Icon = mime === 'application/pdf' ? FileText : FileImage;

  return <Icon aria-hidden className={cn('size-5 shrink-0', className)} />;
}
