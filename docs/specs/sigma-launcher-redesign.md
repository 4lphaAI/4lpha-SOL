# Sigma Launcher Redesign

**Branch:** `web/copilot`
**Assigned to:** Sonnet B
**Level:** Short plan, build, one review.

---

## Goal

Redesign the floating Sigma launcher (bottom-right button that opens the copilot panel) so it feels like a living object on the screen rather than a UI button. Three changes from the operator:

1. Remove the border and box; show only the avatar. Add a glow that grows as the cursor approaches.
2. Make the avatar larger and icon-only (no button chrome).
3. Make the launcher draggable anywhere on the screen.

The result must still be compact and smooth.

---

## Files to edit

| File | What changes |
|---|---|
| `web/components/copilot/AskSigmaButton.tsx` | Drag state, proximity listener, layout |
| `web/components/copilot/AskSigmaButton.module.css` | Remove border/background, add glow, drag cursor |
| `web/components/copilot/SigmaPet.tsx` | Possibly increase default size |

Do not touch: `CopilotPanel.tsx`, `SigmaPet.module.css`, `copilot.css`.

---

## 1. Remove border and box, add proximity glow

### What to remove from `.launcher`

```css
/* Remove these: */
border: 1px solid var(--brand-line);
background: radial-gradient(...);
border-radius: 20px;
overflow: hidden;
```

The launcher becomes a transparent container whose only visible content is the `SigmaPet` sprite.

### What to keep

Keep `width`, `height`, `cursor: pointer`, the hover `transform: translateY(-3px) scale(1.04)`, the `launcherOpen` scale, and the spring transition.

### Proximity glow (JS + CSS)

The glow must grow as the cursor gets close, not just when it hovers directly on the button. Use a `mousemove` listener on `document` inside `AskSigmaButton`:

```ts
// distance from cursor to center of triggerRef button
// proximity: 1 when cursor is at center, 0 when >180px away
const dist = Math.hypot(cx - bx, cy - by);
const proximity = Math.max(0, 1 - dist / 180);
triggerRef.current.style.setProperty("--prox", String(proximity));
```

Apply it in CSS:

```css
.launcher {
  filter: drop-shadow(0 0 calc(var(--prox, 0) * 22px) color-mix(in srgb, var(--brand) 70%, transparent));
  transition: filter 120ms ease, transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

Remove the `box-shadow` glow rings (the old `0 0 0 6px var(--brand-tint)`) and the `busyGlow` keyframe that used `box-shadow`. Use `filter: drop-shadow` for the busy pulse instead:

```css
.launcherBusy {
  animation: launcherIn 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both, busyGlow 1.6s ease-in-out infinite;
}
@keyframes busyGlow {
  0%, 100% { filter: drop-shadow(0 0 4px var(--brand)); }
  50%       { filter: drop-shadow(0 0 18px var(--brand)); }
}
```

The proximity listener must be added only while `panelVisible` is false (no need while the panel is open) and cleaned up on unmount.

---

## 2. Icon-only, bigger avatar

### Size

Increase `SigmaPet` size from `58` to `72` in `AskSigmaButton.tsx`:

```tsx
<SigmaPet state={pet} size={72} />
```

### Launcher container

The launcher box was `72x72px`. With no visible border or background, the button's size should match the sprite:

```css
.launcher {
  width: 76px;
  height: 76px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 0;
  overflow: visible; /* allow drop-shadow to bleed outside */
}
```

The sprite renders at `72px` tall; the extra 4px gives finger room for the click target.

The `SigmaPet` component renders an `<img>`-like sprite positioned at the bottom of the button (the character stands on the floor). The existing `align-items: flex-end` on `.launcher` already handles this. Keep it.

---

## 3. Draggable launcher

### State

Add `dragPos` state to `AskSigmaButton`. The dock is normally `position: fixed; right: 20px; bottom: 56px`. After a drag, override with explicit `left` / `bottom` via inline style:

```ts
const [dragPos, setDragPos] = useState<{ left: number; bottom: number } | null>(null);
```

Persist to `localStorage` so the position survives reload:

```ts
// on mount, restore
useEffect(() => {
  const saved = localStorage.getItem("sigma-dock-pos");
  if (saved) { try { setDragPos(JSON.parse(saved)); } catch {} }
}, []);

// on change, save
useEffect(() => {
  if (dragPos) localStorage.setItem("sigma-dock-pos", JSON.stringify(dragPos));
}, [dragPos]);
```

### Drag logic

Use `pointer` events on the **button** (`onPointerDown`), then track on `document`. Distinguish a click from a drag by tracking travel distance; if total movement is under 6px, treat it as a click (open/close panel), not a drag.

```ts
const dragStartRef = useRef<{ px: number; py: number; ox: number; ob: number } | null>(null);
const dragMovedRef = useRef(false);

const onPointerDown = (e: React.PointerEvent) => {
  if (e.button !== 0) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  const rect = dockRef.current!.getBoundingClientRect();
  dragStartRef.current = {
    px: e.clientX,
    py: e.clientY,
    ox: rect.left,                          // left edge of dock
    ob: window.innerHeight - rect.bottom,   // bottom distance
  };
  dragMovedRef.current = false;
};

const onPointerMove = (e: React.PointerEvent) => {
  const start = dragStartRef.current;
  if (!start) return;
  const dx = e.clientX - start.px;
  const dy = e.clientY - start.py;
  if (!dragMovedRef.current && Math.hypot(dx, dy) < 6) return;
  dragMovedRef.current = true;
  const left = Math.max(0, Math.min(window.innerWidth - 80, start.ox + dx));
  const bottom = Math.max(0, Math.min(window.innerHeight - 80, start.ob - dy));
  setDragPos({ left, bottom });
};

const onPointerUp = (e: React.PointerEvent) => {
  e.currentTarget.releasePointerCapture(e.pointerId);
  if (!dragMovedRef.current) {
    setOpen((v) => !v); // normal click
  }
  dragStartRef.current = null;
};
```

Remove the `onClick` handler from the button and replace with `onPointerDown` / `onPointerMove` / `onPointerUp`.

Apply `dragPos` to the dock:

```tsx
<div
  ref={dockRef}
  className={styles.dock}
  style={dragPos ? { left: dragPos.left, bottom: dragPos.bottom, right: "auto" } : undefined}
>
```

Add `dockRef = useRef<HTMLDivElement>(null)` for position reading.

### Cursor during drag

```css
.launcher { cursor: grab; }
.launcher:active { cursor: grabbing; }
```

### Touch support

`pointer` events work on touch too. No extra code needed.

---

## CopilotPanel anchor

After a drag, the panel still opens bottom-right of the popup because `CopilotPanel` uses `position: fixed; bottom: 72px; right: 16px`. When the dock is dragged to a different corner, the panel must open next to the dock instead.

Pass `dockRef` or the computed `triggerRef` position to `CopilotPanel` and use it to position the panel dynamically. The simplest approach: add an optional `anchor: { left: number; bottom: number } | null` prop to `CopilotPanel` and apply it via inline style on `.panel`, overriding the CSS default.

In `AskSigmaButton`, compute anchor from `dragPos`:

```ts
const panelAnchor = dragPos
  ? { left: Math.min(dragPos.left, window.innerWidth - 440), bottom: dragPos.bottom + 80 }
  : null;
```

Pass it to `CopilotPanel` as `anchor={panelAnchor}`. In `CopilotPanel.module.css`, the base `.panel` keeps `right: 16px; bottom: 72px` as the default. The `anchor` prop adds an inline style that overrides only when set.

---

## Tooltip adjustment

The existing tooltip (`.tip`) appears to the left of the dock. After a drag to the left side of the screen, the tooltip would overflow. Add a `.tipLeft` modifier that flips `transform-origin` and slides left instead of right when `dragPos.left < window.innerWidth / 2`. This is optional for the hackathon deadline.

---

## Tests to update or add

- `web/test/b5-panel.test.ts` or a new `sigma-launcher.test.ts`: the existing `ask-sigma-btn` tests check that clicking opens the panel. After removing `onClick` and replacing with `onPointerDown`/`Up`, update those tests to dispatch `pointerdown` + `pointerup` with no movement, confirming the panel opens.
- Confirm `dragMovedRef.current = false` on `pointerdown` so a second click after a drag still works.

---

## Acceptance criteria

1. The launcher shows only the Sigma sprite with no visible box, border or background.
2. Moving the cursor to within 180px of the launcher causes a green glow that grows with proximity; direct hover peaks the glow.
3. While the agent is busy, the glow pulses automatically.
4. The user can hold and drag the launcher to any corner of the screen. Releasing without moving triggers open/close.
5. The panel opens adjacent to the dock's dragged position.
6. The dock position persists across page reloads.
7. `npx tsc --noEmit` and `npx vitest run` both pass.
8. No em dash in any new string.
