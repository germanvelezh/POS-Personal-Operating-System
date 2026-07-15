export type TaskAction = {
  completed: boolean;
  dueDate: string;
  id: string;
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
    id: String(candidate.id ?? `legacy-${index}`),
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
      id: `legacy-${index}`,
      title
    }));
}

export function serializeTaskActions(actions: TaskAction[]) {
  return JSON.stringify(actions);
}

export function deriveNextAction(actions: TaskAction[]) {
  return actions.find((action) => !action.completed)?.title ?? '';
}

export function createTaskAction(title: string, dueDate: string): TaskAction {
  return {
    completed: false,
    dueDate,
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `action-${Date.now()}`,
    title: title.trim()
  };
}
