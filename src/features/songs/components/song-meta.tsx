type SongMetaProps = {
  author: string | null;
  reference: string | null;
};

// Ligne sous le titre de la fiche : « Traditionnel · Réf. 041 ». Chaque partie
// est omise si elle manque, la ligne entière si les deux manquent. Le badge du
// thème liturgique de la maquette (« Noël ») viendra avec KAN-23.
export function SongMeta({ author, reference }: SongMetaProps) {
  if (!author && !reference) {
    return null;
  }

  return (
    <p className="mt-2.5 flex flex-wrap items-center gap-x-3 text-base text-muted-foreground lg:mt-6">
      {author ? <span className="wrap-anywhere">{author}</span> : null}
      {author && reference ? <span aria-hidden>·</span> : null}
      {reference ? <span>Réf. {reference}</span> : null}
    </p>
  );
}
