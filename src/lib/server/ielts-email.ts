import { fieldActive, groupsFor, payment, type IeltsKind } from '../../data/ielts';
import type { Lang } from '../../i18n/utils';

const copy = {
  en: {
    exam: {
      subject: (ref: string) => `IELTS exam registration received · No. ${ref}`,
      badge: 'Exam registration received',
      intro: 'We have received your IELTS exam registration through the IHEC English Academy. To complete it:',
      steps: [
        'Pay the exam fee by bank transfer to the British Council (details below).',
        `Send your payment receipt to ${payment.receiptTo}, with your full name and this reference.`,
        'Your registration is final once your receipt has been received.',
      ],
      bankTitle: 'British Council bank details',
      summary: 'Your details',
      check: 'Please check them: they must match your ID document. To correct them, simply submit the form again with the same e-mail address.',
    },
    prep: {
      subject: (ref: string) => `IELTS preparation — registration received · No. ${ref}`,
      badge: 'Preparation registration received',
      intro: 'Thank you for your interest in the IELTS preparation programme of the IHEC English Academy.',
      steps: [
        'The Academy team will contact you with the schedule, the groups and the practical details.',
        'Keep an eye on your mailbox (and spam folder).',
      ],
      bankTitle: '',
      summary: 'Your answers',
      check: 'To change your answers, simply submit the form again with the same e-mail address.',
    },
    hello: (n: string) => `Hello ${n},`,
    reference: 'Reference',
    updated: 'Your previous answers have been replaced by these.',
    labels: { holder: 'Account holder', bank: 'Bank', rib: 'RIB', iban: 'IBAN', bic: 'BIC', branch: 'Branch' },
    sendTo: 'Send your receipt to',
  },
  fr: {
    exam: {
      subject: (ref: string) => `Inscription à l’examen IELTS reçue · N° ${ref}`,
      badge: 'Inscription à l’examen reçue',
      intro: 'Nous avons bien reçu votre inscription à l’examen IELTS via l’IHEC English Academy. Pour la finaliser :',
      steps: [
        'Réglez les frais d’examen par virement au British Council (coordonnées ci-dessous).',
        `Envoyez votre reçu de paiement à ${payment.receiptTo}, avec votre nom complet et cette référence.`,
        'Votre inscription est définitive dès réception de votre reçu.',
      ],
      bankTitle: 'Coordonnées bancaires du British Council',
      summary: 'Vos informations',
      check: 'Vérifiez-les : elles doivent correspondre à votre pièce d’identité. Pour les corriger, renvoyez simplement le formulaire avec la même adresse e-mail.',
    },
    prep: {
      subject: (ref: string) => `Préparation IELTS — inscription reçue · N° ${ref}`,
      badge: 'Inscription à la préparation reçue',
      intro: 'Merci pour votre intérêt pour le programme de préparation à l’IELTS de l’IHEC English Academy.',
      steps: [
        'L’équipe de l’Academy vous contactera avec le calendrier, les groupes et les modalités pratiques.',
        'Surveillez votre boîte mail (et vos spams).',
      ],
      bankTitle: '',
      summary: 'Vos réponses',
      check: 'Pour modifier vos réponses, renvoyez simplement le formulaire avec la même adresse e-mail.',
    },
    hello: (n: string) => `Bonjour ${n},`,
    reference: 'Référence',
    updated: 'Vos réponses précédentes ont été remplacées par celles-ci.',
    labels: { holder: 'Titulaire', bank: 'Banque', rib: 'RIB', iban: 'IBAN', bic: 'BIC', branch: 'Agence' },
    sendTo: 'Envoyez votre reçu à',
  },
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Answers as label → readable value, in form order (checkboxes left out). */
export const summaryRows = (kind: IeltsKind, data: Record<string, string>, lang: Lang) =>
  groupsFor(kind)
    .flatMap((g) => g.fields)
    .filter((f) => f.type !== 'checkbox' && fieldActive(f, data) && data[f.key])
    .map((f) => {
      const v = data[f.key];
      const option = f.options?.find((o) => o.value === v);
      const value = option ? option.label[lang] : f.type === 'date' ? v.split('-').reverse().join('/') : v;
      return [f.label[lang], value] as const;
    });

export const ieltsEmail = (p: { kind: IeltsKind; lang: Lang; ref: string; data: Record<string, string>; updated: boolean; logoUrl: string }) => {
  const c = copy[p.lang];
  const k = c[p.kind];
  const accent = p.kind === 'exam' ? '#3F3D99' : '#1A7A72';
  const accentBg = p.kind === 'exam' ? '#ECEBF8' : '#E3F4F2';
  const rows = summaryRows(p.kind, p.data, p.lang);
  const bank = [
    [c.labels.holder, payment.holder],
    [c.labels.bank, payment.bank],
    [c.labels.rib, payment.rib],
    [c.labels.iban, payment.iban],
    [c.labels.bic, payment.bic],
    [c.labels.branch, payment.branch],
  ];
  const tr = (label: string, value: string, mono = false) =>
    `<tr><td style="padding:7px 0;border-bottom:1px solid #DCE5EE;font:500 12px/1.4 Arial,Helvetica,sans-serif;color:#4A5872;width:42%;vertical-align:top;">${esc(label)}</td><td style="padding:7px 0;border-bottom:1px solid #DCE5EE;font:600 14px/1.4 ${mono ? "'Courier New',monospace" : 'Arial,Helvetica,sans-serif'};color:#0F2A5C;">${esc(value)}</td></tr>`;

  const html = `<!doctype html><html lang="${p.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(k.subject(p.ref))}</title></head>
<body style="margin:0;padding:0;background:#F3F7FA;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F7FA;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #DCE5EE;">
<tr><td style="height:6px;background:${accent};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td align="center" style="padding:28px 32px 8px;"><img src="${p.logoUrl}" width="200" alt="IHEC Carthage English Academy" style="display:block;width:200px;max-width:100%;height:auto;border:0;"></td></tr>
<tr><td style="padding:16px 32px 0;">
<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${accentBg};color:${accent};font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;">✓ ${k.badge}</span>
<h1 style="margin:18px 0 8px;font:700 24px/1.25 Georgia,'Times New Roman',serif;color:#0F2A5C;">${esc(c.hello(p.data.firstName))}</h1>
<p style="margin:0;font:400 15px/1.6 Arial,Helvetica,sans-serif;color:#13213D;">${k.intro}</p>
<ol style="margin:12px 0 0;padding-left:20px;font:400 15px/1.6 Arial,Helvetica,sans-serif;color:#13213D;">${k.steps.map((s) => `<li style="margin:4px 0;">${esc(s)}</li>`).join('')}</ol>
<p style="margin:16px 0 0;font:600 14px/1.4 Arial,Helvetica,sans-serif;color:#4A5872;">${c.reference} : <span style="font-family:'Courier New',monospace;color:${accent};letter-spacing:.08em;">${p.ref}</span></p>
${p.updated ? `<p style="margin:8px 0 0;font:400 13px/1.5 Arial,Helvetica,sans-serif;color:#4A5872;">${c.updated}</p>` : ''}
</td></tr>
${
  p.kind === 'exam'
    ? `<tr><td style="padding:20px 32px 0;"><div style="padding:16px 18px;border-radius:12px;background:${accentBg};">
<p style="margin:0 0 8px;font:700 12px/1.4 Arial,Helvetica,sans-serif;color:${accent};text-transform:uppercase;letter-spacing:.08em;">${k.bankTitle}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${bank.map(([l, v]) => tr(l, v, l === 'RIB' || l === 'IBAN' || l === 'BIC')).join('')}</table>
<p style="margin:12px 0 0;font:400 14px/1.5 Arial,Helvetica,sans-serif;color:#13213D;">${c.sendTo} <a href="mailto:${payment.receiptTo}?subject=${encodeURIComponent(`IELTS ${p.ref}`)}" style="color:${accent};font-weight:700;">${payment.receiptTo}</a></p>
</div></td></tr>`
    : ''
}
<tr><td style="padding:20px 32px 8px;">
<p style="margin:0 0 6px;font:700 17px/1.3 Georgia,'Times New Roman',serif;color:#0F2A5C;">${k.summary}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:2px solid #0F2A5C;">${rows.map(([l, v]) => tr(l, v)).join('')}</table>
<p style="margin:12px 0 0;font:400 13px/1.55 Arial,Helvetica,sans-serif;color:#4A5872;">${k.check}</p>
</td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid #DCE5EE;background:#FAFCFD;margin-top:12px;">
<p style="margin:0;font:400 12px/1.6 Arial,Helvetica,sans-serif;color:#4A5872;"><strong style="color:#0F2A5C;">IHEC English Academy</strong> · Communicate • Lead • Succeed · IHEC Carthage</p>
</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    c.hello(p.data.firstName),
    '',
    k.intro,
    ...k.steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `${c.reference}: ${p.ref}`,
    ...(p.kind === 'exam' ? ['', `${k.bankTitle}:`, ...bank.map(([l, v]) => `${l}: ${v}`), `${c.sendTo} ${payment.receiptTo}`] : []),
    '',
    `${k.summary}:`,
    ...rows.map(([l, v]) => `${l}: ${v}`),
    '',
    k.check,
    '',
    'IHEC English Academy — IHEC Carthage',
  ].join('\n');

  return { subject: k.subject(p.ref), html, text };
};
