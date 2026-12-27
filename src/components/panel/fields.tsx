import { useId, type ReactNode } from 'react';
import styles from './Panel.module.css';

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  rows?: number;
  type?: 'text' | 'email' | 'tel' | 'url';
  maxLength?: number;
  inputMode?: 'numeric';
  placeholder?: string;
  lang?: string;
};

export function Field({ label, value, onChange, error, hint, rows, ...rest }: FieldProps) {
  const id = useId();
  const note = error || hint;
  const shared = {
    ...rest,
    id,
    value,
    'aria-describedby': note ? `${id}-uwaga` : undefined,
    'aria-invalid': error ? true : undefined,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {rows ? <textarea rows={rows} {...shared} /> : <input {...shared} />}
      {note && (
        <p id={`${id}-uwaga`} className={error ? styles.error : styles.hint}>
          {note}
        </p>
      )}
    </div>
  );
}

type SelectProps<T extends string> = {
  label: string;
  value: T;
  options: Record<T, { pl: string }>;
  onChange: (value: T) => void;
};

export function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {(Object.keys(options) as T[]).map((key) => (
          <option key={key} value={key}>
            {options[key].pl}
          </option>
        ))}
      </select>
    </label>
  );
}

type CheckProps = { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode };

export function Check({ checked, onChange, children }: CheckProps) {
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{children}</span>
    </label>
  );
}
