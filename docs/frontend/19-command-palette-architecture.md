# NEXUS AI — Command Palette Architecture Specification

**Document Version:** `1.0.0`  
**Classification:** Global Search, Quick Actions & Keyboard Orchestration  
**Shortcut Bindings:** `Cmd + K` (macOS) / `Ctrl + K` (Windows/Linux) / `Escape` (Dismiss)  
**Status:** Certified Architecture Specification  

---

## 1. Architectural Overview & Philosophy

The Command Palette serves as the central nervous system for rapid navigation and action execution in NEXUS AI, emulating the ergonomics of Linear, Raycast, and VS Code. It provides instantaneous ($< 50\text{ms}$) local route jumping, enterprise entity lookups, and context-aware action triggers without requiring users to lift their hands from the keyboard.

```
+---------------------------------------------------------------------------------------------------+
|                                     COMMAND PALETTE MODAL                                         |
+---------------------------------------------------------------------------------------------------+
|  [Search Icon] Type a command or search employees, policies, documents...            [Esc]        |
|---------------------------------------------------------------------------------------------------|
|  RECENT ACTIONS                                                                                   |
|  * Clock Out for the Day                       Action                   [Enter]                   |
|  * Apply for Leave                             Action                   [Enter]                   |
|---------------------------------------------------------------------------------------------------|
|  NAVIGATION & MODULES                                                                             |
|  -> Go to Employee Directory                   People > Employees       [Enter]                   |
|  -> Go to Attendance Heatmap                   People > Attendance      [Enter]                   |
|  -> Go to Payroll Preview                      Operations > Payroll     [Enter]                   |
|  -> Go to AI Executive Copilot                 AI Intelligence          [Enter]                   |
|---------------------------------------------------------------------------------------------------|
|  ENTERPRISE SEARCH PROVIDERS (Dynamic)                                                            |
|  👤 Elena Rostova                              People Operations        (EMP-0034)                |
|  📄 Corporate Travel Policy 2026               Document Vault           (DOC-2026-0042)           |
|---------------------------------------------------------------------------------------------------|
|  Navigate: [↑][↓]       Select: [Enter]       Close: [Esc]             Category: [Tab]            |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Component Structure

The Command Palette subsystem consists of 5 modular components under `src/components/shell/command/`:

1. **`CommandPalette` (`CommandPalette.tsx`):**
   - High-elevation backdrop overlay with Framer Motion entry/exit transitions.
   - Global keyboard listener bound to window `keydown` events (`e.metaKey && e.key === 'k'`, `e.ctrlKey && e.key === 'k'`).
   - Focus trap ensuring keyboard focus remains constrained to the omnibox.

2. **`CommandSearch` (`CommandSearch.tsx`):**
   - Search input featuring an integrated command icon, clear trigger, and loading indicator.
   - Directly mutates `useCommandPaletteStore.query`.

3. **`CommandActions` (`CommandActions.tsx`):**
   - Renders grouped, categorized action items filtered by user permissions and tenant feature flags.
   - Manages active keyboard selection index (`selectedIndex`) with arrow key navigation (`ArrowUp`, `ArrowDown`).

4. **`RecentActions` (`RecentActions.tsx`):**
   - Displays the user's last 5 executed commands stored in `localStorage`.
   - Allows one-click clear or direct execution.

5. **`FavoriteActions` (`FavoriteActions.tsx`):**
   - User-pinned quick actions (e.g., "Punch Out", "Open HR Copilot") accessible via instant numeric shortcuts (`1`, `2`, `3`).

---

## 3. Keyboard Interaction Contract (WCAG 2.2 AA)

| Key Binding | Target Scope | Action Executed |
| :--- | :--- | :--- |
| **`Cmd + K` / `Ctrl + K`** | Global Window | Toggles Command Palette modal open/closed |
| **`Escape`** | Modal Open | Closes modal and restores focus to previous active element |
| **`ArrowDown`** | Search Input / List | Moves highlighted selection to next item (wraps to top) |
| **`ArrowUp`** | Search Input / List | Moves highlighted selection to previous item (wraps to bottom) |
| **`Enter`** | Highlighted Item | Executes item action handler, appends to Recent list, and closes modal |
| **`Tab`** | Search Input | Filters results by highlighted category prefix (e.g. `>people`) |

---

## 4. Multi-Tenant Safety & Permission Filtering

Before any action or navigation target is rendered in the palette:
1. **RBAC Guard:** Action's `requiredPermission` is verified against `useAuthStore.user.permissions`. Unauthorized actions are completely excluded from the search index.
2. **Feature Flag Guard:** Target module's `requiredFeatureFlag` is evaluated against `useFeatureFlagStore.flags`. If disabled for the active tenant, all associated routes and actions are masked.
3. **Tenant Boundary:** Any search query executed against backend search providers explicitly injects `X-Organization-Id: activeTenant.id`.
