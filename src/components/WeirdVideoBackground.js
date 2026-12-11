import { useEffect, useRef } from 'react';
import { asset } from '../ChristmasBits';

export default function WeirdVideoBackground() {
  const video = useRef(null);
  useEffect(() => {
    const clip = video.current;
    let visible = true;
    clip.muted = true;
    clip.defaultMuted = true;
    clip.setAttribute('muted', '');
    clip.setAttribute('playsinline', '');
    clip.setAttribute('webkit-playsinline', '');
    const play = () => {
      if (visible && !document.hidden && clip.paused) clip.play().catch(() => {});
    };
    const update = () => {
      if (document.hidden || !visible) { if (!clip.paused) clip.pause(); }
      else play();
    };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      update();
    });
    observer?.observe(clip);
    // Retry transient loading interruptions without requiring an interaction.
    let attempts = 0;
    const retry = window.setInterval(() => {
      update();
      if (++attempts >= 12) window.clearInterval(retry);
    }, 750);
    clip.addEventListener('canplay', play);
    clip.addEventListener('loadeddata', play);
    window.addEventListener('pageshow', update);
    window.addEventListener('focus', update);
    window.addEventListener('pointerup', play, { passive: true });
    document.addEventListener('visibilitychange', update);
    play();
    return () => {
      observer?.disconnect();
      window.clearInterval(retry);
      clip.removeEventListener('canplay', play);
      clip.removeEventListener('loadeddata', play);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('focus', update);
      window.removeEventListener('pointerup', play);
      document.removeEventListener('visibilitychange', update);
      if (!clip.paused) clip.pause();
    };
  }, []);
  return <><img className="hero-poster" src={asset('/video-poster.jpg')} alt="" aria-hidden="true"/><video className="hero-film" ref={video} src={asset('/hero-autoplay.mp4')} poster={asset('/video-poster.jpg')} autoPlay controls={false} disableRemotePlayback muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true" tabIndex={-1}/></>;
}
