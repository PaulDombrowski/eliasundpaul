import React, { useState } from 'react';
import { asset } from './ChristmasBits';
import { tracks } from './archiveData';
import './App.css';
import WeirdVideoBackground from './components/WeirdVideoBackground';
import { currentPlaylist } from './currentPlaylist';
import ScrollEffects from './components/ScrollEffects';
import SnowEffect from './components/background';
import ArrowIcon from './components/ArrowIcon';
import BackgroundMusic from './components/BackgroundMusic';

const windowVideos = {
  2026: { src: '/window-2.mp4', poster: '/window-2-poster.jpg' },
  2025: { src: '/window-4.mp4', poster: '/window-4-poster.jpg' },
  2024: { src: '/window-3.mp4', poster: '/window-3-poster.jpg' },
};

const editions = [
  { year: 2026, title: currentPlaylist.title, front: '/9.png', back: '/10.png', portrait: true, current: true, id: currentPlaylist.spotify ? currentPlaylist.spotify.split('/playlist/')[1]?.split('?')[0] : undefined },
  { year: 2025, title: 'we prayed to archangel algorithm for sugarcoated christmas reveries', front: '/2025v.png', back: '/2025h.png', id: '0E7NMDAxrEIz2vvQGgUUJq' },
  { year: 2024, title: 'U might be the reason for the Christmas season', front: '/2024v.jpg', back: '/2024r.jpg', id: '1Y8WvSQlEhZDeFoPmQM6Os' },
  { year: 2023, title: 'House of Cherubim', front: '/2023v.jpg', back: '/2023r.jpg', id: '5rDEvWjqxY1HIkLZ6ebw4i' },
  { year: 2022, title: 'All Caroling (oh, ah, oh)', id: '4A7XXZMGnOdX1mOrsofQyw' },
  { year: 2021, title: 'If I was a DJ sent from heaven to heal you', id: '3DQpDTb8kCe4gxNfOAg776' },
];

function ArchiveEntry({ edition }) {
  const [paused, setPaused] = useState(false);
  const { year, title, front, back, id } = edition;
  const songs = tracks[year];
  return <section className="year-chapter" aria-labelledby={`year-${year}`}>
    <header className="chapter-heading">
      <h2 id={`year-${year}`}>{year}</h2>
      <p className="chapter-title">{title}</p>
    </header>
    {front && <button className={`chapter-card ${edition.portrait || year === 2025 ? 'is-portrait' : ''} ${paused ? 'is-paused' : ''}`} onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={`Postkarte ${year}: Drehung ${paused ? 'fortsetzen' : 'anhalten'}`}>
      <span className="chapter-card-inner"><img className="card-front" src={asset(front)} alt={`Postkarte ${year}, Vorderseite`} loading="lazy"/><img className="card-back" src={asset(back)} alt={`Postkarte ${year}, Rückseite`} loading="lazy"/></span>
    </button>}
    <div className="chapter-info">
      {songs ? <details className="chapter-tracks"><summary>Trackliste <span>{songs.length} Songs <span aria-hidden="true"><ArrowIcon/></span></span></summary><ol>{songs.map((song, index) => <li key={`${index}-${song}`}>{song}</li>)}</ol></details> : <p className="chapter-note">Die Trackliste für {year} folgt.</p>}
      <div className="chapter-links">
        {id ? <a href={`https://open.spotify.com/playlist/${id}`} target="_blank" rel="noreferrer" aria-label={`Playlist ${year} auf Spotify öffnen`}>Spotify <span aria-hidden="true"><ArrowIcon/></span></a> : <span className="chapter-note">Playlist-Link folgt</span>}
        {edition.current && currentPlaylist.tidal && <a href={currentPlaylist.tidal} target="_blank" rel="noreferrer">Tidal <span aria-hidden="true"><ArrowIcon/></span></a>}
        {!edition.current && front && <a href={`/history/${year}/index.html`} target="_blank" rel="noreferrer">Website {year} <span aria-hidden="true"><ArrowIcon/></span></a>}
      </div>
    </div>
  </section>;
}

export default function App() {
  return <div className="christmas-film-page">
    <SnowEffect/>
    <BackgroundMusic/>
    <ScrollEffects/>
    <section className="film-hero" id="top" aria-label="Weihnachtsvideo">
      <WeirdVideoBackground/>
      <a className="scroll-invitation" href="#postcard-archive" aria-label="Zum Postkartenarchiv scrollen"><span>scroll</span><span className="scroll-arrow" aria-hidden="true"><ArrowIcon direction="down"/></span></a>
    </section>
    <main id="postcard-archive" className="red-archive" aria-label="Unser Weihnachtsarchiv">
      {editions.map(edition => <React.Fragment key={edition.year}>
        <ArchiveEntry edition={edition}/>
        {windowVideos[edition.year] && <div className="chapter-window"><WeirdVideoBackground repeated {...windowVideos[edition.year]}/></div>}
      </React.Fragment>)}
      <footer className="archive-footer"><a href="#top">Zurück nach oben <ArrowIcon direction="up"/></a></footer>
    </main>
  </div>;
}
