import React, { useState } from 'react';
import { asset } from './ChristmasBits';
import { tracks } from './archiveData';
import './App.css';

const editions = [
  { year: 2025, title: 'Sugarcoated Christmas reveries', front: '/2025v.png', back: '/2025h.png', id: '0E7NMDAxrEIz2vvQGgUUJq' },
  { year: 2024, title: 'U might be the reason for the Christmas season', front: '/2024v.jpg', back: '/2024r.jpg', id: '1Y8WvSQlEhZDeFoPmQM6Os' },
  { year: 2023, title: 'House of Cherubim', front: '/2023v.jpg', back: '/2023r.jpg', id: '5rDEvWjqxY1HIkLZ6ebw4i' },
  { year: 2022, title: 'All Caroling (oh, ah, oh)', id: '4A7XXZMGnOdX1mOrsofQyw' },
  { year: 2021, title: 'If I was a DJ sent from heaven to heal you', id: '3DQpDTb8kCe4gxNfOAg776' },
];

function WebsiteLink({ year }) {
  const [preview, setPreview] = useState(false);
  return <div className="website-link" onMouseEnter={() => setPreview(true)} onMouseLeave={() => setPreview(false)} onFocus={() => setPreview(true)} onBlur={() => setPreview(false)} onKeyDown={event => { if (event.key === 'Escape') setPreview(false); }}>
    <a href={`/history/${year}/index.html`} target="_blank" rel="noreferrer">Alte Website {year} öffnen</a>
    {preview && <div className="website-preview" aria-hidden="true" inert=""><iframe title={`Vorschau der Website ${year}`} src={`/history/${year}/index.html`} tabIndex={-1}/></div>}
  </div>;
}

function ArchiveEntry({ edition }) {
  const [open, setOpen] = useState(false);
  const { year, title, front, back, id } = edition;
  return <section className="archive-entry" aria-labelledby={`year-${year}`}>
    <h2 id={`year-${year}`}>{year}</h2>
    <p className="playlist-name">{title}</p>
    <button className={`postcard ${year === 2025 ? 'postcard-portrait' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`archive-${year}`} aria-label={`${year}: ${open ? 'Archiv schließen' : 'Archiv öffnen'}`}>
      {front ? <span className="postcard-inner"><img className="postcard-front" src={asset(front)} alt={`Postkarte ${year}, Vorderseite`} loading="lazy"/><img className="postcard-back" src={asset(back)} alt={`Postkarte ${year}, Rückseite`} loading="lazy"/></span> : <span>Playlist {year} {open ? 'schließen' : 'öffnen'}</span>}
    </button>
    {open && <div id={`archive-${year}`} className="archive-details">
      <h3>{title}</h3>
      <a href={`https://open.spotify.com/playlist/${id}`} target="_blank" rel="noreferrer">Playlist {year} auf Spotify öffnen</a>
      <details className="track-list"><summary>Trackliste ({tracks[year].length} Songs)</summary><ol>{tracks[year].map(track => <li key={track}>{track}</li>)}</ol></details>
      {front ? <WebsiteLink year={year}/> : <p>Für dieses Jahr ist keine alte Website oder Postkarte im Archiv erhalten.</p>}
    </div>}
  </section>;
}

export default function App() {
  return <main className="archive"><h1>Angelic Ambience – Archiv</h1>{editions.map(edition => <ArchiveEntry key={edition.year} edition={edition}/>)}</main>;
}
