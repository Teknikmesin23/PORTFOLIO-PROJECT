import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../data/translations';
import { PORTFOLIO_WORKS } from '../data/portfolioData';

test('internship book uses the final tank thickness report instead of legacy remaining life assessment', () => {
  const id = 'pertamina-rla-wtp';
  const finalTitle = 'Analisis Distribusi Ketebalan Tangki sebagai Dasar Perencanaan Inspeksi Lanjutan pada Water Treatment Plant (WTP)';
  assert.equal(TRANSLATIONS.id.books.items[id].title, finalTitle);
  const source = PORTFOLIO_WORKS.find(x => x.id === id);
  assert.equal(source?.title, TRANSLATIONS.en.books.items[id].title);
  for (const locale of Object.values(TRANSLATIONS)) {
    const item = locale.books.items[id];
    assert.ok(item.title.includes('WTP'));
    assert.ok(!item.coverLines.join(' ').includes('RLA'));
    assert.equal(item.extendedExcerpt.length, 3);
    assert.equal(item.takeaways.length, 3);
    assert.equal(item.topics.length, 3);
  }
});
