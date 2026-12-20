import React, { useId } from 'react';
import type { LucideIcon } from 'lucide-react';

interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  icon?: LucideIcon;
  hint?: React.ReactNode;
  error?: string | null;
  id?: string;
  /** Contenido al final del campo (por ejemplo, un botón o un ícono de marca). */
  trailing?: React.ReactNode;
}

/** Campo de formulario de DESIGN.md › Inputs: label visible, 46px, foco rojo, error con mensaje. */
export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, icon: Icon, hint, error, id, trailing, className = '', ...rest }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
      <div className={className}>
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-foreground">
          {label}
        </label>
        <div className="relative">
          {Icon && (
            <Icon
              className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
            className={`h-[46px] w-full rounded-[10px] border bg-surface text-[15px] text-foreground transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground/80 focus:outline-none focus:ring-[3px] disabled:bg-canvas disabled:text-muted-foreground ${
              Icon ? 'pl-11' : 'pl-4'
            } ${trailing ? 'pr-12' : 'pr-4'} ${
              error
                ? 'border-danger focus:border-danger focus:ring-danger-soft'
                : 'border-line hover:border-foreground/30 focus:border-brand focus:ring-brand-soft'
            }`}
            {...rest}
          />
          {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
        </div>
        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-[13px] text-muted-foreground">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} className="mt-1.5 text-[13px] font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }
);

TextField.displayName = 'TextField';

export default TextField;

interface TextAreaFieldProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  hint?: React.ReactNode;
  id?: string;
}

/** Área de texto con el mismo tratamiento que TextField. */
export const TextAreaField: React.FC<TextAreaFieldProps> = ({ label, hint, id, className = '', ...rest }) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-foreground">
        {label}
      </label>
      <textarea
        id={inputId}
        aria-describedby={hintId}
        className="w-full rounded-[10px] border border-line bg-surface px-4 py-3 text-[15px] leading-relaxed text-foreground transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground/80 hover:border-foreground/30 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-soft"
        {...rest}
      />
      {hint && (
        <p id={hintId} className="mt-1.5 text-[13px] text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
};
