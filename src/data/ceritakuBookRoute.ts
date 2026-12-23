// Route-only module; never load the manuscript just to determine which page to show.
export const CERITAKU_BOOK_ROUTE = '/books/ceritaku-belum-selesai';
export function isCeritakuBookPath(pathname: string): boolean {
  return /^\/books\/ceritaku-belum-selesai\/?$/i.test(pathname);
}
