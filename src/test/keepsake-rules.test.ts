import { describe, expect, it } from 'vitest';
import { diffParts, toLocalInput } from '@/lib/store';
import { blankPage, historyDays, savePage } from '@/lib/notebook';
describe('Precise counters', () => {
  it('preserves hours minutes and seconds in the selected start', () => { expect(toLocalInput('2025-08-26T03:24:13')).toBe('2025-08-26T03:24:13'); });
  it('computes the requested month day hour minute second countdown', () => { expect(diffParts(new Date(2026,0,1),new Date(2026,3,3,3,24,13))).toEqual({years:0,months:3,days:2,hours:3,minutes:24,seconds:13,done:false}); });
});
describe('Daily notebook', () => {
  it('starts a new date without carrying yesterday text', () => { const book = savePage({},'2026-12-09',{...blankPage(),text:'Tegnap'}); expect(book['2026-12-10'] ?? blankPage()).toEqual({text:'',drawing:'',photos:[]}); });
  it('omits empty dates from History', () => { expect(historyDays({'2026-12-08':blankPage(),'2026-12-09':{...blankPage(),text:'Emlék'},'2026-12-10':{...blankPage(),text:'Ma'}},'2026-12-10')).toEqual(['2026-12-09']); });
  it('keeps a drawing-only day', () => { const book = savePage({},'2026-12-09',{...blankPage(),drawing:'data:image/png;base64,drawing'}); expect(historyDays(book,'2026-12-10')).toEqual(['2026-12-09']); });
});
