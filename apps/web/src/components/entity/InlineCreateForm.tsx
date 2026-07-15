import { Plus } from 'lucide-react';
import { FormEvent, useState } from 'react';

export type InlineField = {
  label: string;
  name: string;
  options?: Array<{ label: string; value: string }>;
  required?: boolean;
  type: 'date' | 'number' | 'select' | 'text';
};

type InlineCreateFormProps = {
  fields: InlineField[];
  pending: boolean;
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<void>;
};

function emptyValues(fields: InlineField[]) {
  return Object.fromEntries(fields.map((field) => [field.name, '']));
}

export function InlineCreateForm({ fields, pending, submitLabel, onSubmit }: InlineCreateFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() => emptyValues(fields));
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      await onSubmit(values);
      setValues(emptyValues(fields));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'No se pudo crear.');
    }
  }

  return (
    <form className="inline-create-form" onSubmit={handleSubmit}>
      <div className="inline-create-fields">
        {fields.map((field) => (
          <label key={field.name}>
            <span>{field.label}</span>
            {field.type === 'select' ? (
              <select
                onChange={(event) =>
                  setValues((current) => ({ ...current, [field.name]: event.target.value }))
                }
                required={field.required}
                value={values[field.name] ?? ''}
              >
                <option value="">Seleccionar</option>
                {(field.options ?? []).map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            ) : (
              <input
                onChange={(event) =>
                  setValues((current) => ({ ...current, [field.name]: event.target.value }))
                }
                required={field.required}
                type={field.type}
                value={values[field.name] ?? ''}
              />
            )}
          </label>
        ))}
        <button className="button button-secondary" disabled={pending} type="submit">
          <Plus aria-hidden="true" size={14} />
          {pending ? 'Agregando…' : submitLabel}
        </button>
      </div>
      {error ? (
        <p className="inline-create-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
