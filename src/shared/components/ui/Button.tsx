import * as React from 'react';
import {LoaderCircle} from 'lucide-react';
import {cn} from '../../lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'whatsapp';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Mostra um spinner e bloqueia cliques, mantendo a largura do botão. */
  loading?: boolean;
}

/*
 * Feedback no press (scale .97) e transições só das propriedades que mudam.
 * `hover:` no Tailwind 4 já fica dentro de @media (hover: hover), então não gruda no toque.
 */
const base =
  'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium ' +
  'transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out ' +
  'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ' +
  '[&_svg]:size-4 [&_svg]:shrink-0';

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-white shadow-button hover:bg-[#2a2a2a]',
  secondary: 'bg-success text-white shadow-button hover:bg-[#1a6a3a]',
  outline: 'border border-line-strong bg-surface-raised text-ink-2 shadow-control hover:border-ink-4 hover:text-ink',
  ghost: 'text-ink-2 hover:bg-ink/[0.05] hover:text-ink',
  danger: 'border border-danger-line bg-danger-soft text-danger hover:border-danger/40',
  whatsapp: 'bg-whatsapp text-white shadow-button hover:bg-whatsapp-hover',
};

export const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-control px-3.5 text-[13px]',
  md: 'h-11 rounded-control px-4 text-sm',
  lg: 'h-12 rounded-control px-6 text-[15px]',
  icon: 'size-11 rounded-control',
  'icon-sm': 'size-9 rounded-control',
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({className, variant = 'primary', size = 'md', loading = false, disabled, children, ...props}, ref) => (
    <button
      ref={ref}
      className={cn(base, buttonVariants[variant], buttonSizes[size], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className="invisible inline-flex items-center gap-2">{children}</span>
          <LoaderCircle className="absolute animate-spin [animation-duration:600ms]" aria-hidden />
        </>
      ) : (
        children
      )}
    </button>
  ),
);
Button.displayName = 'Button';

export {Button};
