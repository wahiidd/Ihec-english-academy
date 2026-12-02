import type { APIRoute } from 'astro';
import { eventLevels, findEvent, registrationOpen } from '../../data/events';
import { findByCode, registerAttendee, setDetails, type RegistrationDetails } from '../../lib/server/db';
import { sendTicket } from '../../lib/server/mail';
import { newTicketCode, ticketUrl } from '../../lib/server/tickets';

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
/** Multi-line answer: keeps line breaks, trims the rest. */
const cleanText = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '';
const checked = (v: unknown) => v === true || v === 'on' || v === 'true';

export const POST: APIRoute = async ({ request, site }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ status: 'invalid' }, 400);
  }

  // Honeypot: real visitors never fill this hidden field.
  if (clean(body.website, 100)) return json({ status: 'invalid' }, 400);

  const event = findEvent(clean(body.event, 80));
  if (!event?.registration) return json({ status: 'invalid' }, 400);
  if (!registrationOpen(event)) return json({ status: 'closed' }, 409);

  const lang = body.lang === 'en' ? 'en' : 'fr';
  const firstName = clean(body.firstName, 60);
  const lastName = clean(body.lastName, 60);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 30);
  const levelChoice = clean(body.level, 10);
  const levelOther = clean(body.levelOther, 60);

  const fields: Record<string, true> = {};
  if (!firstName) fields.firstName = true;
  if (!lastName) fields.lastName = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fields.email = true;
  if (!/^\+?[\d\s().-]{8,20}$/.test(phone)) fields.phone = true;
  const isLevel = (eventLevels(event) as readonly string[]).includes(levelChoice);
  if (!isLevel && !(levelChoice === 'other' && levelOther.length >= 2)) fields.level = true;

  // Extra questions configured for this event.
  const extra = event.form ?? {};
  const specialisation = clean(body.specialisation, 120);
  const motivation = cleanText(body.motivation, 1500);
  if (extra.specialisation && specialisation.length < 2) fields.specialisation = true;
  for (const key of extra.consents ?? []) if (!checked(body[`consent_${key}`])) fields[`consent_${key}`] = true;
  if (Object.keys(fields).length) return json({ status: 'invalid', fields }, 400);

  const level = isLevel ? levelChoice : `Autre : ${levelOther}`;
  const siteUrl = site ?? new URL(request.url);

  let result;
  try {
    result = await registerAttendee({
      event: event.slug,
      capacity: event.registration.capacity,
      code: newTicketCode(),
      firstName,
      lastName,
      email,
      phone,
      level,
      lang,
    });
  } catch (err) {
    console.error('register: database error', err);
    return json({ status: 'error' }, 503);
  }

  if (result.out_status === 'full') return json({ status: 'full', remaining: 0 }, 409);

  if (result.out_status === 'ok' && event.form) {
    const now = new Date().toISOString();
    const details: RegistrationDetails = {
      ...(extra.specialisation ? { specialisation } : {}),
      ...(extra.motivation && motivation ? { motivation } : {}),
      ...(extra.consents?.length ? { consents: Object.fromEntries(extra.consents.map((k) => [k, now])) } : {}),
    };
    try {
      await setDetails(result.out_code!, details);
    } catch (err) {
      // The seat is booked; the answers are secondary — log and carry on.
      console.error('register: details not saved', err);
    }
  }

  const code = result.out_code!;
  // A second sign-up with the same e-mail re-sends the original ticket.
  const owner = result.out_status === 'duplicate' ? await findByCode(code) : undefined;

  let emailSent = true;
  try {
    await sendTicket({
      site: siteUrl,
      origin: new URL(request.url).origin,
      to: owner?.email ?? email,
      lang: owner?.lang ?? lang,
      firstName: owner?.first_name ?? firstName,
      lastName: owner?.last_name ?? lastName,
      code,
      event,
    });
  } catch (err) {
    emailSent = false;
    console.error('register: e-mail not sent', err);
  }

  return json({
    status: result.out_status,
    remaining: result.out_remaining,
    ticketUrl: ticketUrl(siteUrl, code),
    emailSent,
  });
};
