import { useEffect, useRef, useState } from 'react';
import { asset } from '../ChristmasBits';

export default function WeirdVideoBackground({ repeated = false, src = '/hero-smooth.mp4', poster = '/video-poster.jpg' }) {
  const videoRef = useRef(null);
  const visibleRef = useRef(!repeated);
  const [needsPlay, setNeedsPlay] = useState(false);

  const play = () => {
    const video = videoRef.current;
    if (!video || !visibleRef.current) return;
    video.muted = true;
    const attempt = video.play();
    attempt?.catch(() => setNeedsPlay(true));
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries[0].isIntersecting;
      visibleRef.current = visible;
      if (visible) {
        video.muted = true;
        video.play()?.catch(() => setNeedsPlay(true));
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return <div className="hero-window">
    <video
      ref={videoRef}
      className="hero-film"
      src={asset(src)}
      poster={asset(poster)}
      autoPlay={!repeated} muted loop playsInline preload={repeated ? 'none' : 'auto'}
      aria-hidden="true"
      onCanPlay={play}
      onPlaying={() => setNeedsPlay(false)}
    />
    <img className="hero-window-frame" src={asset('/hero-window-frame.png')} alt="" aria-hidden="true"/>
    <span className="hero-window-snow" aria-hidden="true"/>
    {needsPlay && <button className="hero-play" onClick={play} aria-label="Video starten">
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M12 8.5v15l12-7.5Z" fill="currentColor"/></svg>
    </button>}
  </div>;
}
