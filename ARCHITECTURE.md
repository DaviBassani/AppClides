# Technical Documentation & Architecture 🏗️

This document is intended for developers who wish to understand, maintain, or expand **Euclides Web**. The project has recently undergone refactoring focused on **Clean Architecture**, **SOLID**, and **Separation of Concerns**.

## 1. Stack Overview

*   **Core:** React 19 (Hooks-heavy architecture).
*   **Language:** TypeScript (Strict typing).
*   **Rendering:** SVG Manipulated via React (Virtual DOM). We do not use HTML5 Canvas (bitmap) to maintain infinite scalability and vector sharpness at any zoom level.
*   **Styling:** Tailwind CSS.
*   **AI:** Google Gemini API (`@google/genai`) via `gemini-3-flash-preview`, accessed through the serverless `api/chat.ts` endpoint.
*   **Realtime:** Supabase Broadcast and Presence with a validated, rate-bounded protocol.
*   **Icons:** Lucide React.

## 2. Architectural Principles

The code has been restructured to avoid "God Components" (giant components that do everything).

### Separation of Concerns (SRP)
*   **Presentation Layer (View):** Dumb components (`Grid.tsx`, `PointRenderer.tsx`) that only receive props and render SVG. They contain no business logic.
*   **Logic Layer (Hooks/Controllers):** Custom hooks (`useCanvasInteraction`, `useChat`) that manage state, mouse events, mathematical calculations, and business rules.
*   **Service Layer (Infra):** External communication (`services/gemini.ts`, `services/collab.ts`) and persistence (`utils/storage.ts`).

---

## 3. Directory Structure

```
/
├── components/          # React Components (UI)
│   ├── canvas/          # Canvas Sub-components (Grid, Shapes)
│   ├── Canvas.tsx       # Visual "Container" of the geometric world
│   ├── Toolbar.tsx      # Floating toolbar
│   ├── Chat.tsx         # Chat interface
│   └── ...
├── hooks/               # Business Logic (The "Brain" of the app)
│   ├── useCanvasInteraction.ts  # The most complex hook (Input, Pan, Zoom, Snap)
│   ├── useWorkspaces.ts         # Global state management, undo/redo, tabs
│   └── useChat.ts               # Logic for messages and AI function calls
├── services/            # External integrations and validated protocols
│   ├── collab.ts        # Supabase transport, presence, and traffic budgets
│   ├── collabProtocol.ts # Pure validation, diff, merge, and apply operations
│   └── gemini.ts        # Browser client for the serverless AI endpoint
├── types.ts             # Type Definitions (Shape, Point, Workspace)
└── utils/               # Pure math functions and helpers
    ├── geometry.ts      # Heavy math (intersections, distances)
    └── storage.ts       # LocalStorage Wrapper
```

---

## 4. Key Concepts

### 4.1. Coordinate System (World vs. Screen)
The app operates in two coordinate spaces:
1.  **Screen Space:** Pixels on the browser screen (mouse/touch events).
2.  **World Space:** Infinite Cartesian coordinates where geometry exists.

The transformation is managed by the `view` state ({ x, y, k }):
```typescript
WorldX = (ScreenX - view.x) / view.k
WorldY = (ScreenY - view.y) / view.k
```
*All SVG rendering logic applies a transformation matrix `transform="translate(x,y) scale(k)"` so React can think solely in World coordinates.*

### 4.2. Interaction Loop (`useCanvasInteraction`)
This hook encapsulates the user input complexity. It implements an implicit finite state machine:
1.  **Idle:** Waiting for input.
2.  **Drafting:** User clicked once (e.g., start of a segment) and is moving the mouse (renders "Ghost Shape").
3.  **Dragging:** User is dragging an existing point (Select mode).
4.  **Panning/Zooming:** User is moving the camera (middle button or two fingers).

**Snapping (Magnet):**
The "magnet" system is hierarchical and prioritized:
1.  Snap to existing points.
2.  Snap to text hit targets for selection and dragging.
3.  Snap to shape intersections (calculated in real-time in `geometry.ts`).
4.  Snap to the nearest projection on supported shapes.
5.  Snap to grid when enabled. While dragging an existing point with grid snap enabled, grid coordinates take priority over the figure's own shape snaps.

**Wheel and pinch policy:** pointer input over a canvas directly controls zoom, while wheel input outside remains available to the reading page. A document-level, non-passive capture listener prevents both page scrolling and browser-level Ctrl + wheel zoom. Chromium trackpad pinches use the ctrl+wheel path and the browser's native `scale = exp(-deltaY / 100)` conversion; Safari gesture events use incremental `gesturechange` ratios. Ordinary wheel deltas keep bounded steps, touchscreen two-finger gestures remain unchanged, and on-screen zoom buttons remain available.

**Linux/X11 limitation:** some X11 browser paths deliver a touchpad pinch only as a short burst of ordinary wheel events, without `ctrlKey` or continuous gesture updates. The application cannot reconstruct finger motion after the operating system stops sending events. In that environment, ordinary wheel input and zoom buttons remain the reliable fallback; native Wayland/browser gesture paths or touchscreens are needed for continuous trackpad pinches. See Chromium's `touchpad_pinch_event_queue.cc` for the native ctrl+wheel conversion.

### 4.3. AI Integration (Function Calling)
The AI doesn't "see" pixels. We serialize the board state (JSON of points, shapes, and texts) and send it with bounded conversation history to the serverless `api/chat.ts` endpoint.

Gemini responds in two ways:
1.  **Text:** Natural language (Euclid persona), rendered as Markdown with LaTeX support.
2.  **Function Calls:** Structured commands to modify the app state.
    *   `create_point`
    *   `create_shape`
    *   `create_text`
    *   `clear_board`

The `useChat` hook validates and applies all returned calls in one `updateBoard` transaction through `services/geminiActions.ts`. This creates a feedback loop where the AI manipulates the UI without exposing the API key in the browser.

### 4.4. State Management and Undo/Redo (`useWorkspaces`)
We use a manual **Immutability** approach for history.
*   Every user action stores an immutable snapshot of the previous state.
*   History is stored in memory (runtime) for performance and limited to 50 snapshots per workspace.
*   Persistence in `LocalStorage` saves only the current state of all workspaces.

### 4.5. Realtime Collaboration
Each shared workspace owns an opaque room ID. `useWorkspaces` emits explicit local operations; remote operations use a separate apply path and therefore cannot echo back to Supabase.

*   **Presence** carries identity only and updates on join or explicit profile changes.
*   **Broadcast** carries rate-bounded cursor positions and batched board operations.
*   **Validation** occurs at the protocol boundary before remote data reaches React state.
*   **Undo/Redo** rebases remote operations through local history so undo preserves collaborators' work.
*   **Room links** are bearer capabilities. The beta assumes anyone with the link may edit the room.

### 4.6. Elements Reading and Guided Lessons

`Root.tsx` separates the standalone Studio from the `/elements` reading experience. Both routes are lazy. The Elements pilot uses data-driven lessons from `services/elements/bookOne.ts` and the main translated text of Thomas L. Heath's public-domain 1908 edition; content provenance is documented in `services/elements/README.md`. Heath's introduction, notes, and commentary are excluded, and modern guided instructions appear only in the separate construction workshop.

*   **Book pages** present the statement, solution, and demonstration before the construction workshop. Static SVG diagrams do not load the interactive editor.
*   **Foundations** include Heath's complete Book I sets of 23 definitions, 5 postulates, and 5 common notions in `services/elements/foundations.ts`, preserving that edition's numbering and excluding editorial commentary.
*   **Linked references** are resolved from historical text and guided instructions by `services/elements/references.ts`. `EuclidText` provides mouse-hover and keyboard-focus previews, proposition links, and deep links that scroll to and highlight the canonical entry.
*   **Guided mode** loads `LessonCanvas` on user intent, validates each geometric action, and reuses earlier propositions as learned constructions.
*   **Explore mode** allows free manipulation and opens the same lazy Gemini Chat used by the Studio.
*   **Lesson persistence** uses a dedicated, validated localStorage store and does not mix lesson sessions with personal Studio workspaces. Reading remains available when storage is denied.
*   **Studio transfer** explicitly creates a normal workspace only after persistence succeeds, and refuses transfers at the 50-workspace boundary rather than risking existing boards.
*   **Mobile input** keeps touch construction, automatically centers the current toolbar tool, allows horizontal touch scrolling, and leaves browser zoom available through the viewport declaration.
*   **Error recovery** uses error boundaries around lazy routes, canvas, and chat so rejected imports preserve the reading interface and offer a reload action.
*   **Routing** uses the History API and a Vercel `/elements/:path*` rewrite. URL fragments are decoded defensively; malformed hashes never prevent reading. This pilot is still a Vite SPA; a larger edition can adopt static page generation without changing the lesson model.

---

## 5. Canvas Rendering Flow

**Ghost Rendering:** The "draft" of what is being drawn is rendered separately, avoiding recreating objects in the main list until the action is finalized.

### 5.1. Bundle & Performance Policy

The Elements build uses route-level and feature-level lazy loading. The sizes below come from `npm run check` for the Elements pilot and are shown as **minified size (gzip size)**.

| Asset | Size | Loading behavior |
| :--- | ---: | :--- |
| `index` JS | 6.38 KB (2.93 KB) | Eager route bootstrap |
| `react-vendor` JS | 193.84 KB (60.55 KB) | Eager React runtime |
| `index` CSS | 49.71 KB (9.48 KB) | Eager application styles |
| `ElementsApp` JS | 34.65 KB (11.13 KB) | Lazy Elements route and linked references |
| `FoundationsPage` JS | 2.82 KB (1.22 KB) | Lazy definition/postulate/common-notion pages |
| `icons` JS | 20.78 KB (4.58 KB) | Shared icons, loaded on demand |
| `storage` JS | 16.44 KB (5.62 KB) | Shared validated persistence, loaded on demand |
| `LessonCanvas` JS | 10.35 KB (3.52 KB) | Loaded after starting a lesson |
| `Canvas` JS | 24.65 KB (9.25 KB) | Loaded with the interactive lesson |
| `App` JS | 96.41 KB (29.68 KB) | Lazy Studio route, including realtime transport |
| `Chat` JS | 403.18 KB (122.67 KB) | Loaded on first chat open |
| `Chat` CSS | 30.25 KB (8.09 KB) | Loaded with KaTeX and the chat |

The eager JavaScript bootstrap totals **200.22 KB minified / 63.48 KB gzip**. Reading an Elements proposition does not eagerly load the interactive Canvas, Gemini/Markdown/KaTeX pipeline, or the Studio's realtime code.

*   **Route boundaries:** `Root.tsx` lazy-loads Studio and Elements independently. `PropositionPage` lazy-loads the interactive lesson, and Chat remains a nested lazy boundary.
*   **Static first:** the reading view renders a static SVG with the completed figure and replaces it only after explicit user intent, preserving the panel dimensions.
*   **`manualChunks` behavior:** only the React runtime and Lucide icons have named vendor chunks. Feature-specific dependencies use Rollup's automatic chunking so they remain behind their route boundaries.
*   **Realtime transport:** the app uses `@supabase/realtime-js` directly; the heavier `@supabase/supabase-js` facade is not bundled.
*   **Build status:** no chunk exceeds Vite's 500 KB warning threshold in this build.
*   **Measurement policy:** run `npm run build` after dependency or chunking changes and use `npm run analyze` for the bundle visualizer. Update this table when the released build changes.

---

## 6. Extension Guide

### Adding a new tool (e.g., Polygon)
1.  Add the type in `types.ts` (`ShapeType`).
2.  Add the constant and icon in `constants.ts`.
3.  Update creation logic in `useCanvasInteraction.ts`.
4.  Create rendering logic in `ShapeRenderer.tsx`.
5.  (Optional) Add the corresponding function declaration in `api/chat.ts` and its validated state transformation in `services/geminiActions.ts` so the AI can use the new tool.
