import * as React from 'react';
import {X} from 'lucide-react';
import {Button, type ButtonProps} from './Button';
import {cn} from '../../lib/utils';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  /** Impede fechar por ESC/clique fora enquanto algo está salvando. */
  dismissible?: boolean;
};

/*
 * <dialog> nativo: foco preso, ESC e camada superior de graça.
 * Animação em CSS (index.css → .ui-dialog): entra de scale(.96) + fade em 200ms ease-out,
 * sai mais rápido. Modal fica centralizado (não é ancorado a um gatilho).
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  dismissible = true,
}: DialogProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn('ui-dialog', className)}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold tracking-[-0.02em] text-ink">
            {title}
          </h2>
          {dismissible && (
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Fechar" className="-mr-2 -mt-1">
              <X />
            </Button>
          )}
        </div>
        {description && (
          <div id={descriptionId} className="mt-2 text-sm leading-6 text-ink-2">
            {description}
          </div>
        )}
        {children && <div className="mt-5">{children}</div>}
      </div>
      {footer && (
        <div className="flex flex-col-reverse gap-2 border-t border-line bg-surface-sunken/60 px-6 py-4 sm:flex-row sm:justify-end sm:px-7">
          {footer}
        </div>
      )}
    </dialog>
  );
}

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: ButtonProps['variant'];
  loading?: boolean;
  icon?: React.ReactNode;
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone = 'primary',
  loading = false,
  icon,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      dismissible={!loading}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {icon}
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
