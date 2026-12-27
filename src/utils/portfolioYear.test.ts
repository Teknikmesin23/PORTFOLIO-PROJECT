import assert from 'node:assert/strict';
import { test } from 'node:test';
import { portfolioYear, nextPortfolioYearDelay, portfolioTomorrowLabel } from './portfolioYear';

test('portfolio year advances precisely at midnight in Yogyakarta', () => {
  const before = Date.parse('2026-12-31T16:59:59.999Z');
  const midnight = before + 1;
  assert.equal(portfolioYear(before), 2026);
  assert.equal(nextPortfolioYearDelay(before), 1);
  assert.equal(portfolioYear(midnight), 2027);
  assert.equal(portfolioYear(Date.parse('2027-12-31T17:00:00Z')), 2028);
});

test('tomorrow postmark follows WIB across month and year boundaries', () => {
  assert.equal(portfolioTomorrowLabel('id', Date.parse('2026-12-27T13:00:00Z')), '28 Desember 2026');
  assert.equal(portfolioTomorrowLabel('en-US', Date.parse('2026-12-30T17:00:00Z')), 'January 1, 2027');
  assert.equal(portfolioTomorrowLabel('id', Date.parse('2026-12-31T17:00:00Z')), '2 Januari 2027');
});
