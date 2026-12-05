import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';
import { isNotFoundError } from '@/lib/api-errors';
import { formatChoirDay } from '@/lib/choir-time';
import { getEventPath, paths } from '@/lib/paths';

import { useRecordEventAttendances } from '../hooks/use-record-event-attendances';
import { attendanceSchema, type AttendanceInput } from '../schemas';
import type { EventAttendance } from '../types';
import {
  countPresent,
  filterMembers,
  getAttendanceErrorMessage,
  getPresentIds,
} from '../utils';
import { AttendanceHeader } from './attendance-header';
import { AttendanceMembersList } from './attendance-members-list';
import { AttendanceSearch } from './attendance-search';
import { AttendanceSubmitBar } from './attendance-submit-bar';
import { AttendanceVoiceGroups } from './attendance-voice-groups';

type EventAttendancesProps = {
  uuid: string;
  attendance: EventAttendance;
};

// Saisie des présences d'un événement (maquettes
// 04-Presence-et-classements/{mobile,web}/01-Saisie-presences). Le formulaire
// porte la liste des identifiants présents : le PUT l'envoie en entier.
// Deux mises en page, une seule montée (`useMediaQuery`) : liste plate sous
// `lg`, cartes par voix dès `lg`. La recherche ne filtre que l'affichage : les
// cases cochées restent dans le formulaire, et le compteur, « Tout cocher » et
// « Tout décocher » portent sur tous les membres, pas sur les résultats.
export function EventAttendances({
  uuid,
  attendance,
}: EventAttendancesProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);
  const navigate = useNavigate();
  // La liste affichée ne change que par la réponse d'un enregistrement : un
  // rechargement en arrière-plan ne doit pas réécrire la saisie en cours.
  const [current, setCurrent] = useState(attendance);
  const [search, setSearch] = useState('');
  const recordAttendances = useRecordEventAttendances(uuid);
  const form = useForm<AttendanceInput>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { present_member_ids: getPresentIds(attendance.members) },
  });
  const presentIds = useWatch({
    control: form.control,
    name: 'present_member_ids',
  });
  // Des dizaines de cases cochées seraient perdues en quittant l'écran : un
  // lien, un onglet ou le geste « retour » demandent confirmation tant que la
  // saisie n'est pas enregistrée. L'enregistrement réinitialise le formulaire
  // (`form.reset`), ce qui lève la garde.
  const { blocker, leaveWithoutConfirmation } = useUnsavedChangesGuard(
    form.formState.isDirty,
  );
  const present = new Set(presentIds);
  const { event, members } = current;
  const presentCount = countPresent(members, present);
  const saving = recordAttendances.isPending;

  // Écrit les présents dans l'ordre de la liste des membres, comme la valeur de
  // départ : une case cochée puis décochée ramène le même tableau, donc le
  // formulaire n'est plus « modifié » (`shouldDirty` compare les tableaux dans
  // l'ordre). Un identifiant absent de la liste est écarté.
  const setPresentIds = (ids: ReadonlySet<number>) => {
    form.setValue(
      'present_member_ids',
      members.filter((member) => ids.has(member.id)).map((member) => member.id),
      { shouldDirty: true },
    );
  };

  const setPresent = (memberId: number, checked: boolean) => {
    const next = new Set(present);

    if (checked) {
      next.add(memberId);
    } else {
      next.delete(memberId);
    }

    setPresentIds(next);
  };

  const checkAll = () => {
    setPresentIds(new Set(members.map((member) => member.id)));
  };

  const uncheckAll = () => {
    setPresentIds(new Set());
  };

  // Après l'enregistrement, l'écran reste ouvert sur la liste à jour (celle du
  // back) : la saisie peut se corriger tout de suite. Le retour vers la fiche
  // de l'événement est le lien de l'en-tête.
  const onSubmit = form.handleSubmit((values) => {
    recordAttendances.mutate(values.present_member_ids, {
      onSuccess: (saved) => {
        setCurrent(saved);
        form.reset({ present_member_ids: getPresentIds(saved.members) });
        toast.success('Présences enregistrées.');
      },
      onError: (error) => {
        toast.error(getAttendanceErrorMessage(error));

        // Un événement supprimé entre-temps (404) : chaque nouvel essai
        // échouerait pareil et la garde de sortie retiendrait l'utilisateur sur
        // une saisie devenue inutile. Retour à la liste des événements, sans
        // confirmation.
        if (isNotFoundError(error)) {
          leaveWithoutConfirmation(() => void navigate(paths.events));
        }
      },
    });
  });

  const visibleMembers = filterMembers(members, search);
  const listProps = {
    members: visibleMembers,
    present,
    disabled: saving,
    onToggle: setPresent,
  };
  const list = isDesktop ? (
    <AttendanceVoiceGroups {...listProps} allMembers={members} />
  ) : (
    <AttendanceMembersList {...listProps} />
  );

  return (
    <>
      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-6 pb-24 lg:space-y-8 lg:pb-0"
      >
        <AttendanceHeader
          eventName={event.name}
          eventPath={getEventPath(uuid)}
          dayLabel={formatChoirDay(event.date_start)}
          present={presentCount}
          total={members.length}
          canCheckAll={presentCount < members.length}
          saving={saving}
          onCheckAll={checkAll}
          onUncheckAll={uncheckAll}
        />
        {members.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">
            Aucun membre actif à pointer.
          </p>
        ) : (
          <>
            <AttendanceSearch value={search} onChange={setSearch} />
            {visibleMembers.length === 0 ? (
              <p
                role="status"
                className="py-12 text-center text-muted-foreground"
              >
                Aucun membre ne correspond à « {search.trim()} ».
              </p>
            ) : (
              list
            )}
          </>
        )}
        <AttendanceSubmitBar saving={saving} />
      </form>
      <UnsavedChangesDialog blocker={blocker} />
    </>
  );
}
