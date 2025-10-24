import React from "react";
import { cn } from "../../lib/cn";

export function Dialog({
  open,
  onClose,
  titleId,
  children,
}: {
  open: boolean;
  onClose: () => void;
  titleId?: string;
  children: React.ReactNode;
}) {
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const previouslyFocused = React.useRef<HTMLElement | null>(null);

  // Keep latest onClose in a ref so the keydown handler stays stable
  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // ✅ Run only when `open` flips true/false
  React.useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;

    // Only move focus if it's NOT already inside the dialog
    const alreadyInside = contentRef.current?.contains(document.activeElement);
    if (!alreadyInside) {
      const firstFocusable = contentRef.current?.querySelector<HTMLElement>(
        '[data-autofocus], input, textarea, select, button, [tabindex]:not([tabindex="-1"])',
      );
      firstFocusable?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      // restore focus to the opener
      previouslyFocused.current?.focus?.();
    };
  }, [open]); // <-- only depends on `open`

  if (!open) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Close only when clicking the backdrop itself
    if (e.target === e.currentTarget) onCloseRef.current();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 overlay-strong"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={contentRef}
        className={cn(
          "bg-surface border border-border rounded-3xl",
          "max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl",
        )}
      >
        {children}
      </div>
    </div>
  );
}
