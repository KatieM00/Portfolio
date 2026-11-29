import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, X, Plus, Upload, Link as LinkIcon } from 'lucide-react';
import { Path, useContent } from '../content/ContentContext';

const editRing = 'outline-dashed outline-1 outline-amber-400 bg-amber-50/60 rounded focus:outline-2 focus:outline-amber-500';

/** Text that renders normally for visitors and becomes an input in edit mode. */
export const Text: React.FC<{
  path: Path;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
}> = ({ path, as = 'span', className = '', multiline, placeholder }) => {
  const { editing, get, set } = useContent();
  const value = (get(path) ?? '') as string;
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = `${ref.current.scrollHeight}px`;
    }
  }, [value, editing]);
  const Tag = as as React.ElementType;
  if (!editing) return <Tag className={className}>{value}</Tag>;
  if (multiline) {
    return (
      <textarea
        ref={ref}
        value={value}
        placeholder={placeholder}
        onChange={(e) => set(path, e.target.value)}
        className={`${className} ${editRing} block w-full resize-none overflow-hidden p-1`}
        rows={2}
      />
    );
  }
  return (
    <input
      value={value}
      placeholder={placeholder}
      onChange={(e) => set(path, e.target.value)}
      className={`${className} ${editRing} px-1 max-w-full`}
      size={Math.max(4, value.length + 1)}
    />
  );
};

const btn = 'inline-flex items-center justify-center w-7 h-7 rounded-md bg-white border border-amber-300 text-amber-700 hover:bg-amber-100 shadow-sm';

/** Move up/down and remove buttons for an item in a list (edit mode only). */
export const ItemControls: React.FC<{ listPath: Path; index: number; label?: string; horizontal?: boolean; className?: string }> = ({
  listPath, index, label = 'item', horizontal, className = '',
}) => {
  const { editing, get, update } = useContent();
  if (!editing) return null;
  const list = (get(listPath) as unknown[]) || [];
  const move = (d: number) =>
    update(listPath, (l: unknown[]) => {
      const a = [...l];
      const j = index + d;
      if (j < 0 || j >= a.length) return a;
      [a[index], a[j]] = [a[j], a[index]];
      return a;
    });
  const remove = () => {
    if (window.confirm(`Remove this ${label}?`)) update(listPath, (l: unknown[]) => l.filter((_, i) => i !== index));
  };
  const Prev = horizontal ? ArrowLeft : ArrowUp;
  const Next = horizontal ? ArrowRight : ArrowDown;
  return (
    <div className={`flex gap-1 ${className}`}>
      <button type="button" className={btn} title="Move earlier" disabled={index === 0} onClick={() => move(-1)}><Prev className="w-4 h-4" /></button>
      <button type="button" className={btn} title="Move later" disabled={index === list.length - 1} onClick={() => move(1)}><Next className="w-4 h-4" /></button>
      <button type="button" className={`${btn} text-red-600 border-red-300 hover:bg-red-50`} title={`Remove ${label}`} onClick={remove}><X className="w-4 h-4" /></button>
    </div>
  );
};

/** Adds a new item (copy of the template) to a list (edit mode only). */
export const AddButton: React.FC<{ listPath: Path; template: unknown; label: string; atStart?: boolean; className?: string }> = ({
  listPath, template, label, atStart, className = '',
}) => {
  const { editing, update } = useContent();
  if (!editing) return null;
  return (
    <button
      type="button"
      onClick={() =>
        update(listPath, (l: unknown[]) => {
          const item = typeof template === 'function' ? (template as () => unknown)() : JSON.parse(JSON.stringify(template));
          return atStart ? [item, ...(l || [])] : [...(l || []), item];
        })
      }
      className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg border-2 border-dashed border-amber-400 text-amber-800 bg-amber-50 hover:bg-amber-100 text-sm font-medium ${className}`}
    >
      <Plus className="w-4 h-4" /> {label}
    </button>
  );
};

/** A list of text tags; in edit mode each tag can be removed and new ones added. */
export const Tags: React.FC<{ path: Path; tagClassName: string; className?: string }> = ({ path, tagClassName, className = 'flex flex-wrap gap-2' }) => {
  const { editing, get, update } = useContent();
  const [draft, setDraft] = useState('');
  const tags = ((get(path) as string[]) || []);
  const add = () => {
    const t = draft.trim();
    if (t) update(path, (l: string[]) => [...(l || []), t]);
    setDraft('');
  };
  return (
    <div className={className}>
      {tags.map((t, i) => (
        <span key={i} className={`${tagClassName} ${editing ? 'inline-flex items-center gap-1' : ''}`}>
          {t}
          {editing && (
            <button type="button" title="Remove tag" onClick={() => update(path, (l: string[]) => l.filter((_, j) => j !== i))} className="text-red-600 hover:text-red-800">
              <X className="w-3 h-3" />
            </button>
          )}
        </span>
      ))}
      {editing && (
        <span className="inline-flex items-center gap-1">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
            placeholder="+ Add tag"
            className={`${editRing} px-2 py-1 text-sm w-28`}
          />
          {draft && <button type="button" className={btn} onClick={add} title="Add tag"><Plus className="w-4 h-4" /></button>}
        </span>
      )}
    </div>
  );
};

/** Edit-mode field for a web address (empty value hides the link for visitors). */
export const UrlField: React.FC<{ path: Path; label: string }> = ({ path, label }) => {
  const { editing, get, set } = useContent();
  if (!editing) return null;
  return (
    <label className="flex items-center gap-2 text-xs text-amber-900 mt-1">
      <LinkIcon className="w-3 h-3 flex-shrink-0" />
      <span className="w-20 flex-shrink-0">{label}</span>
      <input
        value={(get(path) as string) || ''}
        onChange={(e) => set(path, e.target.value.trim())}
        placeholder="https://..."
        className={`${editRing} flex-1 px-2 py-1 text-xs min-w-0`}
      />
    </label>
  );
};

/** Upload button: commits the file on Save and gives back its site address. */
export const UploadButton: React.FC<{ accept: string; label: string; onUploaded: (url: string, file: File) => void; className?: string }> = ({
  accept, label, onUploaded, className = '',
}) => {
  const { editing, addUpload, setNotice } = useContent();
  const input = useRef<HTMLInputElement>(null);
  if (!editing) return null;
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try { onUploaded(await addUpload(f), f); } catch (err) { setNotice((err as Error).message); }
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-white hover:bg-amber-600 text-xs font-semibold shadow ${className}`}
      >
        <Upload className="w-3.5 h-3.5" /> {label}
      </button>
    </>
  );
};

/** Only renders its children in edit mode. */
export const EditOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { editing } = useContent();
  return editing ? <>{children}</> : null;
};
