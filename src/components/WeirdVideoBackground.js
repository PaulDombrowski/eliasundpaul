import { useRef, useState } from 'react';
import { asset } from '../ChristmasBits';

export default function WeirdVideoBackground() {
  const videoRef = useRef(null);
  const [needsPlay, setNeedsPlay] = useState(false);

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const attempt = video.play();
    attempt?.catch(() => setNeedsPlay(true));
  };

  return <div className="hero-window">
    <video
      ref={videoRef}
      className="hero-film"
      src={asset('/hero-smooth.mp4')}
      poster={asset('/video-poster.jpg')}
      autoPlay muted loop playsInline preload="auto"
      aria-hidden="true"
      onCanPlay={play}
      onPlaying={() => setNeedsPlay(false)}
    />
    <img className="hero-window-frame" src={asset('/hero-window-frame.png')} alt="" aria-hidden="true"/>
    <span className="hero-window-snow" aria-hidden="true"/>
    {needsPlay && <button className="hero-play" onClick={play}>Video starten ▷</button>}
  </div>;
}
