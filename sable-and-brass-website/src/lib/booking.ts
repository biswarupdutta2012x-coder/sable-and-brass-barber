import { bookingRules, business, type DayHours, type Service, type WeekSchedule } from '../config';

/** Shipping a request to the shop happens on WhatsApp. Nothing is stored on a server. */
export type BookingRequest = {
  service: Service;
  dateIso: string;
  time: string;
  name: string;
  mobile: string;
  notes: string;
  reference: string;
};

export type QuickDate = {
  iso: string;
  weekday: string;
  day: string;
  month: string;
};

export type SlotResult = {
  slots: string[];
  isClosed: boolean;
  isOutsideWindow: boolean;
  message: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (value: number) => String(value).padStart(2, '0');

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Local-date ISO string (YYYY-MM-DD) without UTC shifting. */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseISODate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatDateLong(iso: string): string {
  const date = parseISODate(iso);
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateShort(iso: string): string {
  const date = parseISODate(iso);
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

export function formatPrice(price: number): string {
  return price.toLocaleString('en-IN');
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Minutes since midnight to "10:00 AM". */
export function formatTimeLabel(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${pad(minutes)} ${suffix}`;
}

function formatSlotValue(value: string): string | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return formatTimeLabel(hours * 60 + minutes);
}

function getDayHours(schedule: WeekSchedule, date: Date): DayHours | null {
  return schedule[date.getDay()] ?? null;
}

function isBeforeDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

function isAfterDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

/**
 * Request slots for a date. These are not live availability — the shop
 * confirms every slot personally on WhatsApp.
 */
export function getSlotsForDate(
  dateIso: string,
  durationMinutes: number,
  schedule: WeekSchedule,
  now: Date = new Date(),
): SlotResult {
  const date = parseISODate(dateIso);
  if (!date) {
    return { slots: [], isClosed: false, isOutsideWindow: false, message: 'Choose a date to see request times.' };
  }

  const today = startOfDay(now);
  const lastDay = addDays(today, bookingRules.windowDays);

  if (isBeforeDay(date, today) || isAfterDay(date, lastDay)) {
    return {
      slots: [],
      isClosed: false,
      isOutsideWindow: true,
      message: `Please choose a date within the next ${bookingRules.windowDays} days.`,
    };
  }

  const dayHours = getDayHours(schedule, date);
  if (!dayHours) {
    return {
      slots: [],
      isClosed: true,
      isOutsideWindow: false,
      message: 'We are closed on this day. Please choose another date.',
    };
  }

  const open = toMinutes(dayHours.open);
  const close = toMinutes(dayHours.close);
  const step = bookingRules.slotStepMinutes;
  const isToday = startOfDay(date).getTime() === today.getTime();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const earliestToday = nowMinutes + bookingRules.leadTimeMinutes;

  const slots: string[] = [];
  for (let start = open; start + durationMinutes <= close; start += step) {
    if (isToday && start < earliestToday) continue;
    slots.push(formatTimeLabel(start));
  }

  if (slots.length === 0) {
    return {
      slots: [],
      isClosed: false,
      isOutsideWindow: false,
      message: isToday
        ? 'No more request times are available today for this service. Please choose another date.'
        : 'No request times fit this service on this date. Please choose another date.',
    };
  }

  return { slots, isClosed: false, isOutsideWindow: false, message: '' };
}

/** The next five open days that have at least one request slot. */
export function getQuickDates(
  schedule: WeekSchedule,
  durationMinutes: number,
  now: Date = new Date(),
): QuickDate[] {
  const result: QuickDate[] = [];
  const today = startOfDay(now);

  for (let offset = 0; offset < 14 && result.length < 5; offset += 1) {
    const date = addDays(today, offset);
    const iso = toISODate(date);
    const { slots } = getSlotsForDate(iso, durationMinutes, schedule, now);
    if (slots.length === 0) continue;

    result.push({
      iso,
      weekday: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date).replace('.', ''),
      day: pad(date.getDate()),
      month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date).replace('.', ''),
    });
  }

  return result;
}

/** Strip spaces, +91 / 0 prefixes and punctuation from an Indian mobile number. */
export function normaliseMobile(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export type ContactErrors = Partial<Record<'name' | 'mobile' | 'notes', string>>;

export function validateContact(values: { name: string; mobile: string; notes: string }): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 60) {
    errors.name = 'Please keep your name under 60 characters.';
  }

  const mobile = normaliseMobile(values.mobile);
  if (!mobile) {
    errors.mobile = 'Please enter your mobile number.';
  } else if (!/^[6-9]\d{9}$/.test(mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (values.notes.length > 300) {
    errors.notes = 'Please keep notes under 300 characters.';
  }

  return errors;
}

/** A simple per-session reference shown on the confirmation screen. */
export function createReference(dateIso: string, time: string): string {
  const compactDate = dateIso.replaceAll('-', '').slice(2);
  const compactTime = time.replace(/\D/g, '').slice(0, 4).padStart(4, '0');
  return `SB-${compactDate}-${compactTime}`;
}

/** The exact WhatsApp message requested for booking confirmations. */
export function buildBookingMessage(request: Omit<BookingRequest, 'reference'>): string {
  const lines = [
    'Hello! I would like to book an appointment.',
    '',
    `Name: ${request.name.trim()}`,
    `Service: ${request.service.name}`,
    `Preferred Date: ${formatDateLong(request.dateIso)}`,
    `Preferred Time: ${request.time}`,
  ];

  const notes = request.notes.trim();
  if (notes) {
    lines.push('', `Notes: ${notes}`);
  }

  lines.push('', 'Please confirm availability.');
  return lines.join('\n');
}

/** Builds a wa.me link. `whatsappNumber` must be digits only, with country code. */
export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const number = whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const generalWhatsAppUrl = buildWhatsAppUrl(
  business.whatsappNumber,
  'Hello! I would like to book an appointment.\n\nPlease share your available slots and services.',
);

export function daysBetween(startIso: string, endIso: string): number {
  const start = parseISODate(startIso);
  const end = parseISODate(endIso);
  if (!start || !end) return Number.NaN;
  return Math.round((end.getTime() - start.getTime()) / DAY_MS);
}

// Re-exported so components can use one formatter for slot strings.
export { formatSlotValue };
