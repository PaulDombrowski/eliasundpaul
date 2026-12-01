import React, { useState } from 'react';
export const asset = path => process.env.PUBLIC_URL + path;
export function MemoryCard({ year, eager = false }) {
 const [back, setBack] = useState(false);
 return <figure className="dated-postcard">
  <figcaption><strong>{year}</strong><span>eine kleine Weihnachtsbotschaft</span></figcaption>
  <button className="memory-card" aria-label={`Postkarte ${year}: ${back ? 'Vorderseite' : 'Rückseite'} ansehen`} aria-pressed={back} onClick={() => setBack(!back)}>
   <img loading={eager ? 'eager' : 'lazy'} src={asset(year === 2025 ? `/2025${back ? 'h' : 'v'}.png` : `/${year}${back ? 'r' : 'v'}.jpg`)} alt={`Postkarte ${year}: ${back ? 'Rückseite' : 'Vorderseite'}`} />
   <span>↻ {year} · {back ? 'Rückseite' : 'Vorderseite'} · zum Wenden klicken</span>
  </button>
 </figure>;
}
export function Gif({ name, className = '', still = false }) { return <img className={`kitsch-gif ${className}`} src={asset(`/gifs/${name}.${still ? 'png' : 'gif'}`)} alt="" aria-hidden="true" loading="lazy" />; }
export function Bow({ className = '' }) { return <svg className={`ribbon-bow ${className}`} viewBox="0 0 220 150" fill="none" aria-hidden="true"><path d="M106 61C78 7 20 11 21 37c1 32 49 41 85 30ZM115 61c28-54 86-50 85-24-1 32-49 41-85 30Z" fill="#db849b" stroke="#b9617e" strokeWidth="2"/><path d="M100 68C80 86 73 113 61 140l30-11 12 16c3-31 11-50 10-72M118 68c20 18 27 45 39 72l-30-11-12 16c-3-31-11-50-10-72" fill="#e8a4b5" stroke="#b9617e" strokeWidth="2"/><path d="M105 58C83 36 54 26 32 31m84 27c22-22 51-32 73-27" stroke="#f5c7d1" strokeWidth="5"/><rect x="98" y="51" width="26" height="27" rx="9" fill="#edb2c2" stroke="#b9617e" strokeWidth="2"/></svg>; }
