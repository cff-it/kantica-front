import { z } from 'zod';

// Corps du PUT : la liste complète des membres présents (vide : personne).
export const attendanceSchema = z.object({
  present_member_ids: z.array(z.number().int().positive()),
});
export type AttendanceInput = z.infer<typeof attendanceSchema>;
