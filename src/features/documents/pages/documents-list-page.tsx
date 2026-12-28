import { useId } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import { FilterChip } from '@/components/common/filter-chip';
import { SearchField } from '@/components/common/search-field';
import { useCurrentUser } from '@/features/auth';
import { isForbiddenError } from '@/lib/api-errors';
import { hasRight } from '@/lib/rights';

import { DocumentMessage } from '../components/document-message';
import { DocumentRow } from '../components/document-row';
import { DocumentsHeader } from '../components/documents-header';
import { useDocumentCategories } from '../hooks/use-document-categories';
import { useDocuments } from '../hooks/use-documents';
import type { ChoirDocument, DocumentCategory } from '../types';
import { matchesSearch } from '../utils';

type CategorySectionProps = {
  category: DocumentCategory;
  documents: ChoirDocument[];
  from: string;
};

function CategorySection({ category, documents, from }: CategorySectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <h2 id={titleId} className="text-2xl wrap-anywhere">
        {category.name}
      </h2>
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
        {documents.map((document) => (
          <DocumentRow key={document.uuid} document={document} from={from} />
        ))}
      </ul>
    </section>
  );
}

// « Documentation » (`/documents`), pour tous les membres : les documents par
// catégorie, avec une recherche et un filtre par catégorie, gardés dans
// l'adresse. Tout est chargé en une fois (quelques dizaines de documents) : la
// recherche et le filtre répondent à chaque lettre. Les brouillons ne sont
// envoyés qu'à qui gère la documentation.
export function DocumentsListPage() {
  const { data: user } = useCurrentUser();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const documents = useDocuments();
  const categories = useDocumentCategories();
  const search = params.get('q') ?? '';
  const categoryId = params.get('category');
  const canManage = hasRight(user, 'manage_documents');

  const setParam = (name: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);

        if (value) {
          next.set(name, value);
        } else {
          next.delete(name);
        }

        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  // Une catégorie inconnue dans l'adresse (supprimée depuis) est ignorée.
  const selected = categories.data?.find(({ id }) => String(id) === categoryId);
  const found = (documents.data ?? []).filter(
    (document) =>
      (!selected || document.category.id === selected.id) &&
      (search.trim() === '' || matchesSearch(document, search.trim())),
  );
  const sections = (categories.data ?? [])
    .map((category) => ({
      category,
      documents: found.filter((item) => item.category.id === category.id),
    }))
    .filter((section) => section.documents.length > 0);
  const failed = documents.isError ? documents : categories;

  return (
    <div className="space-y-6">
      <DocumentsHeader />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          value={search}
          onChange={(value) => setParam('q', value)}
          placeholder="Rechercher un document"
          label="Rechercher un document"
          className="lg:w-96"
        />
        {categories.data && categories.data.length > 1 ? (
          <div
            role="group"
            aria-label="Catégorie"
            className="flex flex-wrap gap-2"
          >
            <FilterChip
              active={!selected}
              onClick={() => setParam('category', null)}
            >
              Toutes
            </FilterChip>
            {categories.data.map((category) => (
              <FilterChip
                key={category.id}
                active={category.id === selected?.id}
                onClick={() => setParam('category', String(category.id))}
              >
                {category.name}
              </FilterChip>
            ))}
          </div>
        ) : null}
      </div>
      {documents.data && categories.data ? (
        sections.length > 0 ? (
          sections.map((section) => (
            <CategorySection
              key={section.category.id}
              {...section}
              from={`${location.pathname}${location.search}`}
            />
          ))
        ) : (
          <DocumentMessage kind="empty">
            {documents.data.length > 0
              ? 'Aucun document ne correspond.'
              : canManage
                ? 'Aucun document pour l\'instant. Ajoutez-en un avec « Nouveau document » ou « Importer un PDF ».'
                : 'Aucun document pour l\'instant.'}
          </DocumentMessage>
        )
      ) : failed.isError ? (
        <DocumentMessage
          kind="error"
          onRetry={
            isForbiddenError(failed.error)
              ? undefined
              : () => {
                  void documents.refetch();
                  void categories.refetch();
                }
          }
        >
          {isForbiddenError(failed.error)
            ? 'Votre compte n\'a pas accès à la documentation.'
            : 'Impossible de charger la documentation.'}
        </DocumentMessage>
      ) : (
        <DocumentMessage kind="loading">
          Chargement de la documentation…
        </DocumentMessage>
      )}
    </div>
  );
}
