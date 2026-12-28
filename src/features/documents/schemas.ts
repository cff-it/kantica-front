import { z } from 'zod';

// Mêmes bornes que le back (`ValidatesDocumentInfo`). Les listes déroulantes
// donnent du texte : `toDocumentInfo` (`utils.ts`) le convertit.
export const documentFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Le titre du document est obligatoire.')
    .max(150, 'Le titre ne peut pas dépasser 150 caractères.'),
  description: z
    .string()
    .trim()
    .max(500, 'La description ne peut pas dépasser 500 caractères.'),
  document_category_id: z.string().min(1, 'Choisissez la catégorie du document.'),
  event_uuid: z.string(),
});

export type DocumentFormInput = z.infer<typeof documentFormSchema>;

export const documentCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom de la catégorie est obligatoire.')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères.'),
});

export type DocumentCategoryFormInput = z.infer<typeof documentCategorySchema>;
