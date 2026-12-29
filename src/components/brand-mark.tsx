export function BrandMark() {
  return (
    <span className="brand-lockup">
      <svg className="brand-mark" viewBox="0 0 48 48" role="img" aria-label="Biblioteca Digital">
        <defs><linearGradient id="brand-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7468ff"/><stop offset="1" stopColor="#21c6a5"/></linearGradient></defs>
        <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#brand-gradient)"/>
        <path d="M11 14.5c5.1-1.6 9.5-.8 13 2.2v18c-3.5-3-7.9-3.8-13-2.2v-18Zm26 0c-5.1-1.6-9.5-.8-13 2.2v18c3.5-3 7.9-3.8 13-2.2v-18Z" fill="none" stroke="white" strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M15 20h5m-5 5h5m8-5h5m-5 5h5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
      <span>Biblioteca Digital</span>
    </span>
  );
}