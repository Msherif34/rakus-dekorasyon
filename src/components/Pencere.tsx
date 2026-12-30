"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Yerel <dialog>: odak tuzağı ve Esc tarayıcıdan gelir. AnimatePresence içinde kullanılır; kapanınca odak geri döner. */
export function Pencere({ etiket, kapat, className, children, id }: { etiket: string; kapat: () => void; className?: string; children: ReactNode; id?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current, onceki = document.activeElement as HTMLElement | null;
    if (d && !d.open) d.showModal();
    return () => { d?.close(); onceki?.focus({ preventScroll: true }); };
  }, []);
  return (
    <dialog ref={ref} id={id} aria-label={etiket} data-lenis-prevent onCancel={(e) => { e.preventDefault(); kapat(); }} className={`fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent ${className ?? ""}`}>
      {children}
    </dialog>
  );
}
