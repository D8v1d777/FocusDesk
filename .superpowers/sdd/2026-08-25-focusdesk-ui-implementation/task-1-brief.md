# Task 1: Create CSS Variable Foundation

**Files:**
- Create: `src/styles/variables.css`
- Create: `src/themes/dark.css`
- Create: `src/themes/light.css`
- Create: `src/themes/ambi.css`
- Modify: `src/styles/index.css:1-20`

**Interfaces:**
- Consumes: None
- Produces: CSS variable definitions for all design tokens consumed by all UI components

- [ ] **Step 1: Write the failing test**

```bash
# Test that CSS variables file exists and contains required variables
test -f "src/styles/variables.css" && grep -q "--fd-bg-primary" "src/styles/variables.css" || echo "FAIL: Missing variables or file"
```

Expected: FAIL

- [ ] **Step 2: Run test to verify it fails**

Run: `./test-css-variables.sh`
Expected: FAIL with "Missing variables or file"

- [ ] **Step 3: Write minimal implementation**

Create `src/styles/variables.css`:
```css
:root {
  /* Color System */
  --fd-bg-primary: #000000;
  --fd-bg-secondary: #111111;
  --fd-surface: #1a1a1a;
  --fd-surface-elevated: #212121;
  --fd-surface-hover: #2a2a2a;
  --fd-border: #333333;
  --fd-border-light: #444444;
  --fd-text-primary: #ffffff;
  --fd-text-secondary: #b3b3b3;
  --fd-text-muted: #808080;
  --fd-accent: #007aff;
  --fd-success: #34c759;
  --fd-warning: #ff9500;
  --fd-danger: #ff3b30;
  --fd-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --fd-glow: 0 0 8px rgba(0, 122, 255, 0.3);
  
  /* Glass Effect */
  --fd-glass-bg: rgba(255, 255, 255, 0.05);
  --fd-glass-border: rgba(255, 255, 255, 0.1);
  --fd-glass-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  
  /* Spacing Scale */
  --fd-space-0: 0px;
  --fd-space-1: 4px;
  --fd-space-2: 8px;
  --fd-space-3: 12px;
  --fd-space-4: 16px;
  --fd-space-5: 20px;
  --fd-space-6: 24px;
  --fd-space-7: 32px;
  --fd-space-8: 40px;
  --fd-space-9: 48px;
  
  /* Typography */
  --fd-font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --fd-font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  
  --fd-text-xs: 0.75rem; /* 12px */
  --fd-text-sm: 0.875rem; /* 14px */
  --fd-text-base: 1rem; /* 16px */
  --fd-text-lg: 1.125rem; /* 18px */
  --fd-text-xl: 1.25rem; /* 20px */
  --fd-text-2xl: 1.5rem; /* 24px */
  --fd-text-3xl: 1.875rem; /* 30px */
  --fd-text-4xl: 2.25rem; /* 36px */
  
  --fd-font-weight-light: 300;
  --fd-font-weight-normal: 400;
  --fd-font-weight-medium: 500;
  --fd-font-weight-semibold: 600;
  --fd-font-weight-bold: 700;
  
  /* Radius Scale */
  --fd-radius-none: 0px;
  --fd-radius-sm: 4px;
  --fd-radius-md: 8px;
  --fd-radius-lg: 12px;
  --fd-radius-xl: 16px;
  --fd-radius-2xl: 20px;
  --fd-radius-full: 9999px;
  
  /* Border Width */
  --fd-border-width: 1px;
  
  /* Opacity */
  --fd-opacity-0: 0;
  --fd-opacity-25: 0.25;
  --fd-opacity-50: 0.5;
  --fd-opacity-75: 0.75;
  --fd-opacity-100: 1;
  
  /* Transitions */
  --fd-transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --fd-transition-normal: 200ms cubic-bezier(0.4, 0, 0.2, 1);
  --fd-transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

Create `src/themes/dark.css`:
```css
:root {
  /* Override for dark theme - base values already set */
  --fd-bg-primary: #000000;
  --fd-bg-secondary: #111111;
  --fd-surface: #1a1a1a;
  --fd-surface-elevated: #212121;
  --fd-surface-hover: #2a2a2a;
  --fd-border: #333333;
  --fd-text-primary: #ffffff;
  --fd-text-secondary: #b3b3b3;
  --fd-text-muted: #808080;
}
```

Create `src/themes/light.css`:
```css
:root {
  /* Light theme overrides */
  --fd-bg-primary: #ffffff;
  --fd-bg-secondary: #f8f9fa;
  --fd-surface: #ffffff;
  --fd-surface-elevated: #f8f9fa;
  --fd-surface-hover: #f1f3f5;
  --fd-border: #e1e4e8;
  --fd-text-primary: #1a1a1a;
  --fd-text-secondary: #5f6368;
  --fd-text-muted: #80868b;
  --fd-accent: #1a73e8;
  --fd-success: #34c759;
  --fd-warning: #f9ab00;
  --fd-danger: #ea4335;
  
  /* Glass effect for light theme */
  --fd-glass-bg: rgba(255, 255, 255, 0.8);
  --fd-glass-border: rgba(0, 0, 0, 0.1);
}
```

Create `src/themes/ambi.css`:
```css
:root {
  /* AMBI theme overrides */
  --fd-bg-primary: #8b5cf6; /* Violet */
  --fd-bg-secondary: #7c3aed;
  --fd-surface: rgba(139, 92, 246, 0.1);
  --fd-surface-elevated: rgba(139, 92, 246, 0.15);
  --fd-surface-hover: rgba(139, 92, 246, 0.2);
  --fd-border: rgba(139, 92, 246, 0.3);
  --fd-text-primary: #ffffff;
  --fd-text-secondary: #e0e7ff;
  --fd-text-muted: #c7d2fe;
  --fd-accent: #a5b4fc;
  --fd-success: #4ade80;
  --fd-warning: #fbbf24;
  --fd-danger: #f87171;
  
  /* Glass effect for AMBI theme */
  --fd-glass-bg: rgba(255, 255, 255, 0.1);
  --fd-glass-border: rgba(139, 92, 246, 0.2);
}
```

Modify `src/styles/index.css`:
```css
@import './variables.css';
@import './themes/dark.css';

/* Base styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--fd-font-sans);
  background-color: var(--fd-bg-primary);
  color: var(--fd-text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#root {
  min-height: 100vh;
  background-color: var(--fd-bg-primary);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `./test-css-variables.sh`
Expected: PASS (test script should now pass)

- [ ] **Step 5: Commit**

```bash
git add src/styles/variables.css src/themes/dark.css src/themes/light.css src/themes/ambi.css src/styles/index.css
git commit -m "feat: implement CSS variable design system foundation"
```