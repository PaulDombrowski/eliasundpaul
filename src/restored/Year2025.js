
import React, { useEffect, useRef, useState } from 'react';
import Content from './Year2025Content';

function Year2025({ paused = false }) {
  const modelSrc = process.env.PUBLIC_URL + '/regal.glb';
  const modelRef = useRef(null);
  const tiltRef = useRef(0);
  const intervalRef = useRef(null);
  const restartTimeoutRef = useRef(null);
  const scrollPauseRef = useRef(null);
  const [iosPaused, setIosPaused] = useState(false);
  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent);
  const posterSrc = process.env.PUBLIC_URL + '/alt/1.png';

  useEffect(() => {
    if (paused) return;
    const el = modelRef.current;
    if (!el) return;

    const isSmall = window.innerWidth <= 768;
    const baseOrbit = isSmall
      ? { theta: -18, phi: 18, radius: 62 }
      : { theta: -18, phi: 18, radius: 62 };
    const spinSpeed = isSmall ? 1.05 : 0.85;
    const swingAmpTheta = isSmall ? 14 : 10;
    const swingOffset = isSmall ? 10 : 8;
    const swingSpeed = 0.28;
    const radiusOscAmp = isSmall ? 3.4 : 2.4;
    const radiusOscSpeed = 0.34;
    const tiltOscAmp = isSmall ? 7 : 5;
    const tiltOscSpeed = 0.24;
    const intervalMs = 80;
    let lastTime = Date.now();
    let totalElapsed = 0;
    tiltRef.current = baseOrbit.phi;

    if (isIOS) {
      // Mini-Intro auf iOS, dann stehen lassen
      const startOrbit = {
        theta: baseOrbit.theta + 8,
        phi: baseOrbit.phi + 2,
        radius: baseOrbit.radius + 6,
      };
      const duration = 1000;
      let rafId;
      let startTime;

      const iosIntro = (ts) => {
        if (!startTime) startTime = ts;
        const t = Math.min((ts - startTime) / duration, 1);
        const ease = t * t * (3 - 2 * t);
        const theta =
          startOrbit.theta + (baseOrbit.theta - startOrbit.theta) * ease;
        const phi =
          startOrbit.phi + (baseOrbit.phi - startOrbit.phi) * ease;
        const radius =
          startOrbit.radius + (baseOrbit.radius - startOrbit.radius) * ease;
        el.setAttribute('camera-orbit', `${theta}deg ${phi}deg ${radius}%`);
        if (t < 1) {
          rafId = requestAnimationFrame(iosIntro);
        }
      };

      rafId = requestAnimationFrame(iosIntro);

      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }

    const tick = () => {
      const now = Date.now();
      const elapsed = (now - lastTime) / 1000;
      lastTime = now;
      totalElapsed += elapsed;
      const theta =
        baseOrbit.theta +
        swingOffset +
        spinSpeed * totalElapsed +
        swingAmpTheta * Math.sin(totalElapsed * swingSpeed);
      const radius =
        baseOrbit.radius + radiusOscAmp * Math.sin(totalElapsed * radiusOscSpeed);
      const phi =
        tiltRef.current + tiltOscAmp * Math.sin(totalElapsed * tiltOscSpeed);
      el.setAttribute(
        'camera-orbit',
        `${theta}deg ${phi}deg ${radius}%`
      );
    };

    const startAnim = () => {
      if (intervalRef.current) return;
      if (isIOS && iosPaused) return;
      tick();
      intervalRef.current = setInterval(tick, intervalMs);
    };

    const stopAnim = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = null;
      }
      if (scrollPauseRef.current) {
        clearTimeout(scrollPauseRef.current);
        scrollPauseRef.current = null;
      }
    };

    // iOS: minimale Startanimation, dann pausiert; andere starten normal
    if (isIOS) {
      let iosStep = 0;
      const iosSpin = () => {
        iosStep += 0.02;
        const theta = baseOrbit.theta + Math.sin(iosStep) * 2; // sanfter Hauch
        el.setAttribute(
          'camera-orbit',
          `${theta}deg ${baseOrbit.phi}deg ${baseOrbit.radius}%`
        );
        if (iosStep < Math.PI) {
          requestAnimationFrame(iosSpin);
        }
      };
      iosSpin();
    } else {
      startAnim();
    }

    const handleUserControlStart = () => {
      setIosPaused(false);
      stopAnim();
    };

    const handleUserControlEnd = () => {
      // Anim nach kurzer Pause wieder anlaufen lassen
      setIosPaused(false);
      restartTimeoutRef.current = setTimeout(() => {
        startAnim();
      }, 1400);
    };

    const elRefCurrent = el;
    elRefCurrent.addEventListener('pointerdown', handleUserControlStart, {
      passive: true,
    });
    elRefCurrent.addEventListener('touchstart', handleUserControlStart, {
      passive: true,
    });
    if (!isIOS) {
      elRefCurrent.addEventListener('pointerup', handleUserControlEnd, {
        passive: true,
      });
      elRefCurrent.addEventListener('touchend', handleUserControlEnd, {
        passive: true,
      });
    }

    const handleScrollPause = () => {
      if (isIOS) return; // iOS: nicht während Scrollen animieren
      stopAnim();
      scrollPauseRef.current = setTimeout(() => {
        startAnim();
      }, 900);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!isIOS) startAnim();
          } else {
            stopAnim();
          }
        });
      },
      { threshold: 0.1 }
    );
    io.observe(elRefCurrent);

    const handleContextLost = () => {
      stopAnim();
      setIosPaused(true);
      // Nutzer kann per Poster neu laden
      elRefCurrent.showPoster?.();
    };
    elRefCurrent.addEventListener('contextlost', handleContextLost);

    window.addEventListener('scroll', handleScrollPause, { passive: true });

    return () => {
      stopAnim();
      if (scrollPauseRef.current) {
        clearTimeout(scrollPauseRef.current);
        scrollPauseRef.current = null;
      }
      io.disconnect();
      window.removeEventListener('scroll', handleScrollPause);
      elRefCurrent.removeEventListener('pointerdown', handleUserControlStart);
      elRefCurrent.removeEventListener('touchstart', handleUserControlStart);
      if (!isIOS) {
        elRefCurrent.removeEventListener('pointerup', handleUserControlEnd);
        elRefCurrent.removeEventListener('touchend', handleUserControlEnd);
      }
      elRefCurrent.removeEventListener('contextlost', handleContextLost);
    };
  }, [paused, iosPaused, isIOS]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY || 0;
      document.documentElement.style.setProperty(
        '--scroll-pos',
        y.toString()
      );
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="start-root">
      <div className="christmas-bg" />

      <section className="model-hero">
        <model-viewer
          ref={modelRef}
          src={modelSrc}
          alt="Regal"
          camera-controls
          camera-orbit="-18deg 18deg 62%"
          field-of-view="16deg"
          exposure="2.2"
          loading="eager"
          reveal="auto"
          environment-image=""
          shadow-intensity="0"
          shadow-softness="0.9"
          interaction-prompt="none"
          poster={posterSrc}
          class="start-regal"
        />
      </section>

      <section className="content-wrap">
        <div className="overlay-inner">
          <Content />
        </div>
      </section>
    </div>
  );
}

export default Year2025;
