export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.12 8.12 0 1 1-4.2 15.08l-.3-.18-3.02.88.9-2.94-.2-.31A8.12 8.12 0 0 1 12.05 3.8ZM8.5 7.3c-.18 0-.46.06-.7.33-.24.26-.92.9-.92 2.19 0 1.29.94 2.53 1.07 2.71.13.17 1.82 2.9 4.48 3.95 2.22.88 2.67.7 3.15.66.48-.04 1.55-.63 1.77-1.24.22-.61.22-1.13.15-1.24-.06-.11-.24-.18-.5-.31-.27-.13-1.56-.77-1.8-.86-.24-.09-.42-.13-.6.13-.17.27-.68.86-.83 1.04-.15.17-.3.2-.57.06-.26-.13-1.11-.41-2.12-1.31a7.93 7.93 0 0 1-1.46-1.82c-.15-.27-.02-.41.11-.54.12-.12.27-.31.4-.47.13-.15.17-.26.26-.44.09-.17.04-.33-.02-.46-.07-.13-.58-1.44-.82-1.97-.2-.47-.42-.4-.6-.41H8.5Z" />
    </svg>
  );
}

export function LogoMark({ className = "size-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className={className}>
      <rect width="44" height="44" rx="11" fill="#1f5eff" />
      <path d="M10.5 31.5v-19l11.5 12 11.5-12v19" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="22" cy="33" r="2.6" fill="#ffab2e" />
    </svg>
  );
}
