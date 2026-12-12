import { useEffect, useRef, useState } from 'react';
import { asset } from '../ChristmasBits';

const title = 'Lambs and Fish — Vela Pulsar (Ave Maria by Bach/Gounod)';
const preferenceKey = 'christmas-music-enabled';
function initiallyEnabled() {
  try { return localStorage.getItem(preferenceKey) !== 'false'; }
  catch { return true; }
}

export default function BackgroundMusic() {
  const audioRef = useRef(null);
  const wanted = useRef(initiallyEnabled());
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(!wanted.current);
  const [failed, setFailed] = useState(false);
  const soundOn = playing && !muted;

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = 0.45;
    audio.muted = !wanted.current;
    const tryPlay = event => {
      if (!wanted.current || event?.target?.closest?.('.sound-player')) return;
      audio.play()?.catch(() => { /* Wait for a user gesture if autoplay is blocked. */ });
    };
    tryPlay();
    document.addEventListener('pointerdown', tryPlay);
    document.addEventListener('keydown', tryPlay);
    return () => {
      document.removeEventListener('pointerdown', tryPlay);
      document.removeEventListener('keydown', tryPlay);
      audio.pause();
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    wanted.current = !soundOn;
    audio.muted = !wanted.current;
    setMuted(!wanted.current);
    try { localStorage.setItem(preferenceKey, String(wanted.current)); } catch {}
    if (wanted.current) audio.play()?.catch(() => setPlaying(false));
  };

  return <aside className={`sound-player ${soundOn ? 'is-playing' : ''}`} aria-label="Hintergrundmusik">
    <audio ref={audioRef} src={asset('/ Vela Pulsar Ave Maria by Bach_Gounod.mp3')} loop preload="auto"
      onPlaying={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }}/>
    <button className="sound-toggle" type="button" onClick={toggle} aria-pressed={soundOn} aria-label={soundOn ? 'Musik ausschalten' : 'Musik einschalten'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M11 5 6 9H3v6h3l5 4Z"/>
        {soundOn ? <><path d="M15 8a6 6 0 0 1 0 8"/><path d="M18 5a10 10 0 0 1 0 14"/></> : <path d="m16 9 5 6m0-6-5 6"/>}
      </svg>
    </button>
    <div className="sound-caption">
      <span className="sound-status">{failed ? 'Musik nicht verfügbar' : soundOn ? 'Es läuft' : 'Musik einschalten'}</span>
      <span className="sr-only">{title}</span>
      <div className="sound-title" aria-hidden="true"><div className="sound-marquee"><span>{title}</span><span>{title}</span></div></div>
    </div>
  </aside>;
}
