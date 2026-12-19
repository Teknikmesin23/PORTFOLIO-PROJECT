const BERKSHIRE_ORIGIN = 'https://www.berkshirehathaway.com';

// Static allowlist synced strictly with src/data/berkshireLetters.ts (1977–2024).
// Prevents SSRF: client input can only select an integer fiscal year key below.
export const BERKSHIRE_SOURCE_ALLOWLIST = {
  2024: { path: 'letters/2024ltr.pdf', pdf: 'letters/2024ltr.pdf', type: 'pdf' },
  2023: { path: 'letters/2023ltr.pdf', pdf: 'letters/2023ltr.pdf', type: 'pdf' },
  2022: { path: 'letters/2022ltr.pdf', pdf: 'letters/2022ltr.pdf', type: 'pdf' },
  2021: { path: 'letters/2021ltr.pdf', pdf: 'letters/2021ltr.pdf', type: 'pdf' },
  2020: { path: 'letters/2020ltr.pdf', pdf: 'letters/2020ltr.pdf', type: 'pdf' },
  2019: { path: 'letters/2019ltr.pdf', pdf: 'letters/2019ltr.pdf', type: 'pdf' },
  2018: { path: 'letters/2018ltr.pdf', pdf: 'letters/2018ltr.pdf', type: 'pdf' },
  2017: { path: 'letters/2017ltr.pdf', pdf: 'letters/2017ltr.pdf', type: 'pdf' },
  2016: { path: 'letters/2016ltr.pdf', pdf: 'letters/2016ltr.pdf', type: 'pdf' },
  2015: { path: 'letters/2015ltr.pdf', pdf: 'letters/2015ltr.pdf', type: 'pdf' },
  2014: { path: 'letters/2014ltr.pdf', pdf: 'letters/2014ltr.pdf', type: 'pdf' },
  2013: { path: 'letters/2013ltr.pdf', pdf: 'letters/2013ltr.pdf', type: 'pdf' },
  2012: { path: 'letters/2012ltr.pdf', pdf: 'letters/2012ltr.pdf', type: 'pdf' },
  2011: { path: 'letters/2011ltr.pdf', pdf: 'letters/2011ltr.pdf', type: 'pdf' },
  2010: { path: 'letters/2010ltr.pdf', pdf: 'letters/2010ltr.pdf', type: 'pdf' },
  2009: { path: 'letters/2009ltr.pdf', pdf: 'letters/2009ltr.pdf', type: 'pdf' },
  2008: { path: 'letters/2008ltr.pdf', pdf: 'letters/2008ltr.pdf', type: 'pdf' },
  2007: { path: 'letters/2007ltr.pdf', pdf: 'letters/2007ltr.pdf', type: 'pdf' },
  2006: { path: 'letters/2006ltr.pdf', pdf: 'letters/2006ltr.pdf', type: 'pdf' },
  2005: { path: 'letters/2005ltr.pdf', pdf: 'letters/2005ltr.pdf', type: 'pdf' },
  2004: { path: 'letters/2004ltr.pdf', pdf: 'letters/2004ltr.pdf', type: 'pdf' },
  2003: { path: 'letters/2003ltr.pdf', pdf: 'letters/2003ltr.pdf', type: 'pdf' },
  2002: { path: 'letters/2002pdf.pdf', pdf: 'letters/2002pdf.pdf', type: 'pdf' },
  2001: { path: '2001ar/2001letter.html', pdf: 'letters/2001pdf.pdf', type: 'html' },
  2000: { path: '2000ar/2000letter.html', pdf: 'letters/2000pdf.pdf', type: 'html' },
  1999: { path: 'letters/1999htm.html', pdf: 'letters/final1999pdf.pdf', type: 'html' },
  1998: { path: 'letters/1998htm.html', pdf: 'letters/1998pdf.pdf', type: 'html' },
  1997: { path: 'letters/1997.html', type: 'html' },
  1996: { path: 'letters/1996.html', type: 'html' },
  1995: { path: 'letters/1995.html', type: 'html' },
  1994: { path: 'letters/1994.html', type: 'html' },
  1993: { path: 'letters/1993.html', type: 'html' },
  1992: { path: 'letters/1992.html', type: 'html' },
  1991: { path: 'letters/1991.html', type: 'html' },
  1990: { path: 'letters/1990.html', type: 'html' },
  1989: { path: 'letters/1989.html', type: 'html' },
  1988: { path: 'letters/1988.html', type: 'html' },
  1987: { path: 'letters/1987.html', type: 'html' },
  1986: { path: 'letters/1986.html', type: 'html' },
  1985: { path: 'letters/1985.html', type: 'html' },
  1984: { path: 'letters/1984.html', type: 'html' },
  1983: { path: 'letters/1983.html', type: 'html' },
  1982: { path: 'letters/1982.html', type: 'html' },
  1981: { path: 'letters/1981.html', type: 'html' },
  1980: { path: 'letters/1980.html', type: 'html' },
  1979: { path: 'letters/1979.html', type: 'html' },
  1978: { path: 'letters/1978.html', type: 'html' },
  1977: { path: 'letters/1977.html', type: 'html' },
};

export function resolveBerkshireEntry(yearParam, formatParam) {
  const yearNum = Number.parseInt(String(yearParam ?? ''), 10);
  if (!Number.isInteger(yearNum) || String(yearNum) !== String(yearParam ?? '').trim()) {
    return null;
  }
  const entry = BERKSHIRE_SOURCE_ALLOWLIST[yearNum];
  if (!entry) return null;

  if (formatParam === 'pdf' && entry.pdf) {
    return { year: yearNum, path: entry.pdf, type: 'pdf', url: `${BERKSHIRE_ORIGIN}/${entry.pdf}` };
  }
  return { year: yearNum, path: entry.path, type: entry.type, url: `${BERKSHIRE_ORIGIN}/${entry.path}` };
}

function resolveSafeBerkshireUrl(rawUrl, baseUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return null;
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return null;
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') return null;
    if (resolved.protocol === 'http:' && resolved.hostname.endsWith('berkshirehathaway.com')) {
      resolved.protocol = 'https:';
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

export function sanitizeBerkshireHtml(rawHtml, sourceUrl, theme = 'light', year = '') {
  const isDark = theme === 'dark';
  let html = String(rawHtml ?? '');

  // Extract body contents if present
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    html = bodyMatch[1];
  } else {
    html = html
      .replace(/<!doctype[^>]*>/gi, '')
      .replace(/<head[\s\S]*?<\/head>/gi, '')
      .replace(/<\/?(html|body)[^>]*>/gi, '');
  }

  // Remove executable/active/unsafe elements completely
  html = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed\b[^>]*\/?>/gi, '')
    .replace(/<applet\b[^>]*>[\s\S]*?<\/applet>/gi, '')
    .replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, '')
    .replace(/<(meta|base|link|input|button|select|textarea)\b[^>]*\/?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Strip inline event handlers and legacy presentational attrs that clash with dark mode
  html = html
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(bgcolor|text|link|vlink|alink|style|face|color|background)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Rewrite href attributes safely to open externally
  html = html.replace(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (_, d, s, u) => {
    const raw = d ?? s ?? u ?? '';
    const safe = resolveSafeBerkshireUrl(raw, sourceUrl);
    if (!safe) return 'href="#"';
    const escaped = safe.replace(/"/g, '&quot;');
    return `href="${escaped}" target="_blank" rel="noopener noreferrer"`;
  });

  // Rewrite src attributes safely (images hosted by Berkshire Hathaway)
  html = html.replace(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (_, d, s, u) => {
    const raw = d ?? s ?? u ?? '';
    const safe = resolveSafeBerkshireUrl(raw, sourceUrl);
    if (!safe) return 'src=""';
    const escaped = safe.replace(/"/g, '&quot;');
    return `src="${escaped}" loading="lazy" referrerpolicy="no-referrer"`;
  });

  const bg = isDark ? '#141519' : '#faf8f4';
  const fg = isDark ? '#eae6de' : '#1d1a16';
  const muted = isDark ? '#a8a299' : '#5e564d';
  const rule = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(29,26,22,0.12)';
  const accent = '#ff5a3c';
  const preBg = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(29,26,22,0.035)';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Berkshire Hathaway Shareholder Letter ${String(year).replace(/[^0-9]/g, '')}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: ${bg};
    color: ${fg};
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Georgia, serif;
    font-size: 15px;
    line-height: 1.65;
    -webkit-text-size-adjust: 100%;
    overflow-x: hidden;
  }
  main {
    max-width: 78ch;
    margin: 0 auto;
    padding: 22px 18px 44px;
    overflow-wrap: anywhere;
  }
  @media (min-width: 640px) {
    main { padding: 32px 34px 56px; font-size: 15.5px; }
  }
  p { margin: 0 0 1em; }
  a { color: ${accent}; text-decoration: underline; text-underline-offset: 2px; }
  hr { border: 0; border-top: 1px solid ${rule}; margin: 1.6em 0; }
  img { max-width: 100%; height: auto; border-radius: 6px; }
  pre {
    background: ${preBg};
    border: 1px solid ${rule};
    border-radius: 10px;
    padding: 12px;
    max-width: 100%;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    word-break: break-word;
    overflow-x: auto;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 11.5px;
    line-height: 1.5;
    -webkit-overflow-scrolling: touch;
  }
  @media (min-width: 640px) {
    pre { padding: 16px; font-size: 12.5px; }
  }
  table {
    display: block;
    width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
    margin: 1.25em 0;
    font-size: 13px;
    -webkit-overflow-scrolling: touch;
  }
  th, td {
    padding: 6px 10px;
    border-bottom: 1px solid ${rule};
    text-align: left;
    vertical-align: top;
  }
  font { color: inherit !important; }
  .source-note {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${muted};
    border-bottom: 1px solid ${rule};
    padding-bottom: 12px;
    margin-bottom: 20px;
  }
</style>
</head>
<body>
<main>
  <div class="source-note">Berkshire Hathaway Inc. · Shareholder Letter ${String(year).replace(/[^0-9]/g, '')}</div>
  ${html}
</main>
</body>
</html>`;
}

export default async function handler(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const reqUrl = new URL(request.url);
  const year = reqUrl.searchParams.get('year');
  const format = reqUrl.searchParams.get('format');
  const theme = reqUrl.searchParams.get('theme') === 'dark' ? 'dark' : 'light';

  const resolved = resolveBerkshireEntry(year, format);
  if (!resolved) {
    return new Response('Letter not found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  try {
    const upstream = await fetch(resolved.url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; PortfolioReader/1.0)',
        accept: resolved.type === 'pdf' ? 'application/pdf,*/*' : 'text/html,*/*',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!upstream.ok) {
      return new Response('Upstream letter unavailable', {
        status: 502,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }

    // Verify redirect stayed strictly on Berkshire Hathaway's official host
    try {
      const finalHost = new URL(upstream.url || resolved.url).hostname.toLowerCase();
      if (finalHost !== 'www.berkshirehathaway.com' && finalHost !== 'berkshirehathaway.com') {
        return new Response('Unexpected upstream origin', { status: 502 });
      }
    } catch {
      return new Response('Invalid upstream origin', { status: 502 });
    }

    if (resolved.type === 'pdf') {
      const bytes = await upstream.arrayBuffer();
      const fileName = resolved.path.split('/').pop() || `${resolved.year}ltr.pdf`;
      return new Response(request.method === 'HEAD' ? null : bytes, {
        status: 200,
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': `inline; filename="${fileName}"`,
          'cache-control': 'public, max-age=86400, s-maxage=86400',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    const htmlBuffer = await upstream.arrayBuffer();
    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    let rawHtml;
    if (/charset=(iso-8859-1|latin1|windows-1252|cp1252)/i.test(contentType)) {
      rawHtml = new TextDecoder('windows-1252').decode(htmlBuffer);
    } else {
      const utf8Text = new TextDecoder('utf-8').decode(htmlBuffer);
      rawHtml = utf8Text.includes('\uFFFD')
        ? new TextDecoder('windows-1252').decode(htmlBuffer)
        : utf8Text;
    }
    const cleanHtml = sanitizeBerkshireHtml(rawHtml, resolved.url, theme, resolved.year);
    return new Response(request.method === 'HEAD' ? null : cleanHtml, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=86400, s-maxage=86400',
        'content-security-policy':
          "default-src 'none'; img-src https://www.berkshirehathaway.com https://berkshirehathaway.com data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
        'x-content-type-options': 'nosniff',
      },
    });
  } catch {
    return new Response('Could not load shareholder letter', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
}
