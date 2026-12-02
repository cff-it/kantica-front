import type { UseQueryResult } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isNotFoundError } from '@/lib/api-errors';

import { isMassNotPublishedError } from '../reading';
import { PublicNotFound, PublicNotPublished } from './public-not-found';

type PublicLoaderProps<T> = {
  query: UseQueryResult<T>;
  loadingLabel: string;
  children: (data: T) => ReactNode;
};

// Chargement d'une page lue sans connexion (KAN-11) : chargement, brouillon
// (404 avec le code « pas encore publié », KAN-105), programme introuvable
// (autre 404 : UUID ou ancien lien inconnus), trop de demandes (429, limite du
// back) et autres erreurs avec « Réessayer ».
export function PublicLoader<T>({ query, loadingLabel, children }: PublicLoaderProps<T>) {
  if (query.data) {
    return children(query.data);
  }

  if (query.isPending) {
    return (
      <p role="status" className="py-16 text-center text-muted-foreground">
        {loadingLabel}
      </p>
    );
  }

  if (isMassNotPublishedError(query.error)) {
    return <PublicNotPublished />;
  }

  if (isNotFoundError(query.error)) {
    return <PublicNotFound />;
  }

  const tooMany = isAxiosError(query.error) && query.error.response?.status === 429;

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-destructive">
        {tooMany
          ? 'Trop de demandes. Réessayez dans une minute.'
          : 'Impossible de charger le programme.'}
      </p>
      <Button
        variant="outline"
        className="h-12 rounded-xl px-5 text-base font-semibold"
        onClick={() => void query.refetch()}
      >
        Réessayer
      </Button>
    </div>
  );
}
