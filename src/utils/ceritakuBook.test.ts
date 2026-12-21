import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {
  CERITAKU_BOOK_META,
  CERITAKU_CHAPTERS,
  CERITAKU_SIGNATURE_URL,
  FRAGMENTS_OF_BECOMING_META,
  FRAGMENTS_OF_BECOMING_NOTES,
  countBookWords,
  estimateReadingMinutes,
  findBookChapterBySlug,
  isCeritakuBookPath,
} from '../data/ceritakuBook';

test('Ceritaku Belum Selesai metadata and chapter structure match editorial constraints', () => {
  assert.equal(CERITAKU_BOOK_META.slug, 'ceritaku-belum-selesai');
  assert.equal(CERITAKU_BOOK_META.author, 'Ananda Nur Daffa Zain');
  assert.equal(CERITAKU_BOOK_META.publicationYear, '2026');
  assert.equal(CERITAKU_BOOK_META.plannedSigningDate, '31 December 2026');
  assert.ok(!('isbn' in CERITAKU_BOOK_META), 'No fabricated ISBN field allowed');

  const expectedSlugs = [
    'persembahan',
    'prolog',
    'bab-1',
    'bab-2',
    'bab-3',
    'bab-4',
    'bab-5',
    'bab-6',
    'bab-7',
    'bab-8',
    'epilog',
    'doa',
    'catatan-penulis',
    'hak-cipta',
  ];
  assert.deepEqual(
    CERITAKU_CHAPTERS.map((c) => c.slug),
    expectedSlugs
  );

  // Closing note must keep the author digital signature URL and planned signing date
  const closing = findBookChapterBySlug('catatan-penulis');
  assert.ok(closing);
  const sigBlock = closing.paragraphs.find((p) => p.kind === 'signature-space');
  assert.ok(sigBlock, 'Closing note must include author signature block');
  assert.match(CERITAKU_SIGNATURE_URL, /^https:\/\/res\.cloudinary\.com\//);
  if (sigBlock && sigBlock.kind === 'signature-space') {
    assert.match(sigBlock.statusNote, /rencana penandatanganan/i);
  }
});

test('word count and reading time calculation are positive and realistic', () => {
  const words = countBookWords();
  assert.ok(words > 1500 && words < 5000, `Unexpected book word count: ${words}`);
  const mins = estimateReadingMinutes(words);
  assert.ok(mins >= 8 && mins <= 30, `Unexpected reading minutes: ${mins}`);
  assert.equal(estimateReadingMinutes(0), 1);
});

test('Fragments of Becoming contains 15 individual notes with reflections linked to valid chapter slugs', () => {
  assert.equal(FRAGMENTS_OF_BECOMING_META.title, 'Fragments of Becoming');
  assert.equal(FRAGMENTS_OF_BECOMING_NOTES.length, 15);

  const ids = new Set<string>();
  for (const note of FRAGMENTS_OF_BECOMING_NOTES) {
    assert.ok(!ids.has(note.id), `Duplicate note id: ${note.id}`);
    ids.add(note.id);
    assert.equal(note.attribution, 'Ananda Nur Daffa Zain — Ceritaku Belum Selesai (2026)');
    assert.ok(note.quote.length > 20, `Quote too short for ${note.id}`);
    assert.ok(note.reflection.length > 20, `Reflection too short for ${note.id}`);
    assert.ok(note.tags.length >= 2, `Missing tags for ${note.id}`);
    const chapter = findBookChapterBySlug(note.chapterSlug);
    assert.ok(chapter, `Broken chapterSlug "${note.chapterSlug}" on ${note.id}`);
  }
});

test('route matching recognizes book reader path cleanly', () => {
  assert.equal(isCeritakuBookPath('/books/ceritaku-belum-selesai'), true);
  assert.equal(isCeritakuBookPath('/books/ceritaku-belum-selesai/'), true);
  assert.equal(isCeritakuBookPath('/books/other-book'), false);
  assert.equal(isCeritakuBookPath('/cv'), false);
  assert.equal(isCeritakuBookPath('/'), false);
});

test('PlaylistSection isolates Spotify IFrameAPI mount node from React DOM reconciliation', async () => {
  const src = await fs.readFile(path.resolve(process.cwd(), 'src/components/PlaylistSection.tsx'), 'utf8');
  assert.ok(src.includes('innerMount = document.createElement'), 'Must mount controller into unmanaged inner div');
  assert.ok(src.includes('createController(\n          innerMount,'), 'IFrameAPI.createController must target innerMount');
  assert.ok(src.includes('assignIframeTitle'), 'Must set title attribute on Spotify-created iframe');
  assert.ok(src.includes('replaceChildren()'), 'Must clean mount safely with replaceChildren()');

  const fnSrc = await fs.readFile(
    path.resolve(process.cwd(), 'netlify/functions/spotify-playlist.mjs'),
    'utf8'
  );
  assert.ok(fnSrc.includes('fetchEmbedHydratedWithRetry'), 'Netlify function must retry transient embed errors');
  assert.ok(fnSrc.includes("errorCode: 'spotify_timeout'"), 'Must report timeout explicitly instead of 404');
  assert.ok(!fnSrc.includes(': 404\n          );'), 'Must not fall back unknown errors to 404');
});
