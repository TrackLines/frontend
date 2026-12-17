'use client';

import { useLingui } from '@lingui/react/macro';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { scopeFor } from '@/components/ticket/quick-add-ticket';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { projects, type Project } from '@/lib/api';
import { useToken } from '@/lib/hooks/use-token';

// ProjectSwitcher sits in the header on a project's page: the project you're in, and the others to jump to.
export function ProjectSwitcher() {
  const scope = scopeFor(usePathname());
  const id = scope?.kind === 'project' ? scope.id : null;
  const router = useRouter();
  const token = useToken();
  const [choices, setChoices] = useState<Project[]>([]);
  const loaded = token !== null;
  useEffect(() => {
    if (!id || !loaded) return;
    let live = true;
    projects.list(token).then((list) => { if (live) setChoices(list); }, () => {}); // the dashboard still lists them
    return () => { live = false; };
  }, [id, loaded]); // per project opened, so new and renamed ones show; token refreshes must not refetch
  if (!id) return null;
  return <ProjectSelect projects={choices} currentId={id} onSwitch={(next) => router.push(`/projects/${next}`)} />;
}

type Props = {
  projects: Pick<Project, 'id' | 'name'>[];
  currentId: string;
  onSwitch: (id: string) => void;
};

export function ProjectSelect({ projects, currentId, onSwitch }: Props) {
  const { t } = useLingui();
  if (!projects.some((p) => p.id !== currentId)) return null; // nowhere to switch to
  const listed = projects.some((p) => p.id === currentId); // an archived project isn't
  return (
    <Select
      items={Object.fromEntries(projects.map((p) => [p.id, p.name]))}
      value={listed ? currentId : null}
      onValueChange={(v) => { if (v && v !== currentId) onSwitch(v); }}
    >
      <SelectTrigger data-guide="project-switcher" size="sm" className="min-w-0 max-w-48" aria-label={t`Switch project`}>
        <SelectValue placeholder={t`Switch project`} />
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false} className="w-auto max-w-72">
        {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
