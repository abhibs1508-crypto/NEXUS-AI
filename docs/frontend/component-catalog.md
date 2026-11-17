# NEXUS AI — Reusable Component Catalog & Storybook Specification

**Document Version:** `1.0.0`  
**Classification:** Enterprise UI Component Library & Storybook Inventory  
**Theme:** Enterprise Control Center  
**Component Standard:** Radix UI Primitives + Tailwind CSS + Token-Driven  
**Total Catalog Components:** 27 Production Primitives  
**Status:** Certified Component Architecture  

---

## Component Architecture Principles

1. **Zero Hardcoded Styles:** Every component consumes tokens from `src/constants/tokens`.
2. **Accessible by Default (WCAG 2.2 AA):** Built-in keyboard navigation (`Enter`, `Space`, `Escape`, `Arrow` keys), focus visible rings (`#FF6B00`), and semantic ARIA labeling.
3. **Compound & Controlled Patterns:** Support both controlled (`value`, `onChange`) and uncontrolled default behaviors.
4. **Strictly Typed:** Full TypeScript interfaces exported for all props.

---

## 1. Action & Input Components

### 1.1 Button (`src/components/shared/Button.tsx`)
- **Variants:** `primary` (Solid Orange), `secondary` (Charcoal surface), `outline` (Subtle border), `ghost` (Transparent), `danger` (Crimson), `link` (Underlined).
- **Sizes:** `sm` (28px height, 12px text), `md` (36px height, 14px text), `lg` (44px height, 16px text), `icon` (Square).
- **States:** Default, Hover, Active, Disabled, Loading (renders accessible spinner and disables pointer events).
- **Accessibility:** `role="button"`, `aria-busy={isLoading}`, visible focus ring.

### 1.2 Input (`src/components/shared/Input.tsx`)
- **Features:** Text input with optional leading/trailing icons, clear button, and inline validation message.
- **States:** Default, Focus, Hover, Disabled, Error (red border, `aria-invalid="true"`).

### 1.3 Password Input (`src/components/shared/PasswordInput.tsx`)
- **Features:** Input with integrated toggleable visibility button (Eye / EyeOff icon) with `aria-label="Toggle password visibility"`.

### 1.4 Textarea (`src/components/shared/Textarea.tsx`)
- **Features:** Multi-line text field with auto-resize capability and character counter.

### 1.5 Select & Combobox (`src/components/shared/Select.tsx`, `Combobox.tsx`)
- **Features:** Keyboard navigable dropdown menu with search filter, grouped options, checkmark selection indicators.
- **Accessibility:** Radix Select primitive with `aria-expanded`, `aria-haspopup="listbox"`.

### 1.6 Search Bar (`src/components/shared/Search.tsx`)
- **Features:** Debounced input (300ms default), instant clear button, keyboard shortcut indicator (`/` or `Cmd+K`).

### 1.7 Date Picker (`src/components/shared/DatePicker.tsx`)
- **Features:** Popover calendar with month/year dropdowns, preset shortcuts (Today, Yesterday, Last 30 Days), ISO-8601 string output.

### 1.8 File Upload (`src/components/shared/FileUpload.tsx`)
- **Features:** Drag-and-drop zone, file type validation (PDF, DOCX, PNG), size limit guard, progress bar indicator.

---

## 2. Navigation & Layout Components

### 2.1 Dropdown Menu (`src/components/shared/Dropdown.tsx`)
- **Features:** Nested submenus, action shortcuts, destructive items, separators.

### 2.2 Tabs (`src/components/shared/Tabs.tsx`)
- **Features:** Underline or pill style tabs with animated active indicator and keyboard arrow navigation.

### 2.3 Breadcrumb (`src/components/shared/Breadcrumb.tsx`)
- **Features:** Hierarchical path trail with chevron separators and truncation on long trails.

### 2.4 Pagination (`src/components/shared/Pagination.tsx`)
- **Features:** Page number pills, previous/next buttons, page size selector (`10`, `25`, `50`, `100`), total count indicator.

---

## 3. Feedback & Overlays

### 3.1 Dialog / Modal (`src/components/shared/Dialog.tsx`)
- **Features:** Centered modal with backdrop blur, trapped focus, smooth scale-in animation, `Escape` to close.

### 3.2 Confirmation Dialog (`src/components/shared/ConfirmationDialog.tsx`)
- **Features:** Specialized dialog for destructive actions (e.g. Delete, Terminate) requiring explicit affirmation.

### 3.3 Drawer (`src/components/shared/Drawer.tsx`)
- **Features:** Side-sheet sliding from right or left (`400px` default for AI Copilot and detail views).

### 3.4 Tooltip (`src/components/shared/Tooltip.tsx`)
- **Features:** Micro-information popup with customizable delay (default 200ms) and collision detection.

### 3.5 Toast (`src/components/shared/Toast.tsx`)
- **Features:** Floating notification (`success`, `error`, `warning`, `info`) with auto-dismiss (4000ms), manual close, and action buttons.

---

## 4. Data Display & Metrics

### 4.1 Card (`src/components/shared/Card.tsx`)
- **Features:** Multi-tier elevation surface with header, body, footer, and subtle hover transition.

### 4.2 Badge (`src/components/shared/Badge.tsx`)
- **Variants:** `default` (Charcoal), `accent` (Orange), `success` (Emerald), `warning` (Amber), `danger` (Crimson), `info` (Blue).
- **Features:** Solid, subtle/translucent, and outline styles with optional dot indicator.

### 4.3 Metric Card (`src/components/shared/MetricCard.tsx`)
- **Features:** Large stat value, label, trend badge (`+12.4%`), sparkline chart, and information tooltip.

### 4.4 Table & Data Grid (`src/components/shared/Table.tsx`, `DataGrid.tsx`)
- **Features:** Styled headers, sortable columns, hoverable rows, sticky headers, selectable checkboxes, and horizontal scrolling wrappers.

---

## 5. System States

### 5.1 Empty State (`src/components/shared/EmptyState.tsx`)
- **Features:** Contextual icon, title, descriptive message, and primary CTA button.

### 5.2 Loading State & Skeleton (`src/components/shared/LoadingState.tsx`, `Skeleton.tsx`)
- **Features:** Pulsing charcoal shimmer skeleton matching exact layout shapes (table rows, metric cards).

### 5.3 Error State (`src/components/shared/ErrorState.tsx`)
- **Features:** Alert circle icon, human-readable error title, copyable `requestId`, and "Retry Action" button.


---

## 6. Identity & Access Management Components (Sprint 3)

### 6.1 LoginForm (`src/components/auth/LoginForm.tsx`)
- **Features:** Enterprise authentication with corporate email and password validation, show/hide toggle, remember-me support, and server error categorization (locked accounts, 429 rate limit, invalid credentials).
- **Accessibility:** `aria-live` error alerts, `aria-label` for password toggle, WCAG 2.2 AA compliant.

### 6.2 RegisterForm (`src/components/auth/RegisterForm.tsx`)
- **Features:** 3-step organization bootstrap wizard: 1) Organization details & auto-slug generation, 2) Root administrator credentials with real-time strength meter, 3) Review & tenant bootstrap execution.
- **State Management:** SessionStorage draft state persistence.

### 6.3 PasswordStrengthMeter (`src/components/auth/PasswordStrengthMeter.tsx`)
- **Features:** Evaluates 5 enterprise policy criteria (Length >= 8, Uppercase, Lowercase, Number, Special Character), real-time progress bar (Too Weak / Weak / Medium / Strong / Enterprise Grade), and visual checklist.

### 6.4 ForgotPasswordForm (`src/components/auth/ForgotPasswordForm.tsx`)
- **Features:** Corporate email recovery trigger with security notices and dev token simulation.

### 6.5 ResetPasswordForm (`src/components/auth/ResetPasswordForm.tsx`)
- **Features:** URL token resolution, password policy validation, strength confirmation, and session invalidation.

### 6.6 SessionTimeoutModal (`src/components/auth/SessionTimeoutModal.tsx`)
- **Features:** Zero-trust inactivity detection with 60-second visual countdown, "Extend Session" token refresh, and auto-logout redirect.

### 6.7 SecurityBadges (`src/components/auth/SecurityBadges.tsx`)
- **Features:** Compact & detailed enterprise compliance badges (SOC 2 Type II, ISO 27001, AES-256 GCM, Multi-Tenant RLS).

### 6.8 Enterprise Status Pages
- **UnauthorizedPage (`src/components/auth/UnauthorizedPage.tsx`):** HTTP 401 recovery.
- **ForbiddenPage (`src/components/auth/ForbiddenPage.tsx`):** HTTP 403 missing permissions & role elevation requests.
- **NotFoundPage (`src/components/auth/NotFoundPage.tsx`):** HTTP 404 recovery with Command Palette shortcut.
- **ServerErrorPage (`src/components/auth/ServerErrorPage.tsx`):** HTTP 500 incident correlation tracking.
- **MaintenancePage (`src/components/auth/MaintenancePage.tsx`):** Scheduled upgrade window and live status link.
