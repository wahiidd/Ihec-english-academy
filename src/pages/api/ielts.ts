import type { APIRoute } from 'astro';
import { randomBytes } from 'node:crypto';
import { validate, type IeltsKind } from '../../data/ielts';
import { saveIeltsRequest } from '../../lib/server/ielts-db';
import { sendIeltsConfirmation } from '../../lib/server/mail';

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** Short, unambiguous reference (no 0/O, 1/I). */
const newRef = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return [...randomBytes(8)].map((b) => alphabet[b % alphabet.length]).join('');
};

export const POST: APIRoute = async ({ request, site }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ status: 'invalid' }, 400);
  }
  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.website === 'string' && body.website.trim()) return json({ status: 'invalid' }, 400);

  const kind: IeltsKind | undefined = body.kind === 'exam' ? 'exam' : body.kind === 'prep' ? 'prep' : undefined;
  if (!kind) return json({ status: 'invalid' }, 400);
  const lang = body.lang === 'en' ? 'en' : 'fr';

  const { data, errors } = validate(kind, body);
  if (errors.length) return json({ status: 'invalid', fields: errors }, 400);
  data.email = data.email.toLowerCase();

  let row;
  try {
    row = await saveIeltsRequest({
      kind,
      ref: newRef(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: kind === 'exam' ? data.mobile : data.phone,
      lang,
      data,
    });
  } catch (err) {
    console.error('ielts: database error', err);
    return json({ status: 'error' }, 503);
  }

  let emailSent = true;
  try {
    await sendIeltsConfirmation({
      site: site ?? new URL(request.url),
      to: data.email,
      name: `${data.firstName} ${data.lastName}`,
      kind,
      lang,
      ref: row.ref,
      data,
      updated: !row.inserted,
    });
  } catch (err) {
    emailSent = false;
    console.error('ielts: e-mail not sent', err);
  }

  return json({ status: row.inserted ? 'ok' : 'updated', ref: row.ref, emailSent });
};
