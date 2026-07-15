export type TaskAction = {
  completed: boolean;
  dueDate: string;
  dueTime: string;
  id: string;
  notes: string;
  priority: 'baja' | 'media' | 'alta' | 'critica';
  recurrence: 'ninguna' | 'diaria' | 'semanal' | 'mensual' | 'anual';
  reminder: string;
  title: string;
};

function normalizeAction(value: unknown, index: number): TaskAction | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Partial<TaskAction>;
  const title = String(candidate.title ?? '').trim();

  if (!title) {
    return null;
  }

  return {
    completed: Boolean(candidate.completed),
    dueDate: String(candidate.dueDate ?? '').slice(0, 10),
    dueTime: String(candidate.dueTime ?? '').slice(0, 5),
    id: String(candidate.id ?? `legacy-${index}`),
    notes: String(candidate.notes ?? ''),
    priority: ['baja', 'media', 'alta', 'critica'].includes(String(candidate.priority))
      ? candidate.priority as TaskAction['priority']
      : 'media',
    recurrence: ['ninguna', 'diaria', 'semanal', 'mensual', 'anual'].includes(String(candidate.recurrence))
      ? candidate.recurrence as TaskAction['recurrence']
      : 'ninguna',
    reminder: String(candidate.reminder ?? ''),
    title
  };
}

export function parseTaskActions(value: unknown): TaskAction[] {
  const text = String(value ?? '').trim();

  if (!text) {
    return [];
  }

  try {
    const parsed = JSON.parse(text) as unknown;

    if (Array.isArray(parsed)) {
      return parsed.flatMap((item, index) => {
        const action = normalizeAction(item, index);
        return action ? [action] : [];
      });
    }
  } catch {
    // Legacy checklist text is converted into actionable rows below.
  }

  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*\s]+/, '').trim())
    .filter(Boolean)
    .map((title, index) => ({
      completed: false,
      dueDate: '',
      dueTime: '',
      id: `legacy-${index}`,
      notes: '',
      priority: 'media',
      recurrence: 'ninguna',
      reminder: '',
      title
    }));
}

export function serializeTaskActions(actions: TaskAction[]) {
  return JSON.stringify(actions);
}

export function deriveNextAction(actions: TaskAction[]) {
  return actions.find((action) => !action.completed)?.title ?? '';
}

export function createTaskAction(
  title: string,
  dueDate: string,
  details: Partial<Pick<TaskAction, 'dueTime' | 'notes' | 'priority' | 'recurrence' | 'reminder'>> = {}
): TaskAction {
  return {
    completed: false,
    dueDate,
    dueTime: details.dueTime ?? '',
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `action-${Date.now()}`,
    notes: details.notes ?? '',
    priority: details.priority ?? 'media',
    recurrence: details.recurrence ?? 'ninguna',
    reminder: details.reminder ?? '',
    title: title.trim()
  };
}
