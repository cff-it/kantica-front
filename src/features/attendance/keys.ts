export const attendanceKeys = {
  all: ['attendance'] as const,
  event: (eventId: number) =>
    [...attendanceKeys.all, 'event', eventId] as const,
};
