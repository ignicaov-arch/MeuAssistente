import type { ReactNode } from 'react';

export function ModalBackdrop({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}
