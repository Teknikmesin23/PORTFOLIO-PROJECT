import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../data/translations';

test('all six languages have ten concise notes in five categories', () => {
  for (const locale of Object.values(TRANSLATIONS)) {
    assert.equal(locale.hero.letterCategories.length, 5);
    assert.equal(locale.hero.letterMessages.length, 10);
    assert.equal(new Set(locale.hero.letterMessages).size, 10);
    assert.ok(locale.hero.letterMessages.every(message => message.trim().length > 0 && message.length <= 120));
    assert.ok(locale.hero.letterCategories.every(category => category.trim().length > 0));
  }
});
