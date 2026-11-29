// Site editing configuration. Contains no secrets and is safe to be public.
// The owner's GitHub token is never stored in the repository.
export const EDIT_CONFIG = {
  owner: 'KatieM00',
  repo: 'Portfolio',
  branch: 'main',
  // The file the editor saves to (all site content lives here)
  contentPath: 'src/content/content.json',
  // Where uploaded files are committed. Files in public/ are served from the site root.
  uploadDir: 'public/uploads',
  uploadUrlPrefix: '/uploads',
  // Per-file upload limits in MB (GitHub blocks files over 100 MB)
  uploadLimitsMB: { image: 5, pdf: 15, video: 25, other: 15 },
};
