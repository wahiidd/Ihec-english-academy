import type { APIRoute } from 'astro';
import ExcelJS from 'exceljs';
import { bulkCsv, type IeltsKind } from '../../../data/ielts';
import { isAdmin } from '../../../lib/server/auth';
import { ieltsSheet } from '../../../lib/server/ielts-admin';

export const prerender = false;

const NAVY = 'FF0F2A5C';
const tunis = (iso: string) => new Date(Date.parse(iso) + 60 * 60 * 1000);

export const GET: APIRoute = async ({ cookies, url }) => {
  if (!isAdmin(cookies)) return new Response('Unauthorized', { status: 401 });
  const kind: IeltsKind = url.searchParams.get('kind') === 'prep' ? 'prep' : 'exam';
  const paidOnly = url.searchParams.get('paid') === '1';
  let rows = await ieltsSheet(kind);
  if (paidOnly) rows = rows.filter((r) => r.paymentAt);
  const date = new Date().toISOString().slice(0, 10);

  // British Council bulk-registration file (same layout as their template).
  if (kind === 'exam' && url.searchParams.get('format') === 'csv') {
    return new Response(bulkCsv(rows.map((r) => r.data)), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="bulk-registration-ielts-${paidOnly ? 'payes-' : ''}${date}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  // Excel: one column per answer, French labels.
  const labels = [...new Map(rows.flatMap((r) => r.summary.map(([l]) => [l, l] as const))).keys()];
  const wb = new ExcelJS.Workbook();
  wb.creator = 'IHEC English Academy';
  const ws = wb.addWorksheet(kind === 'exam' ? 'Examen IELTS' : 'Préparation IELTS', { views: [{ state: 'frozen', ySplit: 1 }] });
  const head = ['Réf.', ...labels, 'Inscrit le', ...(kind === 'exam' ? ['Paiement reçu le'] : [])];
  ws.addRow(head);
  ws.getRow(1).eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
    c.alignment = { vertical: 'middle', wrapText: true };
  });
  for (const r of rows) {
    const byLabel = new Map(r.summary);
    const row = ws.addRow([r.ref, ...labels.map((l) => byLabel.get(l) ?? ''), tunis(r.createdAt), ...(kind === 'exam' ? [r.paymentAt ? tunis(r.paymentAt) : ''] : [])]);
    row.getCell(labels.length + 2).numFmt = 'dd/mm/yyyy hh:mm';
    if (kind === 'exam') row.getCell(labels.length + 3).numFmt = 'dd/mm/yyyy hh:mm';
  }
  ws.columns.forEach((col, i) => (col.width = i === 0 ? 12 : 22));
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: head.length } };

  const buffer = await wb.xlsx.writeBuffer();
  return new Response(new Uint8Array(buffer as ArrayBuffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="ielts-${kind === 'exam' ? 'examen' : 'preparation'}-${date}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
};
