import { useEffect, useId, useRef, type ReactNode } from "react";
import { AdminIcon } from "./AdminIcons";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  children: ReactNode;
  footer?: ReactNode;
}

const WIDTH_MAP = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-3xl",
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = "lg",
  children,
  footer,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;

    const raf = window.requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const firstInput = container.querySelector<HTMLElement>(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled])',
      );
      const firstFocusable = firstInput ?? container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? container).focus();
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;

      const container = dialogRef.current;
      if (!container) return;
      const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", handleKey);
      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="fixed inset-0 bg-[#131a15]/35 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`admin-modal-enter relative z-10 w-full ${WIDTH_MAP[maxWidth]} max-h-[90vh] flex flex-col rounded-[var(--r-lg,26px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] shadow-xl overflow-hidden outline-none`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--hair,#e3e7e4)]">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-bold tracking-tight text-[var(--ink,#131a15)]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs mt-0.5 text-[var(--muted,#646d67)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="shrink-0 h-10 w-10 sm:h-9 sm:w-9 rounded-full flex items-center justify-center bg-[var(--panel,#f5f6f5)] text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] transition cursor-pointer"
          >
            <AdminIcon name="close" className="w-4 h-4" />
          </button>
        </div>

        <div className="admin-scroll flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-full px-4 py-2 text-xs font-semibold border border-[var(--hair,#e3e7e4)] text-[var(--ink,#131a15)] hover:bg-black/5 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={loading}
            className="admin-btn-danger rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Deleting..." : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div className="shrink-0 rounded-full p-2.5 bg-[#fef3f2] text-[#d92d20]">
          <AdminIcon name="alert" className="w-5 h-5" />
        </div>
        <p className="text-sm leading-relaxed text-[var(--muted,#646d67)]">{description}</p>
      </div>
    </Modal>
  );
}
