import type { IeltsKind } from '../../data/ielts';
import { summaryRows } from './ielts-email';
import { listIeltsRequests, type IeltsRequest } from './ielts-db';

export interface IeltsRow {
  ref: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  lang: string;
  createdAt: string;
  updatedAt: string;
  paymentAt: string | null;
  data: Record<string, string>;
  /** Every answer, labelled in French, for the detail view. */
  summary: (readonly [string, string])[];
}

export const toIeltsRow = (r: IeltsRequest): IeltsRow => ({
  ref: r.ref,
  firstName: r.first_name,
  lastName: r.last_name,
  email: r.email,
  phone: r.phone,
  lang: r.lang,
  createdAt: r.created_at.toISOString(),
  updatedAt: r.updated_at.toISOString(),
  paymentAt: r.payment_received_at?.toISOString() ?? null,
  data: r.data,
  summary: summaryRows(r.kind, r.data, 'fr'),
});

export const ieltsSheet = async (kind: IeltsKind) => (await listIeltsRequests(kind)).map(toIeltsRow);
