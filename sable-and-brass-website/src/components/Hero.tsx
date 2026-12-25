import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight } from './Icons';
import { lazy, Suspense } from 'react';

const Starfield = lazy(() => import('./Starfield').then((module) => ({ default: module.Starfield })));


export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero__media" aria-hidden="true">
        <Suspense fallback={null}>
          <Starfield className="hero__starfield" />
        </Suspense>
      </div>
      <div className="hero__scrim" aria-hidden="true" />

      <div className="container hero__inner">
        <p className="hero__eyebrow hero-entrance" style={{ '--d': '120ms' } as CSSProperties}>
          <span className="hero__eyebrow-line" aria-hidden="true" />
          The Art of Modern Grooming
        </p>

        <h1 id="hero-title" className="hero__title">
          <span className="hero__line hero-entrance" style={{ '--d': '240ms' } as CSSProperties}>
            Your Style.
          </span>
          <span
            className="hero__line hero__line--accent hero-entrance"
            style={{ '--d': '370ms' } as CSSProperties}
          >
            Your Statement.
          </span>
        </h1>

        <p className="hero__lead hero-entrance" style={{ '--d': '520ms' } as CSSProperties}>
          Precision grooming. Exceptional craftsmanship. A distinctive experience.
        </p>

        <div className="hero__actions hero-entrance" style={{ '--d': '660ms' } as CSSProperties}>
          <a href="#booking" className="btn btn--gold btn--lg">
            Book Your Appointment
            <ArrowUpRight size={18} />
          </a>
          <a href="#services" className="btn btn--ghost btn--lg">
            Discover Our Services
            <ArrowRight size={18} />
          </a>
        </div>
      </div>

      <div className="container hero__rail hero-entrance" style={{ '--d': '860ms' } as CSSProperties}>
        <a href="#about" className="hero__scroll" aria-label="Scroll to the about section">
          <span className="hero__scroll-line" aria-hidden="true" />
          <span>Scroll to discover</span>
        </a>
        <ul className="hero__tags" aria-label="Specialities">
          <li>Precision Haircuts</li>
          <li>Beard Sculpting</li>
          <li>Grooming Rituals</li>
        </ul>
      </div>

      <span className="hero__side" aria-hidden="true">
        Craft · Precision · Character
      </span>
    </section>
  );
}
