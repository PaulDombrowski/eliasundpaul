import { useEffect, useRef } from 'react';

export default function ScrollEffects() {
  const progress = useRef(null);
  useEffect(() => {
    const targets = document.querySelectorAll('.chapter-heading, .chapter-card, .chapter-info, .archive-footer');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const observer = typeof IntersectionObserver === 'undefined' || reduced?.matches ? null : new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    targets.forEach(target => {
      if (observer) {
        target.classList.add('scroll-reveal');
        observer.observe(target);
      }
    });
    // Restart each visit from the front, then allow two seconds to look at it.
    const cards = document.querySelectorAll('.chapter-card');
    const cardObserver = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
    }, { threshold: 0 });
    cards.forEach(card => {
      if (cardObserver) cardObserver.observe(card);
      else card.classList.add('is-visible');
    });
    let frame;
    const update = () => {
      frame = null;
      const available = document.documentElement.scrollHeight - window.innerHeight;
      const position = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
      progress.current?.style.setProperty('--reading-progress', position);
    };
    const schedule = () => {
      if (frame == null) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      observer?.disconnect();
      cardObserver?.disconnect();
      cards.forEach(card => card.classList.remove('is-visible'));
      targets.forEach(target => target.classList.remove('scroll-reveal', 'is-revealed'));
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame != null) cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={progress} className="reading-progress" aria-hidden="true"/>;
}
