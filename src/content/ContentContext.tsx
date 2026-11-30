import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import initialContent from './content.json';
import { EDIT_CONFIG } from './config';
// Imported statically: a lazy chunk vanishes when Netlify rebuilds, which broke Save in tabs left open.
import * as gh from './github';

export type Path = (string | number)[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Content = any;

interface Upload { path: string; url: string; objectUrl: string; base64: string }

export interface PublishState { commit: string; savedAt: Date; status: 'publishing' | 'live' | 'slow'; liveAt?: Date }

interface ContentCtx {
  publish: PublishState | null;
  dismissPublish: () => void;
  content: Content;
  editing: boolean;
  signedIn: boolean;
  dirty: boolean;
  busy: string | null;
  notice: string | null;
  get: (path: Path) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  set: (path: Path, value: unknown) => void;
  update: (path: Path, fn: (v: any) => unknown) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  resolve: (src: string) => string;
  addUpload: (file: File) => Promise<string>;
  signIn: (token: string) => Promise<void>;
  startEditing: () => Promise<void>;
  exitEditing: () => void;
  save: () => Promise<void>;
  exportJson: () => void;
  logOut: () => void;
  setNotice: (n: string | null) => void;
}

const Ctx = createContext<ContentCtx | null>(null);
const TOKEN_KEY = 'portfolio-edit-token';

function getAt(obj: Content, path: Path) {
  return path.reduce((o, k) => (o == null ? undefined : o[k as keyof typeof o]), obj);
}
function setAt(obj: Content, path: Path, value: unknown): Content {
  if (path.length === 0) return value;
  const [k, ...rest] = path;
  const copy = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  (copy as Record<string | number, unknown>)[k] = setAt(obj?.[k as keyof typeof obj], rest, value);
  return copy;
}

const fileKind = (f: File) =>
  f.type.startsWith('image/') ? 'image' : f.type === 'application/pdf' ? 'pdf' : f.type.startsWith('video/') ? 'video' : 'other';

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<Content>(initialContent);
  const [saved, setSaved] = useState<string>(() => JSON.stringify(initialContent));
  const [editing, setEditing] = useState(false);
  const [token, setToken] = useState<string | null>(() => {
    try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const uploads = useRef<Map<string, Upload>>(new Map());
  const baseSha = useRef<string | null>(null);
  const [publish, setPublish] = useState<PublishState | null>(null);

  // After a save, watch the live site's /version.json until Netlify has published that commit.
  useEffect(() => {
    if (!publish || publish.status === 'live') return;
    let stopped = false;
    const started = publish.savedAt.getTime();
    const check = async () => {
      try {
        const r = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        const v = r.ok ? await r.json() : null;
        if (stopped) return;
        if (v?.commit === publish.commit) {
          setPublish((p) => (p && p.commit === publish.commit ? { ...p, status: 'live', liveAt: new Date() } : p));
          return;
        }
      } catch { /* keep trying */ }
      if (stopped) return;
      if (Date.now() - started > 5 * 60 * 1000 && publish.status !== 'slow') {
        setPublish((p) => (p && p.commit === publish.commit ? { ...p, status: 'slow' } : p));
      }
      timer = window.setTimeout(check, 10000);
    };
    let timer = window.setTimeout(check, 15000);
    return () => { stopped = true; clearTimeout(timer); };
  }, [publish]);

  const dismissPublish = useCallback(() => setPublish(null), []);
  const [, bump] = useState(0);

  const dirty = JSON.stringify(content) !== saved;

  const get = useCallback((path: Path) => getAt(content, path), [content]);
  const set = useCallback((path: Path, value: unknown) => setContent((c: Content) => setAt(c, path, value)), []);
  const update = useCallback(
    (path: Path, fn: (v: unknown) => unknown) => setContent((c: Content) => setAt(c, path, fn(getAt(c, path)))),
    [],
  );

  const resolve = useCallback((src: string) => uploads.current.get(src)?.objectUrl ?? src, []);

  const addUpload = useCallback(async (file: File) => {
    const kind = fileKind(file);
    const limitMB = EDIT_CONFIG.uploadLimitsMB[kind as keyof typeof EDIT_CONFIG.uploadLimitsMB];
    if (/svg|javascript|html|x-msdownload/.test(file.type) || /\.(svg|html?|js|exe)$/i.test(file.name)) {
      throw new Error('That file type is not allowed.');
    }
    if (file.size > limitMB * 1024 * 1024) throw new Error(`That file is over the ${limitMB} MB limit for ${kind} files.`);
    const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/-+/g, '-');
    const name = `${Date.now()}-${safe}`;
    const url = `${EDIT_CONFIG.uploadUrlPrefix}/${name}`;
    const base64: string = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1]);
      r.onerror = () => rej(r.error);
      r.readAsDataURL(file);
    });
    uploads.current.set(url, { path: `${EDIT_CONFIG.uploadDir}/${name}`, url, objectUrl: URL.createObjectURL(file), base64 });
    bump((n) => n + 1);
    return url;
  }, []);

  const signIn = useCallback(async (t: string) => {
    setBusy('Checking token...');
    try {
      await gh.verifyToken(t);
      const latest = await gh.loadLatestContent(t);
      try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ }
      setToken(t);
      baseSha.current = latest.sha;
      setContent(latest.content);
      setSaved(JSON.stringify(latest.content));
      setEditing(true);
    } finally {
      setBusy(null);
    }
  }, []);

  // Always start from what is saved on GitHub, not what this page was built with,
  // so edits saved earlier (and not yet published by Netlify) are never lost or overwritten.
  const startEditing = useCallback(async () => {
    if (!token) return;
    setBusy('Loading latest content...');
    try {
      const latest = await gh.loadLatestContent(token);
      baseSha.current = latest.sha;
      setContent(latest.content);
      setSaved(JSON.stringify(latest.content));
      setEditing(true);
    } catch (e) {
      setNotice(`Could not load the latest content: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }, [token]);

  const save = useCallback(async () => {
    if (!token) return;
    setBusy('Saving...');
    try {
      const json = JSON.stringify(content, null, 2) + '\n';
      const used = [...uploads.current.values()].filter((u) => json.includes(u.url) && u.base64);
      const res = await gh.saveAll(token, json, used.map((u) => ({ path: u.path, base64: u.base64 })), 'Update portfolio content via site editor', baseSha.current);
      baseSha.current = res.contentSha;
      setPublish({ commit: res.commitSha, savedAt: new Date(), status: 'publishing' });
      // Keep showing the local copy of new uploads until Netlify has published them.
      used.forEach((u) => { u.base64 = ''; });
      setSaved(JSON.stringify(content));
      setNotice(null);
    } catch (e) {
      setNotice(`Save failed: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  }, [content, token]);

  const exitEditing = useCallback(() => {
    if (dirty) {
      const ok = window.confirm('You have unsaved changes. Leave edit mode and discard them?');
      if (!ok) return;
      setContent(JSON.parse(saved));
    }
    setEditing(false);
  }, [dirty, saved]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'portfolio-content.json';
    a.click();
  }, [content]);

  const logOut = useCallback(() => {
    if (dirty && !window.confirm('You have unsaved changes. Log out and discard them?')) return;
    try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
    setToken(null);
    setEditing(false);
    setContent(JSON.parse(saved));
  }, [dirty, saved]);

  const value = useMemo<ContentCtx>(
    () => ({ publish, dismissPublish, content, editing, signedIn: !!token, dirty, busy, notice, get, set, update, resolve, addUpload, signIn, startEditing, exitEditing, save, exportJson, logOut, setNotice }),
    [publish, dismissPublish, content, editing, token, dirty, busy, notice, get, set, update, resolve, addUpload, signIn, startEditing, exitEditing, save, exportJson, logOut],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function useContent() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useContent must be used inside ContentProvider');
  return c;
}
