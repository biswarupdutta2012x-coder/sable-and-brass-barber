import { business } from '../config';
import { ArrowRight } from './Icons';
import { Reveal } from './Reveal';

const pillars = [
  {
    number: '01',
    title: 'Consultation first',
    text: 'Your face, hair and routine guide every cut. We listen before we begin.',
  },
  {
    number: '02',
    title: 'Craft in every detail',
    text: 'Classic technique, clean lines and a finish that holds its shape.',
  },
  {
    number: '03',
    title: 'Care that shows',
    text: 'Warm hospitality, honest advice and an unhurried chair.',
  },
];

export function About() {
  const { founder } = business;

  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container about__grid">
        <Reveal className="about__visual">
          <figure className="about__figure">
            <img
              src="/images/about.webp"
              srcSet="/images/about-640.webp 640w, /images/about.webp 1200w"
              sizes="(max-width: 900px) 92vw, 44vw"
              width={1200}
              height={1807}
              loading="lazy"
              decoding="async"
              alt="Black-and-white photograph of a barber carefully trimming a seated client’s beard with scissors."
            />
            <figcaption className="about__caption">
              <span>The craft, in every detail</span>
              <span aria-hidden="true">01</span>
            </figcaption>
          </figure>

          <div className="about__card">
            <span className="about__card-role">{founder.role}</span>
            <strong className="about__card-name">{founder.name}</strong>
            <span className="about__card-detail">{founder.credential}</span>
            <span className="about__card-detail">{founder.experience}</span>
            {business.isDemo && <span className="about__card-note">Editable placeholder</span>}
          </div>
        </Reveal>

        <div className="about__content">
          <Reveal>
            <p className="eyebrow">The Atelier</p>
            <h2 id="about-title" className="section-title">
              More than
              <br />
              just a <em>haircut.</em>
            </h2>
          </Reveal>

          <Reveal delay={90}>
            <p className="about__lead">
              {business.name} is where traditional barbering meets modern grooming. We bring
              together time-honoured technique — hot towels, straight-razor detailing,
              scissor-over-comb precision — and a contemporary eye for what looks sharp today.
            </p>
            <p>
              Every visit begins with a conversation, not a clipper. We listen to how you live,
              how your hair grows and how much time you want to spend on it, then shape a cut
              that works for you long after you leave the chair.
            </p>
            <p>
              From a clean skin fade to a carefully sculpted beard, our standard is simple:
              considered in every detail, never rushed. Our founder built this atelier around
              that belief — and it is the reason clients come back.
            </p>
          </Reveal>

          <Reveal delay={160}>
            <ul className="pillars">
              {pillars.map((pillar) => (
                <li key={pillar.number} className="pillar">
                  <span className="pillar__number" aria-hidden="true">
                    {pillar.number}
                  </span>
                  <div>
                    <h3 className="pillar__title">{pillar.title}</h3>
                    <p className="pillar__text">{pillar.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={220}>
            <a href="#booking" className="text-link">
              Book your consultation
              <ArrowRight size={18} />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
