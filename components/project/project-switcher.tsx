import { useLingui } from '@lingui/react/macro';
import type { Project } from '@/lib/api';

type Props = {
  projects: Pick<Project, 'id' | 'name'>[];
  currentId: string;
  onSwitch: (id: string) => void;
};

export function ProjectSwitcher({ projects, currentId, onSwitch }: Props) {
  const { t } = useLingui();
  const others = projects.filter((project) => project.id !== currentId);
  if (!others.length) return null;
  return (
    <select
      aria-label={t`Switch project`}
      className="max-w-full rounded-md border bg-background px-2 py-1 text-sm"
      value=""
      onChange={(event) => onSwitch(event.target.value)}
    >
      <option value="" disabled>{t`Switch project`}</option>
      {others.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
    </select>
  );
}
