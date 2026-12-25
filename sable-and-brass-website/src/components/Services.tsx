import { business, bookingRules, services, type Service } from '../config';
import { formatDuration, formatPrice } from '../lib/booking';
import { ArrowUpRight, Check, Clock } from './Icons';
import { Reveal } from './Reveal';

type ServicesProps = {
  onBook: (serviceId: string) => void;
};

function Price({ service }: { service: Service }) {
  return (
    <div className="price">
      <span className="price__label">{business.isDemo ? 'Sample price' : 'Price'}</span>
      <span className="price__value">
        <span className="price__currency">{bookingRules.currencySymbol}</span>
        {formatPrice(service.price)}
      </span>
    </div>
  );
}

function Duration({ minutes }: { minutes: number }) {
  return (
    <span className="duration">
      <Clock size={15} />
      {formatDuration(minutes)}
    </span>
  );
}

export function Services({ onBook }: ServicesProps) {
  const standardServices = services.filter((service) => !service.featured);
  const featuredService = services.find((service) => service.featured);

  return (
    <section id="services" className="section services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head">
          <Reveal>
            <p className="eyebrow">Services &amp; Pricing</p>
            <h2 id="services-title" className="section-title">
              Crafted for
              <br />
              every <em>detail.</em>
            </h2>
          </Reveal>
          <Reveal delay={100} className="section-head__aside">
            <p>
              Seven considered services, each built around precision and the way you want to
              look. Choose your ritual, then choose your time.
            </p>
            <p className="section-head__hint">All prices are in Indian Rupees (INR).</p>
          </Reveal>
        </div>

        {business.isDemo && (
          <Reveal>
            <p className="demo-note">
              <span className="demo-note__tag">Sample pricing</span>
              Prices and durations are editable placeholders. Confirm final pricing and timing
              with the shop on WhatsApp.
            </p>
          </Reveal>
        )}

        <div className="services__grid">
          {standardServices.map((service, index) => (
            <Reveal key={service.id} delay={(index % 3) * 80} className="service-card-wrap">
              <article className="service-card">
                <div className="service-card__top">
                  <span className="service-card__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Duration minutes={service.durationMinutes} />
                </div>
                <h3 className="service-card__title">{service.name}</h3>
                <p className="service-card__text">{service.description}</p>
                <div className="service-card__foot">
                  <Price service={service} />
                  <button
                    type="button"
                    className="btn btn--card"
                    onClick={() => onBook(service.id)}
                    aria-label={`Book ${service.name}`}
                  >
                    Book Now
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {featuredService && (
          <Reveal delay={80}>
            <article className="service-feature">
              <span className="service-feature__watermark" aria-hidden="true">
                {String(services.length).padStart(2, '0')}
              </span>
              <div className="service-feature__main">
                <p className="service-feature__eyebrow">
                  <span aria-hidden="true">✦</span> The Signature Service
                </p>
                <h3 className="service-feature__title">{featuredService.name}</h3>
                <p className="service-feature__text">{featuredService.description}</p>

                <div className="service-feature__foot">
                  <div className="service-feature__meta">
                    <Price service={featuredService} />
                    <Duration minutes={featuredService.durationMinutes} />
                  </div>
                  <button
                    type="button"
                    className="btn btn--gold btn--lg"
                    onClick={() => onBook(featuredService.id)}
                    aria-label={`Book ${featuredService.name}`}
                  >
                    Reserve the Ritual
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>

              {featuredService.inclusions && (
                <aside className="service-feature__aside" aria-label="Package includes">
                  <p className="service-feature__aside-title">The full ritual</p>
                  <ul>
                    {featuredService.inclusions.map((item) => (
                      <li key={item}>
                        <Check size={15} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
            </article>
          </Reveal>
        )}
      </div>
    </section>
  );
}
