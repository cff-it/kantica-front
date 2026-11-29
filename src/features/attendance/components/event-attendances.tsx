import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import { useRecordEventAttendances } from '../hooks/use-record-event-attendances';
import { attendanceSchema, type AttendanceInput } from '../schemas';
import type { EventAttendance } from '../types';
import {
  formatEventDay,
  getAttendanceErrorMessage,
  getPresentIds,
} from '../utils';
import { AttendanceHeader } from './attendance-header';
import { AttendanceMembersList } from './attendance-members-list';
import { AttendanceSubmitBar } from './attendance-submit-bar';
import { AttendanceVoiceGroups } from './attendance-voice-groups';

type EventAttendancesProps = {
  eventId: number;
  attendance: EventAttendance;
};

// Saisie des présences d'un événement (maquettes
// 04-Presence-et-classements/{mobile,web}/01-Saisie-presences). Le formulaire
// porte la liste des identifiants présents : le PUT l'envoie en entier.
// Deux mises en page, une seule montée (`useMediaQuery`) : liste plate sous
// `lg`, cartes par voix dès `lg`.
export function EventAttendances({
  eventId,
  attendance,
}: EventAttendancesProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);
  // La liste affichée ne change que par la réponse d'un enregistrement : un
  // rechargement en arrière-plan ne doit pas réécrire la saisie en cours.
  const [current, setCurrent] = useState(attendance);
  const recordAttendances = useRecordEventAttendances(eventId);
  const form = useForm<AttendanceInput>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { present_member_ids: getPresentIds(attendance.members) },
  });
  const presentIds = useWatch({
    control: form.control,
    name: 'present_member_ids',
  });
  const present = new Set(presentIds);
  const { event, members } = current;
  const saving = recordAttendances.isPending;

  const setPresent = (memberId: number, checked: boolean) => {
    form.setValue(
      'present_member_ids',
      checked
        ? [...presentIds, memberId]
        : presentIds.filter((id) => id !== memberId),
    );
  };

  const checkAll = () => {
    form.setValue(
      'present_member_ids',
      members.map((member) => member.id),
    );
  };

  // Après l'enregistrement, l'écran reste ouvert sur la liste à jour (celle du
  // back) : la saisie peut se corriger tout de suite. Le retour vers l'écran de
  // choix de l'événement est le lien de l'en-tête.
  const onSubmit = form.handleSubmit((values) => {
    recordAttendances.mutate(values.present_member_ids, {
      onSuccess: (saved) => {
        setCurrent(saved);
        form.reset({ present_member_ids: getPresentIds(saved.members) });
        toast.success('Présences enregistrées.');
      },
      onError: (error) => {
        toast.error(getAttendanceErrorMessage(error));
      },
    });
  });

  const listProps = {
    members,
    present,
    disabled: saving,
    onToggle: setPresent,
  };
  const list = isDesktop ? (
    <AttendanceVoiceGroups {...listProps} />
  ) : (
    <AttendanceMembersList {...listProps} />
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-6 pb-24 lg:space-y-8 lg:pb-0"
    >
      <AttendanceHeader
        eventName={event.name}
        dayLabel={formatEventDay(event.date_start)}
        present={presentIds.length}
        total={members.length}
        allChecked={presentIds.length === members.length}
        saving={saving}
        onCheckAll={checkAll}
      />
      {members.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Aucun membre actif à pointer.
        </p>
      ) : (
        list
      )}
      <AttendanceSubmitBar saving={saving} />
    </form>
  );
}
