# High-Performance Code Editor

A browser-based code editor focused on advanced keyboard handling, event debugging, undo/redo state management, and performance-safe debouncing.

## What This Project Includes

- Editor + dashboard split layout.
- Required keyboard/input/composition event logging.
- Shortcut support:
	- `Ctrl/Cmd + S` save action (with `preventDefault`).
	- `Tab` / `Shift+Tab` indent and outdent by 2 spaces.
	- `Enter` auto-indents next line.
	- `Ctrl/Cmd + Z` undo.
	- `Ctrl/Cmd + Shift + Z` redo.
	- `Ctrl/Cmd + /` toggle comments.
	- Chord: `Ctrl/Cmd + K`, then `Ctrl/Cmd + C` within 2 seconds.
- Verification functions:
	- `window.getEditorState()`
	- `window.getHighlightCallCount()`
- Dockerized development/runtime setup.

## Required Test IDs

- `data-test-id="editor-container"`
- `data-test-id="editor-input"`
- `data-test-id="event-dashboard"`
- `data-test-id="event-log-list"`
- `data-test-id="event-log-entry"`

## Prerequisites

- Node.js 18+ (recommended: Node.js 20)
- npm 9+
- Docker Desktop (for container run)

## Environment Variables

See `.env.example`:

- `APP_PORT=3000`
- `NODE_ENV=development`

## Local Run (Step-by-Step)

1. Open a terminal in the project root:

```bash
cd high-performance-editor
```

2. Install dependencies:

```bash
npm install
```

3. Start development server:

```bash
npm run dev
```

4. Open browser:

- `http://localhost:5173`

5. Optional production build check:

```bash
npm run build
```

## Docker Run (Step-by-Step)

1. Open a terminal in project root:

```bash
cd high-performance-editor
```

2. Build and run container in background:

```bash
docker compose up --build -d
```

3. Check container status:

```bash
docker compose ps
```

4. Verify app endpoint:

- Open: `http://localhost:3000`

5. Check logs (if needed):

```bash
docker compose logs -f app
```

## Docker Health Verification

The `app` service includes healthcheck against `http://localhost:3000`.

Commands:

```bash
docker compose ps
docker inspect --format='{{json .State.Health}}' <container_id>
```

Expected:

- Container is `Up` and health state becomes `healthy` after startup period.

## Stop / Reset Docker

Stop services:

```bash
docker compose down
```

Stop and remove volumes:

```bash
docker compose down -v
```

## Project Structure

```text
high-performance-editor/
	Dockerfile
	docker-compose.yml
	.env.example
	README.md
	src/
		App.jsx
		index.css
		editor/
			Editor.jsx
			useDebounce.js
		dashboard/
			EventDashboard.jsx
```

## Notes

- Shortcut handling is implemented in editor `keydown` logic.
- Text change tracking uses the native `input` event.
- Debounced expensive-work simulation uses a 200ms delay.
