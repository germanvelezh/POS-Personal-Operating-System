import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { CloseProjectDialog, type CloseProjectPayload } from '../components/entity/CloseProjectDialog';

it('captures a project result and optional learning before closing', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn<(payload: CloseProjectPayload) => void>();

  render(
    <CloseProjectDialog
      onCancel={vi.fn()}
      onSubmit={onSubmit}
      open
      pending={false}
      projectTitle="Plataforma NovaTech"
    />
  );

  const dialog = screen.getByRole('dialog', { name: /Cerrar proyecto/i });
  await user.type(
    within(dialog).getByLabelText(/Descripción/i),
    'Aprendimos a validar antes de construir'
  );
  const form = within(dialog).getByRole('button', { name: /^Cerrar proyecto$/i }).closest('form');
  fireEvent.submit(form as HTMLFormElement);

  expect(onSubmit).toHaveBeenCalledWith({
    resultado: {
      tipo: 'operativo',
      metrica: undefined,
      valor_esperado: undefined,
      valor_real: undefined,
      conclusion: undefined
    },
    aprendizaje: {
      descripcion: 'Aprendimos a validar antes de construir',
      que_funciono: undefined,
      que_no_funciono: undefined,
      recomendacion_futura: undefined
    }
  });
});
