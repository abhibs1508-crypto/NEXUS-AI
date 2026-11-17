# NEXUS AI — Frontend Performance Budget & Optimization Specification

**Document Version:** `1.0.0`  
**Classification:** Performance Engineering & Core Web Vitals Targets  
**Target Environments:** Desktop (Broadband), Laptop, Corporate Wi-Fi, 4G Mobile  
**Status:** Certified Engineering Benchmark  

---

## 1. Core Web Vitals Targets

All production frontend builds must strictly adhere to the following performance thresholds:

| Metric | Threshold Target | Classification | Measurement Context |
| :--- | :--- | :--- | :--- |
| **Initial Page Load** | **$< 3.0\text{s}$** | Maximum Allowed | Cold cache over 4G simulated connection |
| **Largest Contentful Paint (LCP)** | **$< 2.5\text{s}$** | Good (Google Standard) | Time until main dashboard card/table renders |
| **Interaction to Next Paint (INP)**| **$< 200\text{ms}$** | Good (Google Standard) | Responsiveness to clicks, key presses, taps |
| **Cumulative Layout Shift (CLS)** | **$< 0.1$** | Good (Google Standard) | Visual stability, zero unexpected layout jumps |
| **First Contentful Paint (FCP)** | **$< 1.5\text{s}$** | Good | First visible UI element or navigation shell |
| **Time to Interactive (TTI)** | **$< 2.8\text{s}$** | Maximum Allowed | Main thread idle and responsive to events |

---

## 2. JavaScript & Asset Bundle Budgets

To maintain instant route transitions and prevent bloated client downloads:

1. **Initial JavaScript Bundle:** $\le 150\text{KB}$ gzipped (First load JS shared by all pages).
2. **Per-Route Incremental Chunk:** $\le 50\text{KB}$ gzipped per page route.
3. **Third-Party Script Budget:** $\le 30\text{KB}$ total.
4. **CSS Bundle:** $\le 25\text{KB}$ gzipped (Tailwind utility purges unused rules).
5. **Fonts:** Maximum 2 web font families (`Inter` and `JetBrains Mono`), subsetted to Latin glyphs with `font-display: swap`.

---

## 3. Optimization Architecture & Techniques

### 3.1 Dynamic Code Splitting
- All secondary dialogs, complex analytics charts (Recharts), and heavyweight editors are dynamically imported with React `lazy()` or Next.js `dynamic()`:
  ```typescript
  const RestructureSimulator = dynamic(() => import('@/components/RestructureSimulator'), {
    loading: () => <Skeleton className="h-96 w-full" />,
    ssr: false,
  });
  ```

### 3.2 Massive Data Set Virtualization
- Any table or list view rendering more than 50 rows must use `@tanstack/react-virtual` to ensure constant 60 FPS scrolling and DOM node reuse.

### 3.3 Image & Asset Optimization
- Avatar images and company logos use Next.js `Image` with automatic WebP/AVIF transcoding, responsive `sizes`, and lazy loading.

### 3.4 Request Deduplication & Caching
- TanStack Query v5 deduplicates identical parallel requests and serves data instantly from cache while revalidating in the background.
