import { useEffect, useRef } from 'react';
import { asset } from '../ChristmasBits';

export default function WeirdVideoBackground() {
  const video = useRef(null);
  useEffect(() => {
    const clip = video.current;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let visible = true;
    clip.muted = true;
    clip.defaultMuted = true;
    const play = () => {
      if (visible && !document.hidden && !reduced?.matches && clip.paused) clip.play().catch(() => {});
    };
    const update = () => {
      if (document.hidden || !visible || reduced?.matches) { if (!clip.paused) clip.pause(); }
      else play();
    };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      update();
    });
    observer?.observe(clip);
    const show = () => clip.classList.add('is-playing');
    const hide = () => clip.classList.remove('is-playing');
    clip.addEventListener('playing', show);
    clip.addEventListener('pause', hide);
    clip.addEventListener('canplay', play);
    window.addEventListener('pointerup', play, { passive: true });
    document.addEventListener('visibilitychange', update);
    reduced?.addEventListener('change', update);
    play();
    return () => {
      observer?.disconnect();
      clip.removeEventListener('playing', show);
      clip.removeEventListener('pause', hide);
      clip.removeEventListener('canplay', play);
      window.removeEventListener('pointerup', play);
      document.removeEventListener('visibilitychange', update);
      reduced?.removeEventListener('change', update);
      if (!clip.paused) clip.pause();
    };
  }, []);
  return <><img className="hero-poster" src={asset('/video-poster.jpg')} alt="" aria-hidden="true"/><video className="hero-film" ref={video} src={asset('/video-0-4_5s-vorwaerts-rueckwaerts.mp4')} poster={asset('/video-poster.jpg')} autoPlay={!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches} controls={false} disableRemotePlayback muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true" tabIndex={-1}/></>;
}
