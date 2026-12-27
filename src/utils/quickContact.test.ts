import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../data/translations';
import { buildQuickContactDrafts, buildContactEmailUrl, buildContactWhatsAppUrl, normalizeContactRecipients, buildMailtoUrl, buildWhatsAppUrl, resolveTemplateLanguageByCountry, formatContactEmailHtml } from './portfolio';

test('direct email and WhatsApp have editable placeholders with matching topic and greeting', () => {
  const contact = TRANSLATIONS.id.contact;
  const drafts = buildQuickContactDrafts({ name: '', email: '', countryCode: 'ID', topic: contact.topics[2], message: '' }, contact.templates, 'id');
  assert.equal(drafts.subject, contact.topics[2]);
  for (const body of [drafts.emailBody, drafts.whatsappBody]) {
    assert.ok(body.includes('[Nama Anda]'));

    assert.ok(body.includes('[Tuliskan tujuan atau detail kolaborasi Anda di sini.]'));
  }
  assert.ok(drafts.whatsappBody.includes(contact.topics[2]));
  assert.ok(drafts.emailBody.includes(`terkait “${contact.topics[2]}”`));
  const mail = buildMailtoUrl('test@example.com', drafts.subject, drafts.emailBody);
  assert.equal(new URL(mail).searchParams.get('body'), drafts.emailBody);
  assert.equal(new URL(buildWhatsAppUrl('+62 123', drafts.whatsappBody)).searchParams.get('text'), drafts.whatsappBody);
});

test('direct draft retains typed details and uses the selected country template, without sending', () => {
  const contact = TRANSLATIONS.en.contact;
  const payload = '  Could we discuss CAD & test planning?\nThank you!  ';
  const drafts = buildQuickContactDrafts({ name: 'Alex', email: 'alex@example.com', countryCode: 'US', topic: contact.topics[1], message: payload }, contact.templates, resolveTemplateLanguageByCountry('US'), 'United States');
  for (const body of [drafts.emailBody, drafts.whatsappBody]) {
    assert.ok(body.includes(payload));
    assert.ok(body.includes('Alex'));
    assert.ok(body.includes('Warm greetings from the United States.'));
    assert.ok(body.includes('alex@example.com'));

  }
  assert.ok(drafts.whatsappBody.includes(contact.topics[1]));
  assert.ok(drafts.emailBody.includes(`regarding “${contact.topics[1]}”`));
});

test('desktop opens Gmail and WhatsApp Web with full draft; mobile uses native links', () => {
  const email = 'test@example.com', subject = 'Research & CAD', body = 'Hello!\nPlease discuss design.';
  const gmail = new URL(buildContactEmailUrl(email, subject, body, true));
  assert.equal(gmail.hostname, 'mail.google.com');
  assert.equal(gmail.searchParams.get('to'), email);
  assert.equal(gmail.searchParams.get('su'), subject);
  assert.equal(gmail.searchParams.get('body'), body);
  const wa = new URL(buildContactWhatsAppUrl('+62 123', body, true));
  assert.equal(wa.hostname, 'web.whatsapp.com');
  assert.equal(wa.searchParams.get('phone'), '62123');
  assert.equal(wa.searchParams.get('text'), body);
  assert.ok(buildContactEmailUrl(email, subject, body, false).startsWith('mailto:'));
  assert.ok(buildContactWhatsAppUrl('+62 123', body, false).startsWith('https://wa.me/'));
});

test('optional CC and BCC are empty by default, validated and only included in email', () => {
  assert.equal(normalizeContactRecipients('a@example.com; b@example.com,a@example.com'), 'a@example.com,b@example.com');
  assert.equal(normalizeContactRecipients('not-an-email'), null);
  const web = new URL(buildContactEmailUrl('to@example.com', 'Subject', 'Message', true, 'a@example.com', 'b@example.com'));
  assert.equal(web.searchParams.get('cc'), 'a@example.com');
  assert.equal(web.searchParams.get('bcc'), 'b@example.com');
  const native = new URL(buildContactEmailUrl('to@example.com', 'Subject', 'Message', false, 'a@example.com', 'b@example.com'));
  assert.equal(native.searchParams.get('cc'), 'a@example.com');
  assert.equal(native.searchParams.get('bcc'), 'b@example.com');
  assert.equal(buildContactEmailUrl('to@example.com', 'Subject', 'Message', true, 'invalid', ''), '');
});

test('professional Indonesian custom draft preserves visitor message and separates greeting and signature', () => {
  const contact = TRANSLATIONS.id.contact;
  const drafts = buildQuickContactDrafts({name:'Agus', email:'agus@example.com', countryCode:'ID', topic:'Halo from tes', message:'Pesan uji untuk kolaborasi.'}, contact.templates, 'id', 'Indonesia');
  assert.equal(drafts.subject, 'Halo from tes');
  assert.ok(drafts.emailBody.startsWith('Yth. Daffa Zain,\n\nPerkenalkan, saya Agus.'));
  assert.ok(drafts.emailBody.includes('Pesan uji untuk kolaborasi.'));
  assert.ok(drafts.emailBody.includes('terkait “Halo from tes”'));
  assert.ok(!drafts.emailBody.includes('Topik:'));
  assert.ok(drafts.whatsappBody.includes('*Halo from tes*'));
  assert.ok(drafts.emailBody.endsWith('Salam hangat dari Indonesia.\n\nHormat saya,\nAgus\nEmail balasan: agus@example.com'));
  assert.ok(drafts.whatsappBody.startsWith('Halo Daffa Zain, perkenalkan saya Agus.'));
  assert.ok(drafts.whatsappBody.includes('Pesan uji untuk kolaborasi.'));
});

test('rich email formatting escapes user-provided markup and styles only appropriate lines', () => {
  const html = formatContactEmailHtml('Yth. Daffa Zain,\n\nPerkenalkan, saya Agus. Melalui portofolio ini, saya ingin menghubungi Anda terkait “Riset”.\n\n<script>alert(1)</script>\n\nSalam hangat dari Indonesia.\n\nHormat saya,\nAgus');
  assert.ok(html.includes('<strong>Yth. Daffa Zain,</strong>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('<em>Salam hangat dari Indonesia.</em>'));
  assert.ok(html.includes('<strong>Agus</strong>'));
  assert.ok(html.includes('terkait <strong>“Riset”</strong>'));
});

test('Indonesia, Malaysia and Brunei select Indonesian; other countries select English', () => {
  for (const code of ['ID','MY','BN',' my ']) assert.equal(resolveTemplateLanguageByCountry(code), 'id');
  for (const code of ['US','GB','SG','JP','AU','']) assert.equal(resolveTemplateLanguageByCountry(code), 'en');
  for (const [countryCode,country] of [['MY','Malaysia'],['BN','Brunei']]) {
    const language = resolveTemplateLanguageByCountry(countryCode);
    const draft = buildQuickContactDrafts({name:'Amir',email:'',countryCode,topic:'Kolaborasi Riset',message:'Saya ingin berdiskusi.'},TRANSLATIONS[language].contact.templates,language,country);
    assert.ok(draft.emailBody.startsWith('Yth. Daffa Zain,'));
    assert.ok(draft.emailBody.includes(`Salam hangat dari ${country}.`));
  }
});
