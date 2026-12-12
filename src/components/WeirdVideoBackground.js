import { useEffect, useRef, useState } from 'react';
import { asset } from '../ChristmasBits';

export default function WeirdVideoBackground({ repeated = false }) {
  const videoRef = useRef(null);
  const visibleRef = useRef(!repeated);
  const [ready, setReady] = useState(false);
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
      src={asset('/hero-smooth.mp4')}
      poster={asset('/video-poster.jpg')}
      autoPlay={!repeated} muted loop playsInline preload={repeated ? 'none' : 'auto'}
      aria-hidden="true"
      onCanPlay={() => { setReady(true); play(); }}
      onError={() => setReady(true)}
      onPlaying={() => setNeedsPlay(false)}
    />
    <img className="hero-window-frame" src={asset('/hero-window-frame.png')} alt="" aria-hidden="true"/>
    <span className="hero-window-snow" aria-hidden="true"/>
    {repeated && !ready && <span className="window-loading" role="status">weihnachtsbengels.gay<span>Video lädt …</span></span>}
    {needsPlay && <button className="hero-play" onClick={play}>Video starten ▷</button>}
  </div>;
}
