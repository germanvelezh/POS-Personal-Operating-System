import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { TaskActionList } from '../components/entity/TaskActionList';
import { parseTaskActions, serializeTaskActions } from '../components/entity/taskActions';

describe('TaskActionList', () => {
  it('adds several dated actions and keeps the first pending one as the next action', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn(async (_patch: Record<string, unknown>) => undefined);

    render(<TaskActionList onUpdate={onUpdate} record={{ checklist: '' }} saving={false} />);

    await user.type(screen.getByLabelText('Nueva acción'), 'Llamar al cliente');
    await user.type(screen.getByLabelText('Fecha'), '2026-07-20');
    await user.click(screen.getByRole('button', { name: 'Agregar' }));

    await user.type(screen.getByLabelText('Nueva acción'), 'Enviar propuesta');
    await user.click(screen.getByRole('button', { name: 'Agregar' }));

    expect(screen.getByText('Llamar al cliente')).toBeInTheDocument();
    expect(screen.getByText('Enviar propuesta')).toBeInTheDocument();
    expect(onUpdate).toHaveBeenCalledTimes(2);

    const secondPatch = onUpdate.mock.calls[1]?.[0];

    expect(secondPatch?.proxima_accion).toBe('Llamar al cliente');
    expect(parseTaskActions(secondPatch?.checklist)).toHaveLength(2);
  });

  it('derives the next pending action when an action is completed', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn(async (_patch: Record<string, unknown>) => undefined);
    const checklist = serializeTaskActions([
      { completed: false, dueDate: '2026-07-20', id: 'a1', title: 'Llamar al cliente' },
      { completed: false, dueDate: '', id: 'a2', title: 'Enviar propuesta' }
    ]);

    render(<TaskActionList onUpdate={onUpdate} record={{ checklist }} saving={false} />);

    await user.click(screen.getByRole('button', { name: 'Completar Llamar al cliente' }));

    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ proxima_accion: 'Enviar propuesta' })
    );
  });
});
