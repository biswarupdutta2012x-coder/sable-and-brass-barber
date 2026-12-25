import { testimonials } from '../config';
import { Star } from './Icons';
import { Reveal } from './Reveal';

export function Testimonials() {
  const hasSampleReviews = testimonials.some((testimonial) => testimonial.isSample);

  return (
    <section id="reviews" className="section reviews" aria-labelledby="reviews-title">
      <div className="container">
        <div className="section-head section-head--center">
          <Reveal>
            <p className="eyebrow eyebrow--center">Client Words</p>
            <h2 id="reviews-title" className="section-title">
              The <em>verdict.</em>
            </h2>
            <p className="section-head__center-text">
              The best measure of a barber is how clients feel when they step out of the chair.
            </p>
          </Reveal>
        </div>

        {hasSampleReviews && (
          <Reveal>
            <p className="demo-note demo-note--center">
              <span className="demo-note__tag">Sample content</span>
              These reviews are demo placeholders. Replace them with real customer reviews
              before launch.
            </p>
          </Reveal>
        )}

        <div className="reviews__grid">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.id} delay={index * 90}>
              <figure className="review-card">
                <div className="review-card__top">
                  <div
                    className="review-card__stars"
                    role="img"
                    aria-label={`${testimonial.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, starIndex) => (
                      <Star
                        key={starIndex}
                        size={16}
                        className={starIndex < testimonial.rating ? '' : 'is-empty'}
                      />
                    ))}
                  </div>
                  {testimonial.isSample && <span className="review-card__demo">Demo</span>}
                </div>

                <span className="review-card__quote-mark" aria-hidden="true">
                  “
                </span>
                <blockquote className="review-card__quote">{testimonial.quote}</blockquote>

                <figcaption className="review-card__person">
                  <span className="review-card__avatar" aria-hidden="true">
                    {testimonial.name
                      .split(' ')
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join('')}
                  </span>
                  <span>
                    <span className="review-card__name">{testimonial.name}</span>
                    <span className="review-card__service">{testimonial.service}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
