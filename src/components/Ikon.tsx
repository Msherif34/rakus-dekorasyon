const YOL = {
  kamera: <><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.5" /></>,
  wa: <><path d="M4 20l1.3-4.2A8 8 0 1 1 8.5 19z" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l.8-1.9-2.1-1-1 .9c-1.1-.5-1.8-1.3-2.3-2.3l.9-1-.9-2z" /></>,
  ig: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.7" /><path d="M16.5 7.5h.01" /></>,
  tel: <path d="M5 4h4l1.5 5L8 10.500a12 12 0 0 0 5.500 5.500l1.500-2.500 5 1.500v4c0 .6-.4 1-1 1A15 15 0 0 1 4 5c0-.6.4-1 1-1z" />,
  yer: <><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></>,
  saat: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7v5l3.500 2" /></>,
  ok: <path d="M5 12h14M13 6l6 6-6 6" />,
  sol: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arti: <path d="M12 5v14M5 12h14" />,
  eksi: <path d="M5 12h14" />,
  sifirla: <><path d="M5 12a7 7 0 1 0 2.300-5.200" /><path d="M5 4v4h4" /></>,
  kup: <><path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z" /><path d="M4 7.500l8 4.500 8-4.500M12 12v9" /></>,
  kapat: <path d="M6 6l12 12M18 6L6 18" />,
  tik: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  duraklat: <path d="M9 6v12M15 6v12" />,
  oynat: <path d="M8 5.500v13l10.500-6.500z" />,
} as const;

export function Ikon({ ad, className = "size-[1.375rem]" }: { ad: keyof typeof YOL; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`flex-none ${className}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {YOL[ad]}
    </svg>
  );
}
