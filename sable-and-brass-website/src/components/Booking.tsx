import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { bookingRules, business, services, type Service } from '../config';
import {
  addDays,
  buildBookingMessage,
  buildWhatsAppUrl,
  createReference,
  formatDateLong,
  formatDateShort,
  formatDuration,
  formatPrice,
  generalWhatsAppUrl,
  getQuickDates,
  getSlotsForDate,
  normaliseMobile,
  startOfDay,
  toISODate,
  validateContact,
  type BookingRequest,
  type ContactErrors,
} from '../lib/booking';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  User,
  WhatsApp,
} from './Icons';

export type BookingIncomingRequest = {
  serviceId: string;
  token: number;
};

type BookingProps = {
  request: BookingIncomingRequest | null;
};

type Step = 1 | 2 | 3;

const steps: { number: Step; label: string }[] = [
  { number: 1, label: 'Service' },
  { number: 2, label: 'Date & time' },
  { number: 3, label: 'Your details' },
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Booking({ request }: BookingProps) {
  const [step, setStep] = useState<Step>(1);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [stepError, setStepError] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRequest | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const confirmHeadingRef = useRef<HTMLHeadingElement>(null);

  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId),
    [selectedServiceId],
  );

  const todayIso = toISODate(new Date());
  const maxDateIso = toISODate(addDays(startOfDay(new Date()), bookingRules.windowDays));

  const quickDates = useMemo(
    () => getQuickDates(business.schedule, selectedService?.durationMinutes ?? 60),
    [selectedService?.durationMinutes],
  );

  const slotResult = useMemo(() => {
    if (!selectedDate) return null;
    return getSlotsForDate(selectedDate, selectedService?.durationMinutes ?? 60, business.schedule);
  }, [selectedDate, selectedService?.durationMinutes]);

  const scrollToPanel = useCallback(() => {
    window.setTimeout(() => {
      panelRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const focusStepHeading = useCallback(() => {
    window.setTimeout(() => {
      panelRef.current
        ?.querySelector<HTMLElement>('.booking-step__title')
        ?.focus({ preventScroll: true });
    }, 110);
  }, []);

  const resetForm = useCallback((serviceId = '') => {
    setStep(1);
    setSelectedServiceId(serviceId);
    setSelectedDate('');
    setSelectedTime('');
    setName('');
    setMobile('');
    setNotes('');
    setErrors({});
    setStepError('');
    setConfirmed(null);
  }, []);

  // Service cards outside this section ask us to start a request for one service.
  useEffect(() => {
    if (!request) return;
    resetForm(request.serviceId);
    scrollToPanel();
    focusStepHeading();
  }, [request, resetForm, scrollToPanel, focusStepHeading]);

  // Default to the first open day once a service is known (or on first load).
  useEffect(() => {
    if (confirmed || selectedDate) return;
    const firstOpenDay = quickDates[0]?.iso;
    if (firstOpenDay) setSelectedDate(firstOpenDay);
  }, [confirmed, quickDates, selectedDate]);

  // If a different service duration makes the chosen time too late, clear it.
  useEffect(() => {
    if (!selectedTime || !slotResult) return;
    if (!slotResult.slots.includes(selectedTime)) setSelectedTime('');
  }, [selectedTime, slotResult]);

  // Move keyboard and screen-reader focus to the confirmation heading.
  useEffect(() => {
    if (confirmed) confirmHeadingRef.current?.focus({ preventScroll: true });
  }, [confirmed]);

  const handleSelectService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setStepError('');
  };

  const handleDateChange = (value: string) => {
    setSelectedDate(value);
    setSelectedTime('');
    setStepError('');
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStepError('');
  };

  const validateSingleField = (field: keyof ContactErrors) => {
    const next = validateContact({ name, mobile, notes });
    setErrors((previous) => {
      const updated = { ...previous };
      if (next[field]) updated[field] = next[field];
      else delete updated[field];
      return updated;
    });
  };

  const clearFieldError = (field: keyof ContactErrors) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const updated = { ...previous };
      delete updated[field];
      return updated;
    });
  };

  const goNext = () => {
    if (step === 1) {
      if (!selectedService) {
        setStepError('Choose a service to continue.');
        return;
      }
      setStepError('');
      setStep(2);
      scrollToPanel();
      focusStepHeading();
      return;
    }

    if (step === 2) {
      if (!selectedService) {
        setStep(1);
        setStepError('Choose a service to continue.');
        return;
      }
      if (!selectedDate) {
        setStepError('Choose a date for your appointment.');
        return;
      }
      const result = getSlotsForDate(
        selectedDate,
        selectedService.durationMinutes,
        business.schedule,
      );
      if (result.isClosed || result.isOutsideWindow || result.slots.length === 0) {
        setStepError(result.message || 'Choose another date to continue.');
        return;
      }
      if (!selectedTime || !result.slots.includes(selectedTime)) {
        setStepError('Choose an available request time to continue.');
        return;
      }
      setStepError('');
      setStep(3);
      scrollToPanel();
      focusStepHeading();
    }
  };

  const goBack = () => {
    setStepError('');
    setStep((current) => (current === 3 ? 2 : 1));
    scrollToPanel();
    focusStepHeading();
  };

  const goToStep = (target: Step) => {
    if (target >= step) return;
    setStepError('');
    setStep(target);
    scrollToPanel();
    focusStepHeading();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedService || !selectedDate || !selectedTime) {
      setStep(!selectedService ? 1 : 2);
      setStepError('Please complete the earlier steps before confirming.');
      scrollToPanel();
      return;
    }

    const latestSlots = getSlotsForDate(
      selectedDate,
      selectedService.durationMinutes,
      business.schedule,
    );
    if (!latestSlots.slots.includes(selectedTime)) {
      setStepError('That time is no longer available. Please choose another request time.');
      setStep(2);
      setSelectedTime('');
      scrollToPanel();
      return;
    }

    const nextErrors = validateContact({ name, mobile, notes });
    setErrors(nextErrors);

    const firstError = (Object.keys(nextErrors) as (keyof ContactErrors)[])[0];
    if (firstError) {
      window.requestAnimationFrame(() => {
        document.getElementById(`booking-${firstError}`)?.focus({ preventScroll: false });
      });
      return;
    }

    const requestData: Omit<BookingRequest, 'reference'> = {
      service: selectedService,
      dateIso: selectedDate,
      time: selectedTime,
      name: name.trim(),
      mobile: normaliseMobile(mobile),
      notes: notes.trim(),
    };

    setStepError('');
    setConfirmed({
      ...requestData,
      reference: createReference(selectedDate, selectedTime),
    });
    scrollToPanel();
  };

  const handleMakeAnother = () => {
    resetForm();
    scrollToPanel();
    focusStepHeading();
  };

  const summaryRows = (
    <dl className="summary-list">
      <div>
        <dt>Service</dt>
        <dd>{selectedService ? selectedService.name : 'Not selected yet'}</dd>
      </div>
      <div>
        <dt>Duration</dt>
        <dd>
          {selectedService ? (
            <span className="summary-list__inline">
              <Clock size={15} />
              {formatDuration(selectedService.durationMinutes)}
            </span>
          ) : (
            '—'
          )}
        </dd>
      </div>
      <div>
        <dt>Date</dt>
        <dd>{selectedDate ? formatDateShort(selectedDate) : '—'}</dd>
      </div>
      <div>
        <dt>Time</dt>
        <dd>{selectedTime || '—'}</dd>
      </div>
      <div className="summary-list__total">
        <dt>{business.isDemo ? 'Sample price' : 'Price'}</dt>
        <dd>
          {selectedService
            ? `${bookingRules.currencySymbol}${formatPrice(selectedService.price)}`
            : '—'}
        </dd>
      </div>
    </dl>
  );

  // ── Confirmation screen ────────────────────────────────────────────────────
  if (confirmed) {
    const message = buildBookingMessage(confirmed);
    const whatsappUrl = buildWhatsAppUrl(business.whatsappNumber, message);
    const firstName = confirmed.name.split(/\s+/)[0] || 'there';

    return (
      <section
        id="booking"
        ref={sectionRef}
        className="section booking booking--confirmed"
        aria-labelledby="booking-title"
      >
        <div className="container">
          <div className="booking-confirm" ref={panelRef}>
            <div className="booking-confirm__intro">
              <div className="booking-confirm__mark" aria-hidden="true">
                <Check size={30} />
              </div>
              <p className="eyebrow eyebrow--center">Request prepared</p>
              <h2
                id="booking-title"
                ref={confirmHeadingRef}
                tabIndex={-1}
                className="section-title booking-confirm__title"
              >
                One last step, <em>{firstName}.</em>
              </h2>
              <p className="booking-confirm__lead">
                Your booking request is ready. <strong>It is not confirmed yet.</strong> Tap
                “Send on WhatsApp” and press send in the chat. We will reply there to confirm
                your chair.
              </p>
            </div>

            <div className="booking-confirm__grid">
              <div className="booking-confirm__summary">
                <p className="booking-confirm__label">Booking summary</p>
                <dl className="summary-list summary-list--confirm">
                  <div>
                    <dt>Booked for</dt>
                    <dd>{confirmed.name}</dd>
                  </div>
                  <div>
                    <dt>Mobile</dt>
                    <dd>+91 {confirmed.mobile}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{confirmed.service.name}</dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>{formatDuration(confirmed.service.durationMinutes)}</dd>
                  </div>
                  <div>
                    <dt>Preferred date</dt>
                    <dd>{formatDateLong(confirmed.dateIso)}</dd>
                  </div>
                  <div>
                    <dt>Preferred time</dt>
                    <dd>{confirmed.time}</dd>
                  </div>
                  {confirmed.notes && (
                    <div>
                      <dt>Notes</dt>
                      <dd>{confirmed.notes}</dd>
                    </div>
                  )}
                  <div className="summary-list__total">
                    <dt>{business.isDemo ? 'Sample price' : 'Price'}</dt>
                    <dd>
                      {bookingRules.currencySymbol}
                      {formatPrice(confirmed.service.price)}
                    </dd>
                  </div>
                </dl>
                <p className="booking-confirm__ref">
                  Session reference <span>{confirmed.reference}</span>
                </p>
              </div>

              <div className="booking-confirm__action">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--gold btn--lg btn--block"
                >
                  <WhatsApp size={20} />
                  Send on WhatsApp
                  <ArrowUpRight size={18} />
                </a>
                <button type="button" className="btn btn--ghost btn--block" onClick={handleMakeAnother}>
                  Make another request
                </button>
                <p className="booking-confirm__note">
                  Nothing has been stored on this website. Your slot is reserved only after the
                  shop confirms it on WhatsApp. If the button does not open WhatsApp,{' '}
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    tap here
                  </a>{' '}
                  or call <a href={business.phoneHref}>{business.phoneDisplay}</a>.
                </p>
                <p className="booking-confirm__preview-label">Your message will say</p>
                <pre className="booking-confirm__preview">{message}</pre>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ── Booking form ───────────────────────────────────────────────────────────
  return (
    <section id="booking" ref={sectionRef} className="section booking" aria-labelledby="booking-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Appointments</p>
            <h2 id="booking-title" className="section-title">
              Reserve your <em>chair.</em>
            </h2>
          </div>
          <div className="section-head__aside">
            <p>
              Choose a service, pick a time that suits you and send your request on WhatsApp.
              We will confirm your slot personally.
            </p>
            <p className="section-head__hint">
              Same-day requests need at least {bookingRules.leadTimeMinutes} minutes’ notice.
            </p>
          </div>
        </div>

        <div className="booking__layout">
          <div className="booking__panel" ref={panelRef}>
            <ol className="stepper" aria-label="Booking steps">
              {steps.map((item) => {
                const state = step === item.number ? 'current' : step > item.number ? 'done' : 'upcoming';
                return (
                  <li key={item.number} className="stepper__entry">
                    <button
                      type="button"
                      className={`stepper__item is-${state}`}
                      onClick={() => goToStep(item.number)}
                      disabled={step <= item.number}
                      aria-current={state === 'current' ? 'step' : undefined}
                    >
                      <span className="stepper__num" aria-hidden="true">
                        {state === 'done' ? <Check size={14} /> : `0${item.number}`}
                      </span>
                      <span className="stepper__label">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <form onSubmit={handleSubmit} noValidate>
              {step === 1 && (
                <fieldset className="booking-step">
                  <legend className="sr-only">Choose a service</legend>
                  <div className="booking-step__head">
                    <span className="booking-step__kicker">Step 01</span>
                    <h3 className="booking-step__title" tabIndex={-1}>
                      Choose your service
                    </h3>
                    <p className="booking-step__text">
                      Pick the ritual you are after. You can change it before you send your
                      request.
                    </p>
                  </div>

                  <div className="service-options">
                    {services.map((service: Service) => {
                      const isSelected = selectedServiceId === service.id;
                      return (
                        <label
                          key={service.id}
                          className={`service-option ${isSelected ? 'is-selected' : ''}`.trim()}
                        >
                          <input
                            type="radio"
                            name="booking-service"
                            value={service.id}
                            checked={isSelected}
                            onChange={() => handleSelectService(service.id)}
                            className="sr-only"
                          />
                          <span className="service-option__radio" aria-hidden="true" />
                          <span className="service-option__body">
                            <span className="service-option__name">
                              {service.name}
                              {service.featured && (
                                <em className="service-option__badge">Signature</em>
                              )}
                            </span>
                            <span className="service-option__meta">
                              {formatDuration(service.durationMinutes)}
                            </span>
                          </span>
                          <span className="service-option__price">
                            <strong>
                              {bookingRules.currencySymbol}
                              {formatPrice(service.price)}
                            </strong>
                            <small>{business.isDemo ? 'sample' : 'INR'}</small>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {stepError && (
                    <p className="form-error form-error--step" role="alert">
                      {stepError}
                    </p>
                  )}

                  <div className="booking-actions">
                    <button type="button" className="btn btn--gold btn--lg" onClick={goNext}>
                      Continue to date &amp; time
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="booking-step">
                  <legend className="sr-only">Choose a date and time</legend>
                  <div className="booking-step__head">
                    <span className="booking-step__kicker">Step 02</span>
                    <h3 className="booking-step__title" tabIndex={-1}>
                      Pick a date &amp; time
                    </h3>
                    <p className="booking-step__text">
                      Choose a day, then a request time. We confirm every slot on WhatsApp.
                    </p>
                  </div>

                  <div className="form-group">
                    <div className="field-label-row">
                      <span className="field-label" id="quick-dates-label">
                        Preferred date
                      </span>
                      <span className="field-hint">Next 5 open days</span>
                    </div>
                    <div className="date-chips" role="group" aria-labelledby="quick-dates-label">
                      {quickDates.map((day) => {
                        const isSelected = selectedDate === day.iso;
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            className={`date-chip ${isSelected ? 'is-selected' : ''}`.trim()}
                            aria-pressed={isSelected}
                            onClick={() => handleDateChange(day.iso)}
                          >
                            <span className="date-chip__weekday">{day.weekday}</span>
                            <strong className="date-chip__day">{day.day}</strong>
                            <span className="date-chip__month">{day.month}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="date-input-wrap">
                      <Calendar size={17} />
                      <label htmlFor="booking-date">Another date</label>
                      <input
                        id="booking-date"
                        type="date"
                        value={selectedDate}
                        min={todayIso}
                        max={maxDateIso}
                        onChange={(event) => handleDateChange(event.target.value)}
                        aria-describedby="booking-date-help"
                      />
                    </div>
                    <p id="booking-date-help" className="field-hint">
                      Or choose any date within the next {bookingRules.windowDays} days.
                    </p>
                  </div>

                  <div className="form-group">
                    <div className="field-label-row">
                      <span className="field-label" id="time-slots-label">
                        Preferred time
                      </span>
                      <span className="field-hint">
                        {selectedDate ? formatDateShort(selectedDate) : 'Choose a date first'}
                      </span>
                    </div>

                    {slotResult && slotResult.slots.length > 0 ? (
                      <div className="time-grid" role="group" aria-labelledby="time-slots-label">
                        {slotResult.slots.map((time) => {
                          const isSelected = selectedTime === time;
                          return (
                            <button
                              key={time}
                              type="button"
                              className={`time-slot ${isSelected ? 'is-selected' : ''}`.trim()}
                              aria-pressed={isSelected}
                              onClick={() => handleTimeSelect(time)}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="slot-message" role="status">
                        {slotResult?.message ?? 'Choose a date to see request times.'}
                      </p>
                    )}
                    <p className="slot-note">
                      Times are requests, not live availability. We confirm your slot on
                      WhatsApp.
                    </p>
                  </div>

                  {stepError && (
                    <p className="form-error form-error--step" role="alert">
                      {stepError}
                    </p>
                  )}

                  <div className="booking-actions booking-actions--split">
                    <button type="button" className="btn btn--text" onClick={goBack}>
                      <ArrowLeft size={17} />
                      Back
                    </button>
                    <button type="button" className="btn btn--gold btn--lg" onClick={goNext}>
                      Continue to your details
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </fieldset>
              )}

              {step === 3 && (
                <fieldset className="booking-step">
                  <legend className="sr-only">Your details</legend>
                  <div className="booking-step__head">
                    <span className="booking-step__kicker">Step 03</span>
                    <h3 className="booking-step__title" tabIndex={-1}>
                      Add your details
                    </h3>
                    <p className="booking-step__text">
                      Tell us who to expect. These details are used only to prepare your WhatsApp
                      request.
                    </p>
                  </div>

                  <div className="booking-mini-summary" aria-label="Current selection">
                    <span>
                      <User size={15} />
                      {selectedService?.name}
                    </span>
                    <span>
                      <Calendar size={15} />
                      {formatDateShort(selectedDate)} · {selectedTime}
                    </span>
                  </div>

                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="booking-name">
                        Full name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="booking-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Arjun Mehta"
                        maxLength={60}
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          clearFieldError('name');
                        }}
                        onBlur={() => validateSingleField('name')}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'booking-name-error' : undefined}
                        required
                      />
                      {errors.name && (
                        <p id="booking-name-error" className="form-error" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="field">
                      <label htmlFor="booking-mobile">
                        Mobile number <span aria-hidden="true">*</span>
                      </label>
                      <div className={`phone-field ${errors.mobile ? 'has-error' : ''}`.trim()}>
                        <span className="phone-field__prefix" aria-hidden="true">
                          +91
                        </span>
                        <input
                          id="booking-mobile"
                          name="mobile"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          placeholder="98765 43210"
                          maxLength={18}
                          value={mobile}
                          onChange={(event) => {
                            setMobile(event.target.value);
                            clearFieldError('mobile');
                          }}
                          onBlur={() => validateSingleField('mobile')}
                          aria-invalid={Boolean(errors.mobile)}
                          aria-describedby={
                            errors.mobile ? 'booking-mobile-error' : 'booking-mobile-help'
                          }
                          required
                        />
                      </div>
                      {errors.mobile ? (
                        <p id="booking-mobile-error" className="form-error" role="alert">
                          {errors.mobile}
                        </p>
                      ) : (
                        <p id="booking-mobile-help" className="field-hint">
                          We will use this only to confirm your appointment.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="field">
                    <div className="field-label-row">
                      <label htmlFor="booking-notes">
                        Booking notes <span className="field-optional">(optional)</span>
                      </label>
                      <span className="field-hint">{notes.length}/300</span>
                    </div>
                    <textarea
                      id="booking-notes"
                      name="notes"
                      rows={3}
                      maxLength={300}
                      placeholder="Preferred style, hair or beard concerns, or anything else we should know."
                      value={notes}
                      onChange={(event) => {
                        setNotes(event.target.value);
                        clearFieldError('notes');
                      }}
                      onBlur={() => validateSingleField('notes')}
                      aria-invalid={Boolean(errors.notes)}
                      aria-describedby={errors.notes ? 'booking-notes-error' : undefined}
                    />
                    {errors.notes && (
                      <p id="booking-notes-error" className="form-error" role="alert">
                        {errors.notes}
                      </p>
                    )}
                  </div>

                  <p className="form-consent">
                    By confirming, you agree to continue this booking on WhatsApp. Your slot is
                    not reserved until the shop replies to confirm it.
                  </p>

                  {stepError && (
                    <p className="form-error form-error--step" role="alert">
                      {stepError}
                    </p>
                  )}

                  <div className="booking-actions booking-actions--split">
                    <button type="button" className="btn btn--text" onClick={goBack}>
                      <ArrowLeft size={17} />
                      Back
                    </button>
                    <button type="submit" className="btn btn--gold btn--lg">
                      Confirm Booking Request
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </fieldset>
              )}
            </form>
          </div>

          <aside className="booking__summary" aria-label="Booking summary">
            <div className="summary-card">
              <div className="summary-card__head">
                <p className="eyebrow">Your appointment</p>
                <span className="summary-card__status">Request</span>
              </div>
              {summaryRows}
              <p className="summary-card__note">
                No payment is needed now. Every request is confirmed personally on WhatsApp.
              </p>
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="summary-card__wa"
              >
                <WhatsApp size={17} />
                Prefer to chat first? Message us
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
