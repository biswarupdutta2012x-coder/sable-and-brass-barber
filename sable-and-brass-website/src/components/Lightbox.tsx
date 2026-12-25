import { useCallback, useEffect, useRef, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import type { GalleryItem } from '../config';
import { ChevronLeft, ChevronRight, Close } from './Icons';

type LightboxProps = {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

const pad = (value: number) => String(value).padStart(2, '0');

export function Lightbox({ items, index, onClose, onNavigate }: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const item = items[index];

  const goPrev = useCallback(() => {
    onNavigate((index - 1 + items.length) % items.length);
  }, [index, items.length, onNavigate]);

  const goNext = useCallback(() => {
    onNavigate((index + 1) % items.length);
  }, [index, items.length, onNavigate]);

  // Lock scroll, move focus into the dialog and restore focus when it closes.
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  // Keyboard controls: Escape closes, arrows navigate, Tab stays inside the dialog.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (current === first || !current || !focusable.includes(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, onClose]);

  if (!item) return null;

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  return createPortal(
    <div
      ref={dialogRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery image ${index + 1} of ${items.length}: ${item.title}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox__close"
        onClick={onClose}
        aria-label="Close gallery"
      >
        <Close size={24} />
      </button>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        onClick={goPrev}
        aria-label="Previous image"
      >
        <ChevronLeft size={28} />
      </button>

      <figure
        className="lightbox__figure"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="lightbox__stage">
          <img
            key={item.id}
            className="lightbox__img"
            src={item.large}
            srcSet={`${item.small} 640w, ${item.large} ${item.largeWidth}w`}
            sizes="(max-width: 900px) 94vw, 82vw"
            width={item.largeWidth}
            height={item.size === 'normal' || item.size === 'wide' ? Math.round((item.largeWidth * 2) / 3) : item.largeWidth * 1.5}
            alt={item.alt}
            decoding="async"
          />
        </div>
        <figcaption className="lightbox__caption">
          <div className="lightbox__caption-text">
            <span className="lightbox__category">{item.category}</span>
            <h3 className="lightbox__title">{item.title}</h3>
            <p className="lightbox__sub">{item.caption}</p>
          </div>
          <span className="lightbox__count" aria-hidden="true">
            <strong>{pad(index + 1)}</strong> / {pad(items.length)}
          </span>
        </figcaption>
      </figure>

      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        onClick={goNext}
        aria-label="Next image"
      >
        <ChevronRight size={28} />
      </button>
    </div>,
    document.body,
  );
}
