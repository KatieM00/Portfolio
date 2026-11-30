// GitHub API calls used by the owner-only editor. Nothing here runs for visitors.
import { EDIT_CONFIG as C } from './config';

const API = 'https://api.github.com';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function gh(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    cache: 'no-store',
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!res.ok) {
    let msg = `${res.status}`;
    try { const j = await res.json(); if (j.message) msg += ` ${j.message}`; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

/** Checks the token is valid and allowed to write to this repo. */
export async function verifyToken(token: string): Promise<void> {
  const repo = await gh(token, `/repos/${C.owner}/${C.repo}`);
  if (!repo?.permissions?.push) {
    throw new Error('This token cannot write to the portfolio repository.');
  }
}

/** Loads the latest content straight from the branch (the live site can lag a build behind).
 *  Returns the file's blob sha too, so a later save can tell if someone else changed it meanwhile. */
export async function loadLatestContent(token: string): Promise<{ content: unknown; sha: string }> {
  const ref = await gh(token, `/repos/${C.owner}/${C.repo}/git/ref/heads/${C.branch}`);
  const file = await gh(token, `/repos/${C.owner}/${C.repo}/contents/${C.contentPath}?ref=${ref.object.sha}`);
  const bin = atob(String(file.content).replace(/\n/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return { content: JSON.parse(new TextDecoder().decode(bytes)), sha: file.sha as string };
}

async function currentContentSha(token: string, commitSha: string): Promise<string | undefined> {
  const file = await gh(token, `/repos/${C.owner}/${C.repo}/contents/${C.contentPath}?ref=${commitSha}`);
  return file?.sha;
}

export interface PendingUpload { path: string; base64: string }

/** Commits the content file plus any new uploads in a single commit. */
export async function saveAll(token: string, contentJson: string, uploads: PendingUpload[], message: string, baseContentSha: string | null) {
  const repo = `/repos/${C.owner}/${C.repo}`;
  // GitHub can take a few seconds to show a commit we just made, so re-read before calling it a conflict.
  let headSha = '';
  for (let attempt = 0; ; attempt++) {
    const ref = await gh(token, `${repo}/git/ref/heads/${C.branch}`);
    headSha = ref.object.sha;
    if (!baseContentSha || (await currentContentSha(token, headSha)) === baseContentSha) break;
    if (attempt >= 5) {
      throw new Error('The saved content changed since you started editing (another tab or device). Export JSON to keep your edits, then refresh and try again.');
    }
    await sleep(1500);
  }
  const head = await gh(token, `${repo}/git/commits/${headSha}`);

  const tree: { path: string; mode: string; type: string; sha: string }[] = [];
  const contentBlob = await gh(token, `${repo}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({ content: contentJson, encoding: 'utf-8' }),
  });
  tree.push({ path: C.contentPath, mode: '100644', type: 'blob', sha: contentBlob.sha });

  for (const u of uploads) {
    const blob = await gh(token, `${repo}/git/blobs`, {
      method: 'POST',
      body: JSON.stringify({ content: u.base64, encoding: 'base64' }),
    });
    tree.push({ path: u.path, mode: '100644', type: 'blob', sha: blob.sha });
  }

  const newTree = await gh(token, `${repo}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({ base_tree: head.tree.sha, tree }),
  });
  const commit = await gh(token, `${repo}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({ message, tree: newTree.sha, parents: [headSha] }),
  });
  const updated = await gh(token, `${repo}/git/refs/heads/${C.branch}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha, force: false }),
  });
  if (updated?.object?.sha !== commit.sha) throw new Error('GitHub did not move the branch to the new commit. Nothing was published.');
  return { commitSha: commit.sha as string, contentSha: contentBlob.sha as string };
}
