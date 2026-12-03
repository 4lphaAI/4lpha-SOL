Icon-only control for dense rows, feed items and header toolbars — every instance needs a `label`.

```jsx
<IconButton label="Pause agent" size="sm"><Icon name="pause" size={14} /></IconButton>
<IconButton label="Settings" variant="bordered"><Icon name="settings" /></IconButton>
```

In the My Agents dashboard, Pause and Revoke are always visible as labelled `Button variant="secondary"|"danger"` at `sm`; use IconButton only where the row is already narrow (mobile) or the action is secondary (copy hash, open BscScan).
