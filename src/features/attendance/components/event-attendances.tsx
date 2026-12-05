import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { SegmentedControl } from '@/components/common/segmented-control';
import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { formatEventHoursAndPlace } from '@/features/events';
import { useAttendanceView, type AttendanceView } from '@/features/profile';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';
import { isNotFoundError } from '@/lib/api-errors';
import { formatChoirDay } from '@/lib/choir-time';
import { getFullName } from '@/lib/names';
import { getEventPath, paths } from '@/lib/paths';

import { useRecordEventAttendances } from '../hooks/use-record-event-attendances';
import { attendanceSchema, type AttendanceInput } from '../schemas';
import type {
  AttendanceExternal,
  AttendanceMember,
  EventAttendance,
  FoundExternal,
} from '../types';
import {
  buildSubscribersTable,
  countPresent,
  getAttendanceDefaults,
  getAttendanceErrorMessage,
  getPresentIds,
  sortIds,
} from '../utils';
import { AttendanceChoirView } from './attendance-choir-view';
import { AttendanceHeader } from './attendance-header';
import { AttendanceSubmitBar } from './attendance-submit-bar';
import { AttendanceSubscribersView } from './attendance-subscribers-view';

const VIEW_OPTIONS: readonly { value: AttendanceView; label: string }[] = [
  { value: 'subscribers', label: 'Inscrits' },
  { value: 'choir', label: 'Toute la chorale' },
];

type EventAttendancesProps = {
  uuid: string;
  attendance: EventAttendance;
};

// Saisie des présences d'un événement (maquettes
// 04-Presence-et-classements/{mobile,web}/01-Saisie-presences ; KAN-121). Le
// formulaire porte les listes des membres et des externes présents : le PUT
// les envoie en entier.
//
// Un événement qui prend des inscriptions s'ouvre sur le tableau des inscrits
// (`AttendanceSubscribersView`) ; « Toute la chorale » passe à la vue par
// pupitre (`AttendanceChoirView`), seule vue d'un événement sans inscriptions.
// Le choix est gardé dans les préférences du compte (`attendance_view`).
// Cocher, décocher ou changer de vue ne touche qu'au formulaire : rien n'est
// enregistré avant « Enregistrer les présences ».
export function EventAttendances({
  uuid,
  attendance,
}: EventAttendancesProps) {
  const navigate = useNavigate();
  // La liste affichée ne change que par la réponse d'un enregistrement : un
  // rechargement en arrière-plan ne doit pas réécrire la saisie en cours.
  const [current, setCurrent] = useState(attendance);
  // Externes ajoutés par la recherche depuis le dernier enregistrement : le
  // back ne les connaît pas encore comme présents.
  const [addedExternals, setAddedExternals] = useState<AttendanceExternal[]>(
    [],
  );
  // Membres sans inscription gardés dans le tableau des inscrits, même
  // décochés : ajoutés par la recherche, ou décochés dans le tableau (une
  // ligne ne disparaît pas sous le doigt).
  const [keptMemberIds, setKeptMemberIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [chosenView, setChosenView] = useState<AttendanceView | null>(null);
  const { view: preferredView, saveView } = useAttendanceView();
  // Vue préférée telle qu'au premier affichage : une préférence lue après coup
  // (lecture réussie après un premier échec) ne change pas la vue sous les
  // yeux. Seul le choix fait sur l'écran (`chosenView`) la change ensuite.
  const [shownPreferredView, setShownPreferredView] = useState(preferredView);

  if (shownPreferredView === undefined && preferredView !== undefined) {
    setShownPreferredView(preferredView);
  }

  const recordAttendances = useRecordEventAttendances(uuid);
  const form = useForm<AttendanceInput>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: getAttendanceDefaults(attendance),
  });
  const presentIds = useWatch({
    control: form.control,
    name: 'present_member_ids',
  });
  const presentExternalIds = useWatch({
    control: form.control,
    name: 'present_external_ids',
  });
  // Des dizaines de cases cochées seraient perdues en quittant l'écran : un
  // lien, un onglet ou le geste « retour » demandent confirmation tant que la
  // saisie n'est pas enregistrée. L'enregistrement réinitialise le formulaire
  // (`form.reset`), ce qui lève la garde.
  const { blocker, leaveWithoutConfirmation } = useUnsavedChangesGuard(
    form.formState.isDirty,
  );
  const present = new Set(presentIds);
  const presentExternals = new Set(presentExternalIds);
  const { event, members } = current;
  const externals = [...current.externals, ...addedExternals];
  const saving = recordAttendances.isPending;
  const takesSubscriptions =
    event.subscriptions_enabled || members.some((member) => member.subscribed);
  // Undefined : préférences en cours de lecture (la vue attend, plutôt que de
  // changer sous les yeux).
  const view: AttendanceView | undefined = !takesSubscriptions
    ? 'choir'
    : (chosenView ??
      (shownPreferredView === undefined
        ? undefined
        : (shownPreferredView ?? 'subscribers')));
  const hostNames = new Map<number, string>();

  for (const member of members) {
    const name = getFullName(member);

    if (name) {
      hostNames.set(member.id, name);
    }
  }

  // Membres sans inscription du tableau : présents au dernier enregistrement,
  // cochés depuis (y compris dans la vue par pupitre) et gardés.
  const otherMemberIds = new Set([
    ...getPresentIds(members),
    ...presentIds,
    ...keptMemberIds,
  ]);
  const table = buildSubscribersTable(members, externals, otherMemberIds);
  // Personnes que « Tout cocher » coche : celles du tableau, membres et
  // externes ; dans la vue par pupitre, tous les membres (comme avant KAN-121).
  const viewMemberIds =
    view === 'subscribers'
      ? [
          ...table.subscribers.map(({ member }) => member.id),
          ...table.otherMembers.map((member) => member.id),
        ]
      : members.map((member) => member.id);
  const viewExternalIds =
    view === 'subscribers' ? externals.map((external) => external.id) : [];
  const canCheckAll =
    viewMemberIds.some((id) => !present.has(id)) ||
    viewExternalIds.some((id) => !presentExternals.has(id));
  const canUncheckAll = present.size > 0 || presentExternals.size > 0;

  // Écrit les présents dans l'ordre de la liste des membres, comme la valeur de
  // départ : une case cochée puis décochée ramène le même tableau, donc le
  // formulaire n'est plus « modifié » (`shouldDirty` compare les tableaux dans
  // l'ordre). Un identifiant absent de la liste est écarté. Les externes sont
  // rangés par identifiant, pour la même raison.
  const setPresentIds = (ids: ReadonlySet<number>) => {
    form.setValue(
      'present_member_ids',
      members.filter((member) => ids.has(member.id)).map((member) => member.id),
      { shouldDirty: true },
    );
  };

  const setPresentExternalIds = (ids: ReadonlySet<number>) => {
    form.setValue('present_external_ids', sortIds(ids), { shouldDirty: true });
  };

  const setMemberPresent = (memberId: number, checked: boolean) => {
    const next = new Set(present);

    if (checked) {
      next.add(memberId);
    } else {
      next.delete(memberId);
    }

    setPresentIds(next);
  };

  const setExternalPresent = (externalId: number, checked: boolean) => {
    const next = new Set(presentExternals);

    if (checked) {
      next.add(externalId);
    } else {
      next.delete(externalId);
    }

    setPresentExternalIds(next);
  };

  // Dans le tableau des inscrits, un membre sans inscription décoché reste.
  const toggleTableMember = (memberId: number, checked: boolean) => {
    setKeptMemberIds((ids) => new Set(ids).add(memberId));
    setMemberPresent(memberId, checked);
  };

  // Choix de la recherche : la personne est cochée présente et entre dans le
  // tableau si elle n'y était pas. La phrase renvoyée est annoncée.
  const pickMember = (member: AttendanceMember): string => {
    const name = getFullName(member) || 'Membre sans nom';

    if (present.has(member.id)) {
      return `${name} : présence déjà cochée.`;
    }

    const shown = member.subscribed || otherMemberIds.has(member.id);
    setKeptMemberIds((ids) => new Set(ids).add(member.id));
    setMemberPresent(member.id, true);

    return shown
      ? `${name} : présence cochée.`
      : `${name} : ajout et présence cochée.`;
  };

  const pickExternal = (found: FoundExternal): string => {
    const name = getFullName(found);

    if (presentExternals.has(found.id)) {
      return `${name} : présence déjà cochée.`;
    }

    const shown = externals.some((external) => external.id === found.id);

    if (!shown) {
      setAddedExternals((list) =>
        list.some((external) => external.id === found.id)
          ? list
          : [...list, { ...found, guest_of: null, present: false }],
      );
    }

    setExternalPresent(found.id, true);

    return shown
      ? `${name} : présence cochée.`
      : `${name} : ajout et présence cochée.`;
  };

  const checkAll = () => {
    setPresentIds(new Set([...present, ...viewMemberIds]));

    if (viewExternalIds.length > 0) {
      setPresentExternalIds(new Set([...presentExternals, ...viewExternalIds]));
    }
  };

  // Tout le monde, membres et externes, dans les deux vues ; les lignes du
  // tableau restent, décochées.
  const uncheckAll = () => {
    setKeptMemberIds((ids) => new Set([...ids, ...otherMemberIds]));
    setPresentIds(new Set());
    setPresentExternalIds(new Set());
  };

  const changeView = (next: AttendanceView) => {
    setChosenView(next);
    saveView(next);
  };

  // Après l'enregistrement, l'écran reste ouvert sur la liste à jour (celle du
  // back) : la saisie peut se corriger tout de suite. Le retour vers la fiche
  // de l'événement est le lien de l'en-tête.
  const onSubmit = form.handleSubmit((values) => {
    recordAttendances.mutate(values, {
      onSuccess: (saved) => {
        setCurrent(saved);
        setAddedExternals([]);
        setKeptMemberIds(new Set());
        form.reset(getAttendanceDefaults(saved));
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

  return (
    <>
      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-6 pb-24 lg:space-y-8 lg:pb-0"
      >
        <AttendanceHeader
          eventName={event.name}
          eventType={event.type}
          eventPath={getEventPath(uuid)}
          scheduleLabel={`${formatChoirDay(event.date_start)} · ${formatEventHoursAndPlace(event)}`}
          present={countPresent(members, present)}
          total={members.length}
          externals={presentExternals.size}
          canCheckAll={canCheckAll}
          canUncheckAll={canUncheckAll}
          saving={saving}
          onCheckAll={checkAll}
          onUncheckAll={uncheckAll}
        />
        {takesSubscriptions ? (
          <SegmentedControl
            name="attendance-view"
            legend="Vue de la saisie"
            options={VIEW_OPTIONS}
            value={view ?? ''}
            onChange={changeView}
            className="lg:max-w-md"
          />
        ) : null}
        {view === undefined ? (
          <p role="status" className="py-12 text-center text-muted-foreground">
            Chargement de la liste…
          </p>
        ) : view === 'subscribers' ? (
          <AttendanceSubscribersView
            table={table}
            members={members}
            hostNames={hostNames}
            present={present}
            presentExternals={presentExternals}
            disabled={saving}
            onToggleMember={toggleTableMember}
            onToggleExternal={setExternalPresent}
            onPickMember={pickMember}
            onPickExternal={pickExternal}
          />
        ) : (
          <AttendanceChoirView
            members={members}
            externals={externals}
            hostNames={hostNames}
            present={present}
            presentExternals={presentExternals}
            disabled={saving}
            onToggleMember={setMemberPresent}
            onToggleExternal={setExternalPresent}
            onPickExternal={pickExternal}
          />
        )}
        <AttendanceSubmitBar saving={saving} />
      </form>
      <UnsavedChangesDialog blocker={blocker} />
    </>
  );
}
