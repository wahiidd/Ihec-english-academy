import type postgres from 'postgres';
import { db } from './db';
import type { IeltsKind } from '../../data/ielts';

export interface IeltsRequest {
  id: string;
  kind: IeltsKind;
  ref: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  lang: 'en' | 'fr';
  data: Record<string, string>;
  created_at: Date;
  updated_at: Date;
  payment_received_at: Date | null;
}

/** Saves a request; a second one with the same e-mail updates the first (keeps its reference). */
export const saveIeltsRequest = async (p: {
  kind: IeltsKind;
  ref: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  lang: string;
  data: Record<string, string>;
}) => {
  const [row] = await db()<(IeltsRequest & { inserted: boolean })[]>`
    insert into ielts_requests (kind, ref, first_name, last_name, email, phone, lang, data)
    values (${p.kind}, ${p.ref}, ${p.firstName}, ${p.lastName}, ${p.email.toLowerCase()}, ${p.phone}, ${p.lang},
            ${db().json(p.data as postgres.JSONValue)})
    on conflict (kind, lower(email)) do update set
      first_name = excluded.first_name, last_name = excluded.last_name, phone = excluded.phone,
      lang = excluded.lang, data = excluded.data, updated_at = now()
    returning *, (xmax = 0) as inserted`;
  return row;
};

export const listIeltsRequests = (kind: IeltsKind) =>
  db()<IeltsRequest[]>`select * from ielts_requests where kind = ${kind} order by created_at`;

export const countIeltsRequests = async () => {
  const rows = await db()<{ kind: IeltsKind; n: number; paid: number }[]>`
    select kind, count(*)::int as n, count(payment_received_at)::int as paid from ielts_requests group by kind`;
  return Object.fromEntries(rows.map((r) => [r.kind, r])) as Partial<Record<IeltsKind, { n: number; paid: number }>>;
};

export const setPaymentReceived = async (ref: string, received: boolean) => {
  const [row] = await db()<IeltsRequest[]>`
    update ielts_requests set payment_received_at = ${received ? new Date() : null}
    where ref = ${ref} and kind = 'exam' returning *`;
  return row;
};

export const deleteIeltsRequest = async (ref: string) => {
  const [row] = await db()<IeltsRequest[]>`delete from ielts_requests where ref = ${ref} returning *`;
  return row;
};
