import { useState } from 'react';
import { business, galleryItems } from '../config';
import { Expand } from './Icons';
import { Lightbox } from './Lightbox';
import { Reveal } from './Reveal';

export function Gallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const total = galleryItems.length;

  return (
    <section id="gallery" className="section gallery" aria-labelledby="gallery-title">
      <div className="container">
        <div className="section-head">
          <Reveal>
            <p className="eyebrow">The Gallery</p>
            <h2 id="gallery-title" className="section-title">
              Work that
              <br />
              <em>speaks.</em>
            </h2>
          </Reveal>
          <Reveal delay={100} className="section-head__aside">
            <p>
              A closer look at the cuts, fades, beard work and quiet rituals that fill our chairs.
              Every line has a reason.
            </p>
            <p className="section-head__hint">Tap any image to view it full screen.</p>
          </Reveal>
        </div>

        {business.isDemo && (
          <Reveal>
            <p className="demo-note">
              <span className="demo-note__tag">Demo gallery</span>
              These are licensed stock photographs shown for preview. Replace them with
              photographs of your own work before launch.
            </p>
          </Reveal>
        )}

        <div className="gallery__grid">
          {galleryItems.map((item, index) => (
            <Reveal
              key={item.id}
              delay={(index % 4) * 70}
              className={`gallery-tile gallery-tile--${item.size}`}
            >
              <button
                type="button"
                className="gallery-card"
                onClick={() => setActiveIndex(index)}
                aria-label={`Open larger image: ${item.title} (${item.category})`}
              >
                <img
                  className="gallery-card__img"
                  src={item.small}
                  srcSet={`${item.small} 640w, ${item.large} ${item.largeWidth}w`}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                  width={item.largeWidth}
                  height={
                    item.size === 'normal' || item.size === 'wide'
                      ? Math.round((item.largeWidth * 2) / 3)
                      : item.largeWidth * 1.5
                  }
                  loading="lazy"
                  decoding="async"
                  alt={item.alt}
                  style={{ objectPosition: item.position ?? '50% 50%' }}
                />
                <span className="gallery-card__shade" aria-hidden="true" />
                <span className="gallery-card__top" aria-hidden="true">
                  <span className="gallery-card__count">
                    {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                  <span className="gallery-card__expand">
                    <Expand size={17} />
                  </span>
                </span>
                <span className="gallery-card__caption">
                  <span className="gallery-card__category">{item.category}</span>
                  <span className="gallery-card__title">{item.title}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {activeIndex !== null && (
        <Lightbox
          items={galleryItems}
          index={activeIndex}
          onClose={() => setActiveIndex(null)}
          onNavigate={setActiveIndex}
        />
      )}
    </section>
  );
}
