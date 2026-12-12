import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  widthClass = 'w-full max-w-md',
  children,
  footer,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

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

  const positionClasses =
    side === 'left'
      ? 'mr-auto ml-0 rounded-r-2xl'
      : 'ml-auto mr-0 rounded-l-2xl';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      closedby="any"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onPointerDown={(e) => {
        if (!dialogRef.current) return;
        pressedOutsideRef.current = isPointerOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if (!dialogRef.current) return;
        if (pressedOutsideRef.current && isPointerOutside(e, dialogRef.current)) {
          handleClose();
        }
        pressedOutsideRef.current = false;
      }}
      className={[
        'm-0 h-[100dvh] max-h-[100dvh] border-border bg-surface p-0 text-ink shadow-card',
        side === 'left' ? 'border-r' : 'border-l',
        'open:flex open:flex-col',
        positionClasses,
        widthClass,
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 bg-surface">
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
          aria-label="Close drawer"
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 -my-2 rounded-xl text-muted hover:text-ink hover:bg-mint transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

      {footer && (
        <div className="border-t border-border bg-page/80 px-5 py-4">{footer}</div>
      )}
    </dialog>
  );
}
