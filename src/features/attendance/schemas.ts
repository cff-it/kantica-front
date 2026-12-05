import { z } from 'zod';

// Corps du PUT : les listes complètes des membres et des externes présents
// (vides : personne). Les externes (KAN-121) sont toujours envoyés : l'écran
// montre tous ceux qui sont déjà présents.
export const attendanceSchema = z.object({
  present_member_ids: z.array(z.number().int().positive()),
  present_external_ids: z.array(z.number().int().positive()),
});
export type AttendanceInput = z.infer<typeof attendanceSchema>;
