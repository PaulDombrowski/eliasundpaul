import { asset } from '../ChristmasBits';

// An animated image needs no media playback permission, even on a first visit.
export default function WeirdVideoBackground() {
  return <>
    <img className="hero-poster" src={asset('/video-poster.jpg')} alt="" aria-hidden="true"/>
    <img className="hero-film" src={asset('/hero-loop.webp')} alt="" aria-hidden="true" fetchpriority="high" loading="eager"/>
  </>;
}
