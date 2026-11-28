import * as React from 'react';
import type {LucideIcon} from 'lucide-react';
import {cn} from '../../lib/utils';

/* Estilo compartilhado por Input, Select e Textarea. */
export const fieldBase =
  'w-full rounded-control border border-line-strong bg-surface-raised text-[15px] text-ink shadow-control ' +
  'placeholder:text-ink-4 transition-[border-color,box-shadow] duration-150 ease-out ' +
  'hover:border-ink-4 focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/[0.07] ' +
  'disabled:cursor-not-allowed disabled:opacity-50 ' +
  'aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/10';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Ícone à esquerda, dentro do campo. */
  icon?: LucideIcon;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({className, type, icon: Icon, ...props}, ref) => {
    const input = (
      <input
        type={type}
        ref={ref}
        className={cn(fieldBase, 'h-11 px-3.5', Icon && 'pl-10', className)}
        {...props}
      />
    );

    if (!Icon) return input;

    return (
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-4"
          aria-hidden
        />
        {input}
      </div>
    );
  },
);
Input.displayName = 'Input';

const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({className, children, ...props}, ref) => (
    <select
      ref={ref}
      className={cn(
        fieldBase,
        'h-11 appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2016%2016%27%20fill%3D%27none%27%20stroke%3D%27%236b655d%27%20stroke-width%3D%271.6%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M4%206l4%204%204-4%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.875rem_center] bg-no-repeat pl-3.5 pr-10',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
);
Select.displayName = 'Select';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({className, ...props}, ref) => (
    <textarea
      ref={ref}
      className={cn(fieldBase, 'min-h-28 resize-y px-3.5 py-3 leading-6', className)}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';

type FieldProps = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
};

/** Rótulo + campo + dica/erro, com espaçamento consistente. */
function Field({label, htmlFor, required, hint, error, className, children}: FieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink-2">
        {label}
        {required && (
          <span className="ml-0.5 text-ink-4" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p className="text-[13px] text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13px] text-ink-3">{hint}</p>
      ) : null}
    </div>
  );
}

export {Input, Select, Textarea, Field};
