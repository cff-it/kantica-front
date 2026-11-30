import { z } from 'zod';

// Formulaire « Nouvelle messe » (KAN-21), calqué sur MassRequest : date, nom
// liturgique et cycle, tous obligatoires. Les bornes de la date (2000 à 2100)
// sont jugées par le back, qui répond 422 sous le champ.
export const massSchema = z.object({
  date: z.string().min(1, 'La date est obligatoire.'),
  liturgical_name: z
    .string()
    .trim()
    .min(1, 'Le nom liturgique est obligatoire.')
    .max(255, 'Le nom liturgique ne doit pas dépasser 255 caractères.'),
  prayer_cycle: z.enum(['A', 'B', 'C'], { error: 'Le cycle est obligatoire.' }),
});

export type MassFormInput = z.infer<typeof massSchema>;
