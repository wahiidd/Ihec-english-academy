import type { APIRoute } from 'astro';
import { isAdmin } from '../../../lib/server/auth';
import { deleteIeltsRequest, setPaymentReceived } from '../../../lib/server/ielts-db';
import { ieltsSheet, toIeltsRow } from '../../../lib/server/ielts-admin';

export const prerender = false;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export const GET: APIRoute = async ({ cookies, url }) => {
  if (!isAdmin(cookies)) return json({ status: 'unauthorized' }, 401);
  const kind = url.searchParams.get('kind') === 'prep' ? 'prep' : 'exam';
  return json({ rows: await ieltsSheet(kind) });
};

export const POST: APIRoute = async ({ cookies, request }) => {
  if (!isAdmin(cookies)) return json({ status: 'unauthorized' }, 401);
  const body = (await request.json().catch(() => ({}))) as { action?: string; ref?: string; received?: boolean };
  const ref = typeof body.ref === 'string' ? body.ref : '';
  if (body.action === 'payment') {
    const row = await setPaymentReceived(ref, Boolean(body.received));
    return row ? json({ status: 'ok', row: toIeltsRow(row) }) : json({ status: 'not_found' }, 404);
  }
  if (body.action === 'delete') {
    const row = await deleteIeltsRequest(ref);
    return row ? json({ status: 'ok' }) : json({ status: 'not_found' }, 404);
  }
  return json({ status: 'invalid' }, 400);
};
