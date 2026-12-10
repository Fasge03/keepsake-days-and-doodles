import type { Photo } from '../components/Polaroid';
export type NotePage = { text: string; drawing: string; photos: Photo[] };
export type Notebook = Record<string, NotePage>;
export const blankPage = (): NotePage => ({ text: '', drawing: '', photos: [] });
export function hasContent(page: NotePage) { return Boolean(page.text.trim() || page.drawing || page.photos.length); }
export function historyDays(book: Notebook, today: string) { return Object.keys(book).filter(day => day < today && book[day] && hasContent(book[day])).sort().reverse(); }
export function savePage(book: Notebook, day: string, page: NotePage): Notebook { const next = { ...book }; if (hasContent(page)) next[day] = page; else delete next[day]; return next; }
