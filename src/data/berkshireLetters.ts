import {
  formatBerkshireLetterTitle,
  type BerkshireDocumentFormat,
  type BerkshireLetterEntry
} from '../utils/berkshire.ts';

interface OfficialLetterRecord {
  fiscalYear: number;
  author: string;
  authorRole?: string;
  letterDate?: string;
  /** Exact relative href listed on https://www.berkshirehathaway.com/letters/letters.html */
  indexHref: string;
  /** Direct official HTML or PDF path on https://www.berkshirehathaway.com/ */
  sourcePath: string;
  /** Direct official PDF path when a PDF version is published alongside or instead of HTML */
  pdfPath?: string;
  documentFormat: BerkshireDocumentFormat;
}

const SITE_BASE_URL = 'https://www.berkshirehathaway.com/';
const LETTERS_BASE_URL = `${SITE_BASE_URL}letters/`;

/**
 * Static index verified against https://www.berkshirehathaway.com/letters/letters.html
 * (1977 through 2024, descending). No letter body copy, editorial summaries,
 * highlight metrics, or reading-time estimates are stored locally.
 *
 * Embedding check: www.berkshirehathaway.com serves X-Frame-Options: SAMEORIGIN
 * on both HTML and PDF shareholder letter responses, so letters open directly
 * on the official domain in a new tab.
 */
const OFFICIAL_LETTER_RECORDS: OfficialLetterRecord[] = [
  { fiscalYear: 2024, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 22, 2025', indexHref: '2024ltr.pdf', sourcePath: 'letters/2024ltr.pdf', pdfPath: 'letters/2024ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2023, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 24, 2024', indexHref: '2023ltr.pdf', sourcePath: 'letters/2023ltr.pdf', pdfPath: 'letters/2023ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2022, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 25, 2023', indexHref: '2022ltr.pdf', sourcePath: 'letters/2022ltr.pdf', pdfPath: 'letters/2022ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2021, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 26, 2022', indexHref: '2021ltr.pdf', sourcePath: 'letters/2021ltr.pdf', pdfPath: 'letters/2021ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2020, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 2021', indexHref: '2020ltr.pdf', sourcePath: 'letters/2020ltr.pdf', pdfPath: 'letters/2020ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2019, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 22, 2020', indexHref: '2019ltr.pdf', sourcePath: 'letters/2019ltr.pdf', pdfPath: 'letters/2019ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2018, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 23, 2019', indexHref: '2018ltr.pdf', sourcePath: 'letters/2018ltr.pdf', pdfPath: 'letters/2018ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2017, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 24, 2018', indexHref: '2017ltr.pdf', sourcePath: 'letters/2017ltr.pdf', pdfPath: 'letters/2017ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2016, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 25, 2017', indexHref: '2016ltr.pdf', sourcePath: 'letters/2016ltr.pdf', pdfPath: 'letters/2016ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2015, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 2016', indexHref: '2015ltr.pdf', sourcePath: 'letters/2015ltr.pdf', pdfPath: 'letters/2015ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2014, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 2015', indexHref: '2014ltr.pdf', sourcePath: 'letters/2014ltr.pdf', pdfPath: 'letters/2014ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2013, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 2014', indexHref: '2013ltr.pdf', sourcePath: 'letters/2013ltr.pdf', pdfPath: 'letters/2013ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2012, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 2013', indexHref: '2012ltr.pdf', sourcePath: 'letters/2012ltr.pdf', pdfPath: 'letters/2012ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2011, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 25, 2012', indexHref: '2011ltr.pdf', sourcePath: 'letters/2011ltr.pdf', pdfPath: 'letters/2011ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2010, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 26, 2011', indexHref: '2010ltr.pdf', sourcePath: 'letters/2010ltr.pdf', pdfPath: 'letters/2010ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2009, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 26, 2010', indexHref: '2009ltr.pdf', sourcePath: 'letters/2009ltr.pdf', pdfPath: 'letters/2009ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2008, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 2009', indexHref: '2008ltr.pdf', sourcePath: 'letters/2008ltr.pdf', pdfPath: 'letters/2008ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2007, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 2008', indexHref: '2007ltr.pdf', sourcePath: 'letters/2007ltr.pdf', pdfPath: 'letters/2007ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2006, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 2007', indexHref: '2006ltr.pdf', sourcePath: 'letters/2006ltr.pdf', pdfPath: 'letters/2006ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2005, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 2006', indexHref: '2005ltr.pdf', sourcePath: 'letters/2005ltr.pdf', pdfPath: 'letters/2005ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2004, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 2005', indexHref: '2004ltr.pdf', sourcePath: 'letters/2004ltr.pdf', pdfPath: 'letters/2004ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2003, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 2004', indexHref: '2003.html', sourcePath: 'letters/2003ltr.pdf', pdfPath: 'letters/2003ltr.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2002, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 21, 2003', indexHref: '2002.html', sourcePath: 'letters/2002pdf.pdf', pdfPath: 'letters/2002pdf.pdf', documentFormat: 'pdf' },
  { fiscalYear: 2001, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 2002', indexHref: '2001.html', sourcePath: '2001ar/2001letter.html', pdfPath: 'letters/2001pdf.pdf', documentFormat: 'html+pdf' },
  { fiscalYear: 2000, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 2001', indexHref: '2000.html', sourcePath: '2000ar/2000letter.html', pdfPath: 'letters/2000pdf.pdf', documentFormat: 'html+pdf' },
  { fiscalYear: 1999, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 2000', indexHref: '1999.html', sourcePath: 'letters/1999htm.html', pdfPath: 'letters/final1999pdf.pdf', documentFormat: 'html+pdf' },
  { fiscalYear: 1998, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 1999', indexHref: '1998.html', sourcePath: 'letters/1998htm.html', pdfPath: 'letters/1998pdf.pdf', documentFormat: 'html+pdf' },
  { fiscalYear: 1997, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 1998', indexHref: '1997.html', sourcePath: 'letters/1997.html', documentFormat: 'html' },
  { fiscalYear: 1996, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 1997', indexHref: '1996.html', sourcePath: 'letters/1996.html', documentFormat: 'html' },
  { fiscalYear: 1995, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 1996', indexHref: '1995.html', sourcePath: 'letters/1995.html', documentFormat: 'html' },
  { fiscalYear: 1994, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 7, 1995', indexHref: '1994.html', sourcePath: 'letters/1994.html', documentFormat: 'html' },
  { fiscalYear: 1993, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 1994', indexHref: '1993.html', sourcePath: 'letters/1993.html', documentFormat: 'html' },
  { fiscalYear: 1992, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 1993', indexHref: '1992.html', sourcePath: 'letters/1992.html', documentFormat: 'html' },
  { fiscalYear: 1991, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 1992', indexHref: '1991.html', sourcePath: 'letters/1991.html', documentFormat: 'html' },
  { fiscalYear: 1990, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 1, 1991', indexHref: '1990.html', sourcePath: 'letters/1990.html', documentFormat: 'html' },
  { fiscalYear: 1989, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 2, 1990', indexHref: '1989.html', sourcePath: 'letters/1989.html', documentFormat: 'html' },
  { fiscalYear: 1988, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 28, 1989', indexHref: '1988.html', sourcePath: 'letters/1988.html', documentFormat: 'html' },
  { fiscalYear: 1987, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 29, 1988', indexHref: '1987.html', sourcePath: 'letters/1987.html', documentFormat: 'html' },
  { fiscalYear: 1986, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 1987', indexHref: '1986.html', sourcePath: 'letters/1986.html', documentFormat: 'html' },
  { fiscalYear: 1985, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 4, 1986', indexHref: '1985.html', sourcePath: 'letters/1985.html', documentFormat: 'html' },
  { fiscalYear: 1984, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 25, 1985', indexHref: '1984.html', sourcePath: 'letters/1984.html', documentFormat: 'html' },
  { fiscalYear: 1983, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 14, 1984', indexHref: '1983.html', sourcePath: 'letters/1983.html', documentFormat: 'html' },
  { fiscalYear: 1982, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 3, 1983', indexHref: '1982.html', sourcePath: 'letters/1982.html', documentFormat: 'html' },
  { fiscalYear: 1981, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 26, 1982', indexHref: '1981.html', sourcePath: 'letters/1981.html', documentFormat: 'html' },
  { fiscalYear: 1980, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'February 27, 1981', indexHref: '1980.html', sourcePath: 'letters/1980.html', documentFormat: 'html' },
  { fiscalYear: 1979, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 3, 1980', indexHref: '1979.html', sourcePath: 'letters/1979.html', documentFormat: 'html' },
  { fiscalYear: 1978, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 26, 1979', indexHref: '1978.html', sourcePath: 'letters/1978.html', documentFormat: 'html' },
  { fiscalYear: 1977, author: 'Warren E. Buffett', authorRole: 'Chairman of the Board', letterDate: 'March 14, 1978', indexHref: '1977.html', sourcePath: 'letters/1977.html', documentFormat: 'html' }
];

const sortedRecords = [...OFFICIAL_LETTER_RECORDS].sort(
  (a, b) => b.fiscalYear - a.fiscalYear
);

export const BERKSHIRE_LETTERS: BerkshireLetterEntry[] = sortedRecords.map((rec) => {
  const sequence = rec.fiscalYear - 1976; // 1977 -> BH-01
  const entryNumber = `BH-${String(sequence).padStart(2, '0')}`;
  const indexUrl = `${LETTERS_BASE_URL}${rec.indexHref}`;
  const sourceUrl = `${SITE_BASE_URL}${rec.sourcePath}`;
  const pdfUrl = rec.pdfPath ? `${SITE_BASE_URL}${rec.pdfPath}` : undefined;

  return {
    id: `berkshire-${rec.fiscalYear}`,
    entryNumber,
    fiscalYear: rec.fiscalYear,
    author: rec.author,
    authorRole: rec.authorRole,
    verifiedPublicationDate: rec.letterDate ?? '',
    indexUrl,
    sourceUrl,
    pdfUrl,
    documentFormat: rec.documentFormat,
    supportsEmbedding: false,
    wordCount: 0,
    readTimeMinutes: 0,
    permissionStatus: 'official-source-only',
    verificationStatus: 'verified-official-index',
    copyrightNotice:
      'All shareholder letters include copyrighted material published by Berkshire Hathaway Inc.',
    keyTopics: [],
    verifiedMetrics: [],
    en: {
      title: formatBerkshireLetterTitle(rec.fiscalYear, 'en'),
      shortDescription: '',
      contentKindLabel: 'Official Shareholder Letter (English)',
      blocks: []
    },
    idLocale: {
      title: formatBerkshireLetterTitle(rec.fiscalYear, 'id'),
      shortDescription: '',
      contentKindLabel: 'Surat Pemegang Saham Resmi (Bahasa Inggris)',
      blocks: []
    }
  };
});
