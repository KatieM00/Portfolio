# Editing the portfolio on the live site

All site content (text, jobs, education, projects, courses, volunteering, skills, links, media) lives in
`src/content/content.json`. The React components read from that file. On the live site you can edit it in place,
and Save commits it straight to this GitHub repository. Netlify then rebuilds the site automatically.

## One-time setup: create your edit token

GitHub → profile menu → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**

- **Resource owner:** KatieM00
- **Expiration:** short, for example 30 to 90 days (make a new one when it expires)
- **Repository access:** Only select repositories → **Portfolio**
- **Repository permissions:** **Contents → Read and write**. Nothing else.

Copy the token once and keep it in your password manager.

## Editing

1. Open the live site and click the small **pencil** button in the top-right corner.
2. Paste your token. It is checked with GitHub and kept only in that browser tab.
3. Edit mode starts. The pencil becomes a red **EXIT** button and a bar appears at the bottom.
   - Click any highlighted text and type.
   - **↑ ↓ ✕** buttons move or remove jobs, qualifications, courses, projects, paragraphs, tools and slides.
   - **+ Add ...** buttons add new entries. **+ Add tag** adds skills tags (press Enter).
   - Project carousels: **Add image / Add video / Add PDF** uploads a file, or paste a YouTube or Vimeo link.
     Each slide can be moved, removed and given a description.
   - **Replace photo** and **Replace CV (PDF)** update your profile photo and CV.
   - Link fields (LinkedIn, GitHub, Devpost, project links) appear in edit mode. Leave one empty to hide that button.
4. **Save changes** commits the content file and any new uploads in one commit. The live site updates in about
   1 to 2 minutes once Netlify has rebuilt.
5. **Export JSON** downloads a backup of the content. **Log out** clears the token. Closing the tab also clears it.

Upload limits: images 5 MB, PDFs 15 MB, videos 25 MB. For longer videos, upload to YouTube as Unlisted and add the link.

## How it works and what to know

- Visitors never see edit controls, and the site makes no GitHub requests unless you sign in.
- The token can change any file in this repository, so keep it scoped to Portfolio only, give it a short expiry,
  and revoke it in GitHub settings if it may have leaked.
- Everything in the repository is public, including uploaded files. Removing a file from the page does not delete
  it from `public/uploads/` or from the git history.
- Settings (repo, branch, file paths, upload limits) are in `src/content/config.ts`.

## Reordering carousel slides

In edit mode, each project shows a numbered list of its slides under the carousel. Slide 1 is what visitors see first.
Drag a slide to a new position, or use the buttons on it: Make first, Move earlier, Move later, Remove.
Click a slide to show it in the carousel and edit its description.

## Knowing when a save is live

After Save, a message in the bottom-left corner says the save reached GitHub and is publishing.
It changes to "Live on the site" once Netlify has published that exact save (usually 1 to 2 minutes).
If a save fails, a red message stays on screen until you close it.
