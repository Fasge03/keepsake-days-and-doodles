import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { Type, Pencil, ImagePlus, Eraser, ChevronRight, Upload, Trash2, Undo2, History, X } from 'lucide-react';
import { PageIn } from '@/components/TopNav';
import { Polaroid } from '@/components/Polaroid';
import { Button } from '@/components/ui/button';
import { WoodBox } from '@/components/WoodBox';
import { uid, fileToDataUrl, dateKey, useStored } from '@/lib/store';
import { blankPage, savePage, historyDays, type NotePage, type Notebook } from '@/lib/notebook';
import { pageHead } from '@/lib/head';
export const Route = createFileRoute('/notes')({ head: () => pageHead('NotesforU', 'Napi fehér lap íráshoz, rajzhoz és fotókhoz, megőrzött előzményekkel.'), component: NotesPage });
type Mode = 'write' | 'draw' | 'image';
const W = 820, H = 1100;
const inks = [ { name: 'Grafit', token: '--ink-charcoal' }, { name: 'Rózsaszín', token: '--ink-rose' }, { name: 'Kék', token: '--ink-blue' }, { name: 'Zöld', token: '--ink-green' } ];
function NotesPage() {
  const [today, setToday] = useState('');
  const [book, setBook, ready] = useStored<Notebook>('notes-notebook', {});
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState(false);
  const [mode, setMode] = useState<Mode>('write');
  const [panel, setPanel] = useState(true);
  const [erase, setErase] = useState(false);
  const [ink, setInk] = useState('--ink-charcoal');
  const [customInk, setCustomInk] = useState('#333333');
  const [pencilSize, setPencilSize] = useState(3);
  const [eraserSize, setEraserSize] = useState(24);
  const [dropOpen, setDropOpen] = useState(false);
  const [undo, setUndo] = useState<NotePage[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const drawingNow = useRef(false);
  const date = selected ?? today;
  const page = book[date] ?? blankPage();
  const readOnly = selected !== null;
  useEffect(() => {
    setToday(dateKey(new Date()));
    const timer = setInterval(() => {
      const next = dateKey(new Date());
      setToday((current) => {
        if (current !== next) {
          setSelected(null);
          setUndo([]);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!ready || Object.keys(book).length > 0) return;
    try {
      const legacy: NotePage = {
        text: JSON.parse(localStorage.getItem('notes-text') ?? '""') as string,
        drawing: JSON.parse(localStorage.getItem('notes-drawing') ?? '""') as string,
        photos: JSON.parse(localStorage.getItem('notes-photos') ?? '[]') as NotePage['photos'],
      };
      if (legacy.text || legacy.drawing || legacy.photos.length) setBook(savePage({}, today, legacy));
    } catch {
      return;
    }
  }, [book, ready, setBook, today]);
  const commit = (next: NotePage) => { if (!ready || readOnly) return; setUndo(stack => [...stack.slice(-39), page]); setBook(current => savePage(current, today, next)); };
  useEffect(() => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0,0,W,H);
    if (!page.drawing) return;
    let active = true;
    const img = new Image(); img.onload = () => { if (active) { ctx.clearRect(0,0,W,H); ctx.drawImage(img,0,0); } }; img.src = page.drawing;
    return () => { active = false; };
  }, [page.drawing, date]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { const target = e.target; if (readOnly || !(target instanceof HTMLElement) || ['INPUT','TEXTAREA','SELECT','BUTTON'].includes(target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return; e.preventDefault(); setMode('write'); setDropOpen(false); commit({ ...page, text: page.text + e.key }); textRef.current?.focus(); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });
  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => { const bounds = e.currentTarget.getBoundingClientRect(); return { x: (e.clientX-bounds.left)/bounds.width*W, y: (e.clientY-bounds.top)/bounds.height*H }; };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingNow.current = true;
    const point = pos(e);
    ctx.save();
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    ctx.lineWidth = erase ? eraserSize : pencilSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ink.startsWith('--') ? getComputedStyle(e.currentTarget).getPropertyValue(ink).trim() : ink;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(point.x + 0.01, point.y + 0.01);
    ctx.stroke();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingNow.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const point = pos(e);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  };
  const up = () => {
    if (!drawingNow.current) return;
    drawingNow.current = false;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pixels = ctx.getImageData(0, 0, W, H).data;
    const visible = pixels.some((value, index) => index % 4 === 3 && value > 0);
    const drawing = visible ? canvas.toDataURL() : '';
    ctx.restore();
    commit({ ...page, drawing });
  };
  const addFiles = async (files: FileList | null) => { if (!files || readOnly) return; const photos = [...page.photos]; for (const file of Array.from(files).filter(f => f.type.startsWith('image/'))) { const src = await fileToDataUrl(file,600); photos.push({ id: uid(), src, x: 120, y: 120, r: -4 }); } commit({ ...page, photos }); setDropOpen(false); };
  const undoLast = () => { const previous = undo.at(-1); if (!previous || readOnly) return; setBook(current => savePage(current,today,previous)); setUndo(stack => stack.slice(0,-1)); };
  return <PageIn className="bg-notes">
    <div className="mx-auto mb-5 flex max-w-[820px] flex-wrap items-center justify-between gap-3"><p className="font-hand text-2xl">{date && new Date(date+'T00:00:00').toLocaleDateString('hu-HU',{year:'numeric',month:'long',day:'numeric'})}</p><div className="flex gap-2">{readOnly && <Button variant="outline" onClick={() => { setSelected(null); setUndo([]); }}>Mai lap</Button>}<Button variant="outline" onClick={() => setHistory(true)}><History /> History</Button></div></div>
    {!readOnly && <aside className={`fixed left-1 top-36 z-40 flex items-start transition-transform ${panel ? '' : '-translate-x-[150px]'}`}><WoodBox><div className="flex w-36 flex-col gap-1 p-2">{[{ m:'write' as const, icon:Type, label:'Írás' },{ m:'draw' as const, icon:Pencil, label:'Rajzolás' },{m:'image' as const,icon:ImagePlus,label:'Kép'}].map(tool => <Button key={tool.m} variant={mode === tool.m ? 'default':'ghost'} onClick={() => { setMode(tool.m); setDropOpen(tool.m==='image'); if (tool.m==='write') textRef.current?.focus(); }}><tool.icon />{tool.label}</Button>)}
      {mode==='draw' && <><Button variant={erase ? 'secondary':'ghost'} onClick={() => setErase(v => !v)}><Eraser /> Radír</Button><div className="grid grid-cols-4 gap-1 py-2">{inks.map(color => <Button key={color.token} variant="ghost" size="icon" title={color.name} aria-label={color.name} aria-pressed={ink===color.token} onClick={() => { setInk(color.token); setErase(false); }} className={`h-7 w-7 ${ink===color.token ? 'ring-2 ring-primary':''}`}><span className="h-4 w-4 rounded-full" style={{ background: `var(${color.token})` }} /></Button>)}</div><label className="flex items-center justify-between text-xs">Egyedi szín<input aria-label="Egyedi ceruzaszín" type="color" value={customInk} onChange={e => { setCustomInk(e.target.value); setInk(e.target.value); setErase(false); }} className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0" /></label><label className="text-xs">Ceruza: {pencilSize}<input aria-label="Ceruza mérete" type="range" min={1} max={30} value={pencilSize} onChange={e => setPencilSize(Number(e.target.value))} className="w-full accent-primary" /></label><label className="text-xs">Radír: {eraserSize}<input aria-label="Radír mérete" type="range" min={5} max={100} value={eraserSize} onChange={e => setEraserSize(Number(e.target.value))} className="w-full accent-primary" /></label><Button variant="ghost" title="Rajz törlése" aria-label="Rajz törlése" onClick={() => commit({ ...page,drawing:'' })}><Trash2 /></Button></>}
      <Button variant="ghost" title="Visszavonás" aria-label="Visszavonás" disabled={!undo.length} onClick={undoLast}><Undo2 /></Button>
    </div></WoodBox><Button variant="outline" size="icon" aria-label={panel?'Eszközök elrejtése':'Eszközök mutatása'} onClick={() => setPanel(v=>!v)}><ChevronRight className={panel?'rotate-180':''} /></Button></aside>}
    <div ref={paperRef} className="notes-paper relative mx-auto overflow-hidden bg-paper shadow-soft">
      <textarea ref={textRef} aria-label="Napi jegyzet" readOnly={readOnly} value={ready?page.text:''} onChange={e=>commit({...page,text:e.target.value})} onFocus={()=>setMode('write')} placeholder="Start typing…" className={`absolute inset-0 h-full w-full resize-none bg-transparent p-8 font-hand text-3xl leading-relaxed text-foreground outline-hidden sm:p-14 ${mode==='write'?'':'pointer-events-none'}`} />
      <canvas ref={canvasRef} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={`absolute inset-0 h-full w-full touch-none ${mode==='draw' && !readOnly?'cursor-crosshair':'pointer-events-none'}`} />
      {page.photos.map(photo=>readOnly?<div key={photo.id} className="pointer-events-none absolute box-border bg-paper p-2 pb-8 shadow-soft" style={{left:photo.x,top:photo.y,width:photo.width??192,rotate:`${photo.r}deg`}}><img src={photo.src} alt="Jegyzetfotó" className="block h-auto w-full object-contain" /></div>:<Polaroid key={photo.id} photo={photo} constraints={paperRef} onChange={next=>commit({...page,photos:page.photos.map(p=>p.id===next.id?next:p)})} onRemove={()=>commit({...page,photos:page.photos.filter(p=>p.id!==photo.id)})} />)}
    </div>
    {history && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4"><WoodBox className="w-full max-w-md"><div className="p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">History</h2><Button variant="ghost" size="icon" aria-label="Bezárás" onClick={()=>setHistory(false)}><X /></Button></div><ul className="max-h-96 space-y-2 overflow-y-auto">{historyDays(book,today).map(day=><li key={day}><Button variant="outline" className="w-full justify-start" onClick={()=>{setSelected(day);setHistory(false);setMode('write');setUndo([]);}}>{new Date(day+'T00:00:00').toLocaleDateString('hu-HU')}</Button></li>)}</ul>{!historyDays(book,today).length && <p className="text-sm text-muted-foreground">Még nincsenek korábbi jegyzetek.</p>}</div></WoodBox></div>}
    {dropOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4" onClick={()=>setDropOpen(false)}><WoodBox className="w-full max-w-lg"><div onClick={e=>e.stopPropagation()} className="p-5"><Button variant="ghost" size="icon" aria-label="Bezárás" onClick={()=>setDropOpen(false)} className="float-right"><X /></Button><div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void addFiles(e.dataTransfer.files);}} className="flex h-64 flex-col items-center justify-center gap-4 border border-dashed"><Upload /><p>Húzd ide a képet</p><Button variant="outline" onClick={()=>fileRef.current?.click()}>Kép kiválasztása</Button><input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={e=>void addFiles(e.target.files)} /></div></div></WoodBox></div>}
  </PageIn>;
}
