import React, { useEffect, useState } from 'react';
import { Pencil, LogOut, Save, Download, X, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useContent } from '../content/ContentContext';

/** Pencil button, sign-in dialog, edit bar and notices. Visitors only ever see the small pencil. */
const fmt = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

const EditorChrome: React.FC = () => {
  const { publish, dismissPublish, editing, signedIn, dirty, busy, notice, setNotice, signIn, startEditing, exitEditing, save, exportJson, logOut } = useContent();
  const [showSignIn, setShowSignIn] = useState(false);
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Errors stay on screen until closed; only informational notices fade.
  const isError = !!notice && /failed|could not|changed since|did not/i.test(notice);
  useEffect(() => {
    if (!notice || isError) return;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice, isError, setNotice]);

  useEffect(() => {
    if (!editing || !dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editing, dirty]);

  const onPencil = () => {
    if (editing) exitEditing();
    else if (signedIn) startEditing();
    else { setError(null); setShowSignIn(true); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await signIn(token.trim());
      setToken('');
      setShowSignIn(false);
    } catch (err) {
      setError(`Sign-in failed: ${(err as Error).message}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={onPencil}
        title={editing ? 'Exit edit mode' : signedIn ? 'Edit page' : 'Sign in to edit'}
        aria-label={editing ? 'Exit edit mode' : 'Sign in to edit'}
        className={`fixed top-4 right-4 z-50 rounded-full shadow-lg flex items-center justify-center transition-colors ${
          editing ? 'bg-red-600 text-white px-4 h-10 font-semibold text-sm hover:bg-red-700' : 'w-10 h-10 bg-white/90 text-neutral-500 border border-neutral-200 hover:text-brand-600 hover:border-brand-300'
        }`}
      >
        {editing ? 'EXIT' : <Pencil className="w-4 h-4" />}
      </button>

      {showSignIn && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={() => setShowSignIn(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-semibold text-neutral-900">Sign in to edit</h2>
              <button type="button" onClick={() => setShowSignIn(false)} className="text-neutral-400 hover:text-neutral-700"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-neutral-600">
              Paste your GitHub fine-grained token for the Portfolio repository (Contents: read and write). It is kept only in this browser tab.
            </p>
            <input
              type="password"
              autoComplete="off"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="github_pat_..."
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-500"
              autoFocus
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={!token.trim() || !!busy} className="w-full bg-brand-600 text-white py-2 rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50">
              {busy || 'Sign in'}
            </button>
          </form>
        </div>
      )}

      {editing && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-neutral-900 text-white px-4 py-3 flex flex-wrap items-center gap-3 justify-center shadow-2xl">
          <span className="text-sm text-neutral-300 mr-2">{busy || (dirty ? 'Unsaved changes' : 'All changes saved')}</span>
          <button type="button" onClick={save} disabled={!dirty || !!busy} className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 px-4 py-2 rounded-lg text-sm font-semibold">
            <Save className="w-4 h-4" /> Save changes
          </button>
          <button type="button" onClick={exportJson} className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm">
            <Download className="w-4 h-4" /> Export JSON
          </button>
          <button type="button" onClick={logOut} className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm">
            <LogOut className="w-4 h-4" /> Log out
          </button>
        </div>
      )}

      {notice && (
        <div role={isError ? 'alert' : 'status'} className={`fixed bottom-20 right-4 z-[60] max-w-sm shadow-xl rounded-lg p-4 text-sm flex gap-3 border ${isError ? 'bg-red-50 border-red-300 text-red-800' : 'bg-white border-neutral-200 text-neutral-800'}`}>
          {isError && <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
          <span className="flex-1">{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-neutral-400 hover:text-neutral-700"><X className="w-4 h-4" /></button>
        </div>
      )}
      {publish && (
        <div role="status" className={`fixed ${editing ? 'bottom-20' : 'bottom-4'} left-4 z-[60] max-w-sm shadow-xl rounded-lg p-3 text-sm flex items-start gap-2 border ${
          publish.status === 'live' ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : publish.status === 'slow' ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-white border-neutral-200 text-neutral-800'}`}>
          {publish.status === 'live' ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> : publish.status === 'slow' ? <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" /> : <Loader2 className="w-4 h-4 mt-0.5 flex-shrink-0 animate-spin" />}
          <span className="flex-1">
            {publish.status === 'live' && <>Live on the site since {fmt(publish.liveAt!)}. Visitors now see this save.</>}
            {publish.status === 'publishing' && <>Saved to GitHub at {fmt(publish.savedAt)}. Publishing to the site, usually 1 to 2 minutes...</>}
            {publish.status === 'slow' && <>Saved to GitHub at {fmt(publish.savedAt)}, but the site has not updated after 5 minutes. The Netlify build may have failed. Still checking.</>}
            <span className="block text-xs opacity-70 mt-0.5">Commit {publish.commit.slice(0, 7)}</span>
          </span>
          {publish.status === 'live' && <button type="button" onClick={dismissPublish} className="opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>}
        </div>
      )}
      {editing && <div className="h-20" />}
    </>
  );
};

export default EditorChrome;
