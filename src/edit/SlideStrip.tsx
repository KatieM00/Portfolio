import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronsLeft, X, Image as ImageIcon, Film, Youtube, Video, FileText } from 'lucide-react';

export interface Slide { type: 'image' | 'video' | 'pdf'; src: string; alt?: string }

const iconFor = (s: Slide) => {
  if (s.type === 'image') return { Icon: ImageIcon, kind: 'Image' };
  if (s.type === 'pdf') return { Icon: FileText, kind: 'PDF' };
  if (/youtube\.com|youtu\.be/.test(s.src)) return { Icon: Youtube, kind: 'YouTube' };
  if (/vimeo\.com/.test(s.src)) return { Icon: Video, kind: 'Vimeo' };
  return { Icon: Film, kind: 'Video' };
};

const btn = 'p-1 rounded border border-amber-300 bg-white text-amber-800 hover:bg-amber-100 disabled:opacity-30 disabled:hover:bg-white';

/**
 * Edit-mode list of every slide in a carousel, in order. Drag a tile to move it,
 * or use the buttons. Clicking a tile shows that slide in the carousel above.
 */
const SlideStrip: React.FC<{
  slides: Slide[];
  current: number;
  onSelect: (i: number) => void;
  onMove: (from: number, to: number) => void;
  onRemove: (i: number) => void;
}> = ({ slides, current, onSelect, onMove, onRemove }) => {
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);

  // dropAt is a gap index: 0 = before the first tile, slides.length = after the last.
  const finishDrop = () => {
    if (dragFrom !== null && dropAt !== null) {
      const to = dropAt > dragFrom ? dropAt - 1 : dropAt;
      if (to !== dragFrom) onMove(dragFrom, to);
    }
    setDragFrom(null);
    setDropAt(null);
  };

  if (slides.length === 0) return null;

  return (
    <div>
      <p className="text-xs text-amber-900 font-semibold mb-2">
        Slides in order (slide 1 shows first). Drag to reorder, or use the buttons.
      </p>
      <ol className="flex flex-wrap gap-2" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); finishDrop(); }}>
        {slides.map((s, i) => {
          const { Icon, kind } = iconFor(s);
          const name = s.alt || s.src.split('/').pop() || kind;
          const showLineBefore = dragFrom !== null && dropAt === i && dropAt !== dragFrom && dropAt !== dragFrom + 1;
          const showLineAfter = dragFrom !== null && i === slides.length - 1 && dropAt === slides.length && dragFrom !== slides.length - 1;
          return (
            <li
              key={`${s.src}-${i}`}
              draggable
              onDragStart={(e) => { setDragFrom(i); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); }}
              onDragEnd={() => { setDragFrom(null); setDropAt(null); }}
              onDragOver={(e) => {
                e.preventDefault();
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                setDropAt(e.clientX < r.left + r.width / 2 ? i : i + 1);
              }}
              className={`relative w-36 rounded-lg border-2 bg-white p-2 cursor-grab active:cursor-grabbing select-none ${
                i === current ? 'border-blue-500' : 'border-amber-200'} ${dragFrom === i ? 'opacity-40' : ''}`}
              aria-label={`Slide ${i + 1}: ${kind}, ${name}`}
            >
              {showLineBefore && <span className="absolute -left-[7px] top-0 bottom-0 w-1 rounded bg-blue-600" />}
              {showLineAfter && <span className="absolute -right-[7px] top-0 bottom-0 w-1 rounded bg-blue-600" />}
              <button type="button" onClick={() => onSelect(i)} className="w-full text-left" title="Show this slide">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-900 w-5">{i + 1}</span>
                  <Icon className="w-6 h-6 text-gray-600 flex-shrink-0" />
                  <span className="text-[10px] uppercase tracking-wide text-gray-500">{kind}</span>
                </div>
                <div className="text-xs text-gray-800 truncate mt-1" title={name}>{name}</div>
              </button>
              <div className="flex gap-1 mt-2">
                <button type="button" className={btn} title="Make first" aria-label={`Make slide ${i + 1} first`} disabled={i === 0} onClick={() => onMove(i, 0)}><ChevronsLeft className="w-3.5 h-3.5" /></button>
                <button type="button" className={btn} title="Move earlier" aria-label={`Move slide ${i + 1} earlier`} disabled={i === 0} onClick={() => onMove(i, i - 1)}><ArrowLeft className="w-3.5 h-3.5" /></button>
                <button type="button" className={btn} title="Move later" aria-label={`Move slide ${i + 1} later`} disabled={i === slides.length - 1} onClick={() => onMove(i, i + 1)}><ArrowRight className="w-3.5 h-3.5" /></button>
                <button type="button" className={`${btn} ml-auto text-red-600 border-red-300 hover:bg-red-50`} title="Remove slide" aria-label={`Remove slide ${i + 1}`}
                  onClick={() => { if (window.confirm(`Remove slide ${i + 1} (${name})?`)) onRemove(i); }}><X className="w-3.5 h-3.5" /></button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default SlideStrip;
