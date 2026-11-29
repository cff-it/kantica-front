import { z } from 'zod';

// Corps du PUT : la liste complète des membres présents (vide : personne).
export const attendanceSchema = z.object({
  present_member_ids: z.array(z.number().int().positive()),
});
export type AttendanceInput = z.infer<typeof attendanceSchema>;

// Formulaire « Nouvel événement ». La date (« 2026-12-05 ») et l'heure
// (« 15:00 ») viennent des champs natifs et sont jointes en `date_start` à
// l'envoi (`toCreateEventInput`). Le front ne contrôle que la présence : le back
// valide la date, son erreur s'affiche sous le champ.
export const createEventSchema = z.object({
  type: z.enum(['repetition', 'messe', 'concert', 'autre']),
  name: z
    .string()
    .trim()
    .min(1, 'Intitulé requis')
    .max(255, 'Intitulé trop long (255 caractères au plus)'),
  date: z.string().min(1, 'Date requise'),
  time: z.string().min(1, 'Heure requise'),
  location: z
    .string()
    .trim()
    .max(255, 'Lieu trop long (255 caractères au plus)'),
});
export type CreateEventFormInput = z.infer<typeof createEventSchema>;
