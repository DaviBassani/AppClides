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

---

## 5. Canvas Rendering Flow

**Ghost Rendering:** The "draft" of what is being drawn is rendered separately, avoiding recreating objects in the main list until the action is finalized.

### 5.1. Bundle & Performance Policy

The v0.4.0 production build combines a lazy Chat panel with stable third-party chunks. The sizes below come from `npm run build` and are shown as **minified size (gzip size)**. The initial asset hashes from this build match the currently deployed v0.4.0 assets.

| Asset | Size | Loading behavior |
| :--- | ---: | :--- |
| `index` JS | 77.73 KB (25.75 KB) | Eager; app code and board shell |
| `vendor` JS | 656.36 KB (198.32 KB) | Eager; third-party code |
| `icons` JS | 16.79 KB (3.84 KB) | Eager; Lucide icons |
| `Chat` JS | 7.63 KB (3.08 KB) | Lazy; loaded on first chat open |
| `index` CSS | 37.33 KB (7.50 KB) | Eager |
| `vendor` CSS | 30.06 KB (8.17 KB) | Eager |

The eager JavaScript payload therefore totals **750.88 KB minified / 227.91 KB gzip**, before lazy-loaded Chat code and font assets.

*   **`manualChunks` behavior:** `vite.config.ts` currently assigns every `node_modules` module except Lucide to `vendor`. This includes React, Realtime, and the Markdown/KaTeX pipeline. Consequently, the lazy `Chat` chunk contains the panel's app code, but its third-party dependencies are already part of the eager `vendor` chunk. The former "~408 KB Chat chunk" measurement no longer describes this build.
*   **Current warning:** Vite reports `vendor` above its 500 KB chunk warning threshold. Future optimization should separate chat-only dependencies from eager vendor code rather than assuming that `React.lazy` alone defers them.
*   **Realtime transport:** the app uses `@supabase/realtime-js` directly; the heavier `@supabase/supabase-js` facade (auth/storage/postgrest) is not bundled.
*   **Chat loading:** `React.lazy` + `Suspense` still defer the Chat panel itself, with a same-shape placeholder to avoid layout shift.
*   **Measurement policy:** run `npm run build` after dependency or chunking changes and use `npm run analyze` for the bundle visualizer. Update this table when the released build changes.

---

## 6. Extension Guide

### Adding a new tool (e.g., Polygon)
1.  Add the type in `types.ts` (`ShapeType`).
2.  Add the constant and icon in `constants.ts`.
3.  Update creation logic in `useCanvasInteraction.ts`.
4.  Create rendering logic in `ShapeRenderer.tsx`.
5.  (Optional) Add the corresponding function declaration in `api/chat.ts` and its validated state transformation in `services/geminiActions.ts` so the AI can use the new tool.
