import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
}) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose?.();
  };

  const isPointerOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      closedby={closeOnBackdrop ? 'any' : 'closerequest'}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onPointerDown={(e) => {
        if (!closeOnBackdrop || !dialogRef.current) return;
        pressedOutsideRef.current = isPointerOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if (!closeOnBackdrop || !dialogRef.current) return;
        if (pressedOutsideRef.current && isPointerOutside(e, dialogRef.current)) {
          handleClose();
        }
        pressedOutsideRef.current = false;
      }}
      className={[
        'w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-0 text-ink shadow-card',
        'open:flex open:flex-col max-h-[90dvh]',
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="min-w-0">
          {title && (
            <h1 id={titleId} className="text-lg font-bold text-ink truncate">
              {title}
            </h1>
          )}
          {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close modal"
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 -my-2 rounded-xl text-muted hover:text-ink hover:bg-mint transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

      {footer && (
        <div className="border-t border-border bg-page/70 px-5 py-3.5 flex flex-wrap items-center justify-end gap-2.5 rounded-b-2xl">
          {footer}
        </div>
      )}
    </dialog>
  );
}
