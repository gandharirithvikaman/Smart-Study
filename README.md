# Smart Study & Task Dashboard — Week 2

A browser-based study dashboard built from the **Week 02 Practice Workbook (Student Copy)**. It uses HTML, CSS, and JavaScript.

## Features

- Create, edit, complete, and delete tasks (CRUD)
- Task due dates and Low / Medium / High priority
- All, Pending, and Completed filters
- Priority filter and instant search
- Progress donut, task counts, and pending priority bars
- Study notes with save/clear using browser `localStorage`
- AI Study Assistant modes: Summarize, Quiz, and Study Plan
- Responsive desktop and mobile layout
- Secure-proxy request pattern; no API key is included in frontend code

## Run in VS Code

1. Download and extract this project ZIP.
2. Open the `smart-study-dashboard` folder in VS Code.
3. Open `index.html` in a browser, or install the **Live Server** VS Code extension and choose **Open with Live Server**.
4. Try adding, editing, completing, deleting, filtering, and searching tasks.
5. Save some study notes, refresh the page, and confirm that the notes and tasks remain.

No `npm install` is required for the front-end workbook app.

## AI assistant limitation

The frontend sends a POST request to `/api/ai/chat`, which is a placeholder endpoint for an instructor-provided or separately implemented secure backend proxy. **This project ZIP does not include that proxy**, so the AI section will show a clearly labelled demo fallback when the endpoint is unavailable. The fallback is not a real AI response. Do not put API keys in `app.js`, `index.html`, or any other public frontend file.

## Data storage

Tasks and notes are stored in the current browser using `localStorage` keys:

- `sst_tasks_v2`
- `sst_notes_v2`

This is browser-local storage, not a shared database. Clearing browser site data can remove it.

## Push to GitHub

Create a repository on GitHub, then open the VS Code terminal in this folder and run:

```bash
git init
git add index.html styles.css app.js README.md .gitignore
git commit -m "Build Smart Study and Task Dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/smart-study-dashboard.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If `git remote add origin` says `origin` already exists, run `git remote -v` and do not add it a second time.

### Publish with GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under build/deployment, choose **Deploy from a branch**.
4. Select branch `main` and folder `/(root)`, then Save.
5. Wait for the deployment and open the URL shown on the Pages settings screen.

Tasks and notes work on GitHub Pages. The AI assistant will use its labelled demo fallback unless a publicly hosted secure proxy is configured.

## Workbook commit guidance

The workbook asks for separate commits after Steps 1–13 and separate commits for the three instructor issue challenges. This ZIP contains the combined finished files, so the Git commands above create one initial commit; they do **not** recreate the step-by-step history. If your instructor grades commit history, follow the workbook's step-by-step process in the original repository.

## Files

- `index.html` — page structure
- `styles.css` — layout and styling
- `app.js` — task logic, localStorage, and AI proxy request
- `README.md` — instructions and limitations
- `.gitignore` — excludes common local/private files
