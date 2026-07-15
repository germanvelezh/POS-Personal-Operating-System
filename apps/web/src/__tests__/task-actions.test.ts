import {
  createTaskAction,
  deriveNextAction,
  parseTaskActions,
  serializeTaskActions
} from '../components/entity/taskActions';

describe('task actions', () => {
  it('round-trips several dated actions and derives the first pending action', () => {
    const actions = [
      { completed: true, dueDate: '2026-07-15', id: 'a1', title: 'Revisar alcance' },
      { completed: false, dueDate: '2026-07-16', id: 'a2', title: 'Enviar propuesta' },
      { completed: false, dueDate: '', id: 'a3', title: 'Agendar seguimiento' }
    ];

    expect(parseTaskActions(serializeTaskActions(actions))).toEqual(actions);
    expect(deriveNextAction(actions)).toBe('Enviar propuesta');
  });

  it('converts a legacy text checklist into pending actions', () => {
    expect(parseTaskActions('- Llamar\n- Enviar correo')).toMatchObject([
      { completed: false, title: 'Llamar' },
      { completed: false, title: 'Enviar correo' }
    ]);
  });

  it('creates a new action with the selected due date', () => {
    expect(createTaskAction('  Confirmar agenda  ', '2026-07-20')).toMatchObject({
      completed: false,
      dueDate: '2026-07-20',
      title: 'Confirmar agenda'
    });
  });
});
