import { SearchField } from '@/components/common/search-field';

type AttendanceSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

// Recherche du membre à pointer : prénom, nom ou surnom, sans casse ni accents.
// Le champ est dans le `<form>` de la saisie : Entrée l'enverrait, donc
// enregistrerait les présences. Elle ferme seulement le clavier du mobile.
export function AttendanceSearch({ value, onChange }: AttendanceSearchProps) {
  return (
    <div
      onKeyDown={(event) => {
        if (event.key !== 'Enter') {
          return;
        }

        event.preventDefault();

        if (event.target instanceof HTMLElement) {
          event.target.blur();
        }
      }}
    >
      <SearchField
        value={value}
        onChange={onChange}
        placeholder="Nom, prénom ou surnom"
        label="Rechercher un membre"
        className="lg:max-w-md"
      />
    </div>
  );
}
