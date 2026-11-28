import * as React from 'react';
import type {LucideIcon} from 'lucide-react';
import {cn} from '../../lib/utils';

/** Painel de página: o bloco bege com borda e sombra suave. */
export function Panel({className, ...props}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn('rounded-panel border border-line bg-surface shadow-panel', className)}
      {...props}
    />
  );
}

/** Card interno, um nível acima do painel. */
export function Card({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-card border border-line bg-surface-raised shadow-card', className)}
      {...props}
    />
  );
}

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
};

/** Cabeçalho padrão de toda tela interna. */
export function PageHeader({eyebrow, title, description, actions, className}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display mt-2 text-[2rem] sm:text-[2.5rem]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-ink-2">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

type SectionTitleProps = {
  eyebrow?: string;
  title: string;
  aside?: React.ReactNode;
  className?: string;
};

export function SectionTitle({eyebrow, title, aside, className}: SectionTitleProps) {
  return (
    <div className={cn('flex items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-ink">{title}</h2>
      </div>
      {aside}
    </div>
  );
}

type BadgeTone = 'neutral' | 'info' | 'success' | 'danger' | 'warning' | 'brand';

const badgeTones: Record<BadgeTone, string> = {
  neutral: 'bg-surface-sunken text-ink-2 ring-line-strong',
  info: 'bg-info-soft text-info ring-info/15',
  success: 'bg-success-soft text-success ring-success/15',
  danger: 'bg-danger-soft text-danger ring-danger/15',
  warning: 'bg-warning-soft text-warning ring-warning/15',
  brand: 'bg-brand-soft text-brand ring-brand/15',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
  dot = false,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        badgeTones[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({icon: Icon, title, description, action, className}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-dashed border-line-strong bg-surface-raised/40 px-6 py-12 text-center',
        className,
      )}
    >
      {Icon && (
        <div className="flex size-12 items-center justify-center rounded-2xl bg-surface-sunken text-ink-3">
          <Icon className="size-5" />
        </div>
      )}
      <p className="mt-4 text-base font-semibold text-ink">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-3">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({className}: {className?: string}) {
  return <div className={cn('animate-pulse rounded-control bg-surface-sunken', className)} aria-hidden />;
}
