# DREAMSCAPE UI Library

> Beautiful, animated interface components extracted from the DREAMSCAPE game — now available as a standalone, framework-agnostic library.

![DREAMSCAPE UI](https://img.shields.io/badge/DREAMSCAPE-UI-8ba4b8?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-8ba4b8?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-8ba4b8?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-8ba4b8?style=for-the-badge)

## ✨ Features

- **🎨 Beautiful Design** — Carefully crafted dark theme with cyan accents, glass morphism, and subtle glow effects
- **🎬 Smooth Animations** — GSAP-like animation API using native Web Animations API (no dependencies)
- **♿ Accessible** — Built-in reduced motion, high contrast, focus management, and ARIA support
- **📦 Zero Dependencies** — Pure TypeScript, no external runtime dependencies
- **🔧 Framework Agnostic** — Works with React, Vue, Svelte, Solid, vanilla JS, or any framework
- **🎯 Tree Shakable** — Import only what you need
- **🌙 Dark/Light Themes** — Full theming support with CSS variables
- **🌐 i18n Ready** — Built-in language switching (EN/RU included)

## 📦 Installation

```bash
npm install @dreamscape/ui
# or
yarn add @dreamscape/ui
# or
pnpm add @dreamscape/ui
```

## 🚀 Quick Start

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DREAMSCAPE UI Demo</title>
  <!-- Import styles -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@dreamscape/ui/dist/styles.css">
</head>
<body>
  <div id="app"></div>
  
  <script type="module">
    import { createUIManager, createMenu } from '@dreamscape/ui';
    
    // Create UI manager
    const ui = createUIManager({
      theme: 'dark',
      language: 'en',
      reducedMotion: false,
    });
    
    // Create a beautiful main menu
    const menu = createMenu(ui, 'main', {
      title: 'DREAMSCAPE',
      subtitle: 'A surreal exploration game',
      buttons: [
        { text: 'New Journey', variant: 'primary', onClick: () => console.log('New game!') },
        { text: 'Infinite Dream', variant: 'secondary', onClick: () => console.log('Infinite mode!') },
        { text: 'Settings', variant: 'ghost', onClick: () => console.log('Open settings') },
        { text: 'About', variant: 'ghost', onClick: () => console.log('About') },
      ],
    });
    
    menu.show();
  </script>
</body>
</html>
```

## 📚 Core Concepts

### UIManager — The Heart of the Library

The `UIManager` is the central coordinator that manages all UI components, global state, and events.

```typescript
import { createUIManager } from '@dreamscape/ui';

const ui = createUIManager({
  container: document.body,     // Root container (default: body)
  theme: 'dark',                // 'dark' | 'light'
  language: 'en',               // 'en' | 'ru' | custom
  reducedMotion: false,         // Respect prefers-reduced-motion
  highContrast: false,          // High contrast mode
  debug: false,                 // Enable debug logging
  customProperties: {           // Custom CSS variables
    '--ui-color-primary': '#your-brand-color',
  },
});
```

### Global State Management

```typescript
// Theme switching
ui.setTheme('light');
ui.getTheme(); // 'dark' | 'light'

// Language switching
ui.setLanguage('ru');
ui.getLanguage(); // 'en' | 'ru'

// Accessibility
ui.setReducedMotion(true);
ui.setHighContrast(true);

// Listen to changes
ui.on('themechange', ({ theme }) => console.log('Theme:', theme));
ui.on('languagechange', ({ language }) => console.log('Lang:', language));
```

## 🧩 Components

### 1. Menus — Full-screen Animated Menus

Perfect for main menus, pause menus, and overlays.

```typescript
import { createMenu } from '@dreamscape/ui';

const menu = createMenu(ui, 'main-menu', {
  title: 'DREAMSCAPE',
  subtitle: 'Enter the dream world',
  buttons: [
    { 
      text: 'Continue', 
      variant: 'primary', 
      size: 'lg',
      onClick: () => game.continue() 
    },
    { 
      text: 'New Journey', 
      variant: 'secondary',
      onClick: () => game.newGame('journey') 
    },
    { 
      text: 'Infinite Dream', 
      variant: 'secondary',
      onClick: () => game.newGame('infinite') 
    },
    { 
      text: 'Settings', 
      variant: 'ghost',
      onClick: () => settingsPanel.show() 
    },
  ],
  closable: true,
  onClose: () => console.log('Menu closed'),
});

menu.show();
menu.hide();
menu.toggle();
```

**Button Variants:** `primary` | `secondary` | `ghost` | `danger`  
**Button Sizes:** `sm` | `md` | `lg`

### 2. Panels — Modals, Sidebars, Drawers

Flexible positioned panels with backdrop blur.

```typescript
import { createPanel } from '@dreamscape/ui';

const panel = createPanel(ui, 'settings', {
  title: 'Settings',
  content: settingsForm.getElement(), // or HTML string
  position: 'center', // 'center' | 'left' | 'right' | 'top' | 'bottom'
  width: '500px',
  height: 'auto',
  closable: true,
  backdrop: true,
  backdropBlur: true,
  onClose: () => console.log('Panel closed'),
});

panel.show();
panel.update({ title: 'New Title' });
panel.setContent('<p>New content</p>');
```

### 3. Tabs — Animated Tab Interface

Three visual variants with smooth transitions.

```typescript
import { createTabs } from '@dreamscape/ui';

const tabs = createTabs(ui, 'journal', {
  tabs: [
    { 
      id: 'symbols', 
      label: 'Symbols', 
      icon: '◇',
      content: symbolsPanel 
    },
    { 
      id: 'phrases', 
      label: 'Phrases', 
      content: phrasesPanel 
    },
    { 
      id: 'patterns', 
      label: 'Patterns', 
      content: patternsPanel 
    },
  ],
  defaultTab: 'symbols',
  variant: 'line', // 'line' | 'pills' | 'underline'
  onChange: (tabId) => console.log('Active tab:', tabId),
});

// Mount to DOM
document.getElementById('tabs-container')?.appendChild(tabs.getElement());

tabs.activateTab('phrases');
tabs.addTab({ id: 'hints', label: 'Hints', content: hintsPanel });
```

### 4. Forms — Validated Forms with Beautiful Inputs

```typescript
import { createForm } from '@dreamscape/ui';

const form = createForm(ui, 'settings-form', {
  fields: [
    {
      key: 'masterVolume',
      label: 'Master Volume',
      type: 'range',
      min: 0,
      max: 1,
      step: 0.05,
      defaultValue: 0.8,
    },
    {
      key: 'quality',
      label: 'Graphics Quality',
      type: 'select',
      defaultValue: 'auto',
      options: [
        { value: 'auto', label: 'Auto' },
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
      ],
    },
    {
      key: 'reducedMotion',
      label: 'Reduced Motion',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      key: 'playerName',
      label: 'Player Name',
      type: 'text',
      placeholder: 'Enter your name',
      required: true,
      validate: (value) => value.length < 3 ? 'Name too short' : null,
    },
  ],
  layout: 'vertical',
  onSubmit: (data) => {
    console.log('Settings saved:', data);
    saveSettings(data);
  },
  onReset: () => console.log('Form reset'),
});

document.getElementById('form-container')?.appendChild(form.getElement());

// Programmatic access
form.setData({ masterVolume: 0.5, playerName: 'Dreamer' });
const data = form.getData();
form.validate();
form.reset();
```

### 5. Transitions — Cinematic Scene Transitions

```typescript
// Built-in transition types
await ui.showTransition({ type: 'door' });
await ui.showTransition({ type: 'stairs' });
await ui.showTransition({ type: 'bridge' });
await ui.showTransition({ type: 'tunnel' });
await ui.showTransition({ type: 'fog' });
await ui.showTransition({ type: 'window' });
await ui.showTransition({ type: 'lift' });
await ui.showTransition({ type: 'rift' });

// Custom transition
await ui.showTransition({
  type: 'custom',
  text: 'Entering the Void',
  duration: 1500,
  textDelay: 400,
  holdTime: 3000,
  backgroundColor: '#0a0a1a',
  textColor: '#ff6b6b',
});
```

### 6. Prompts & Hints — Contextual UI

```typescript
// Interaction prompts (bottom center)
ui.showPrompt({
  message: 'Press E to interact',
  position: 'bottom', // 'bottom' | 'center' | 'top' | 'custom'
  autoHide: 5000,
});

ui.hidePrompt();

// Hints (with tier system)
ui.showHint({
  content: 'Symbols glow when you\'re near a puzzle',
  tier: 2,
  position: 'bottom',
  autoHide: 10000,
});

ui.hideHint();
```

### 7. Notifications — Toast Messages

```typescript
// Success
ui.showNotification({
  message: 'Game saved successfully!',
  type: 'success',
  duration: 4000,
  position: 'top-right',
});

// Error with action
const id = ui.showNotification({
  message: 'Connection lost. Retrying...',
  type: 'error',
  duration: 0, // Persistent
  position: 'top-center',
  action: {
    label: 'Retry Now',
    onClick: () => reconnect(),
  },
});

// Hide programmatically
ui.hideNotification(id);
```

**Types:** `success` | `warning` | `error` | `info`  
**Positions:** `top-right` | `top-left` | `bottom-right` | `bottom-left` | `top-center` | `bottom-center`

### 8. Loading Screen

```typescript
ui.showLoading({
  title: 'DREAMSCAPE',
  text: 'Loading dream world...',
  progress: 0,
  showProgress: true,
  indeterminate: false,
});

// Update progress
ui.updateLoading(45, 'Generating terrain...');
ui.updateLoading(80, 'Loading shaders...');
ui.updateLoading(100, 'Ready!');

// Hide
setTimeout(() => ui.hideLoading(), 500);
```

## 🎨 Theming & Customization

### CSS Variables

All visual properties are controlled via CSS variables. Override them globally or per-component:

```css
:root {
  /* Brand colors */
  --ui-color-primary: #your-brand-color;
  --ui-color-primary-light: #lighter-variant;
  --ui-color-primary-dark: #darker-variant;
  
  /* Typography */
  --ui-font-sans: 'Your Font', system-ui, sans-serif;
  --ui-font-display: 'Your Display Font', serif;
  
  /* Spacing */
  --ui-space-4: 1rem;
  --ui-space-6: 1.5rem;
  
  /* Border radius */
  --ui-radius-base: 0.5rem;
  --ui-radius-lg: 1rem;
  
  /* Animations */
  --ui-transition-base: 300ms;
  --ui-easing-dream-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
```

### Custom Theme Example

```typescript
const ui = createUIManager({
  theme: 'dark',
  customProperties: {
    '--ui-color-primary': '#e86c8c',           // Pink accent
    '--ui-color-primary-light': '#f09ab8',
    '--ui-color-primary-dark': '#d04a6c',
    '--ui-color-primary-muted': 'rgba(232, 108, 140, 0.15)',
    '--ui-color-primary-glow': 'rgba(232, 108, 140, 0.4)',
    '--ui-font-sans': '"Space Grotesk", system-ui, sans-serif',
    '--ui-font-display': '"Orbitron", sans-serif',
    --ui-radius-base: '0.75rem',
    --ui-transition-base: '400ms',
  },
});
```

### Light Theme Override

```css
[data-ui-theme="light"] {
  --ui-color-primary: #5a7a8e;
  --ui-color-bg-deep: #f0f2f5;
  --ui-color-bg-base: #ffffff;
  --ui-color-text-primary: #2d3340;
  --ui-color-text-secondary: #4a5a6a;
  /* ... more overrides */
}
```

## ♿ Accessibility

The library is built with accessibility in mind:

- **Reduced Motion** — Respects `prefers-reduced-motion` and `ui.setReducedMotion(true)`
- **High Contrast** — `ui.setHighContrast(true)` for WCAG AAA compliance
- **Focus Management** — Visible focus rings, focus trapping in modals
- **ARIA Support** — Proper roles, labels, and live regions
- **Keyboard Navigation** — Tab order, Escape to close, Arrow keys for tabs
- **Screen Readers** — Semantic HTML, hidden labels where needed

```typescript
// Enable accessibility features
ui.setReducedMotion(true);  // Disables all animations
ui.setHighContrast(true);   // High contrast color scheme

// Listen for system preference changes
const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
mediaQuery.addEventListener('change', (e) => {
  ui.setReducedMotion(e.matches);
});
```

## 🔌 Framework Integration

### React

```tsx
// hooks/useDreamscapeUI.ts
import { useEffect, useRef } from 'react';
import { createUIManager, UIManager } from '@dreamscape/ui';

export function useDreamscapeUI(config?: Parameters<typeof createUIManager>[0]) {
  const uiRef = useRef<UIManager | null>(null);
  
  useEffect(() => {
    uiRef.current = createUIManager(config);
    return () => uiRef.current?.destroy();
  }, []);
  
  return uiRef.current;
}

// Component
import { useDreamscapeUI } from './hooks/useDreamscapeUI';
import { createMenu } from '@dreamscape/ui';

export function MainMenu() {
  const ui = useDreamscapeUI({ theme: 'dark' });
  const menuRef = useRef<ReturnType<typeof createMenu>>();
  
  useEffect(() => {
    if (!ui) return;
    menuRef.current = createMenu(ui, 'main', {
      title: 'DREAMSCAPE',
      buttons: [
        { text: 'Play', variant: 'primary', onClick: startGame },
      ],
    });
    menuRef.current.show();
    return () => menuRef.current?.destroy();
  }, [ui]);
  
  return null; // Menu renders to portal
}
```

### Vue 3

```vue
<!-- composables/useDreamscapeUI.ts -->
import { onMounted, onUnmounted, ref } from 'vue';
import { createUIManager, UIManager } from '@dreamscape/ui';

export function useDreamscapeUI(config?: Parameters<typeof createUIManager>[0]) {
  const ui = ref<UIManager | null>(null);
  
  onMounted(() => {
    ui.value = createUIManager(config);
  });
  
  onUnmounted(() => {
    ui.value?.destroy();
  });
  
  return ui;
}

<!-- MainMenu.vue -->
<script setup lang="ts">
import { useDreamscapeUI } from '@/composables/useDreamscapeUI';
import { createMenu } from '@dreamscape/ui';
import { onMounted, onUnmounted, ref } from 'vue';

const ui = useDreamscapeUI({ theme: 'dark' });
const menu = ref<ReturnType<typeof createMenu>>();

onMounted(() => {
  if (!ui.value) return;
  menu.value = createMenu(ui.value, 'main', {
    title: 'DREAMSCAPE',
    buttons: [
      { text: 'Play', variant: 'primary', onClick: startGame },
    ],
  });
  menu.value.show();
});

onUnmounted(() => menu.value?.destroy());
</script>

<template>
  <div><!-- Menu renders to portal --></div>
</template>
```

### Vanilla JS (No Build Step)

```html
<script type="module">
  import { createUIManager, createMenu } from 'https://cdn.jsdelivr.net/npm/@dreamscape/ui/dist/index.js';
  
  const ui = createUIManager({ theme: 'dark' });
  const menu = createMenu(ui, 'main', {
    title: 'DREAMSCAPE',
    buttons: [
      { text: 'Start', variant: 'primary', onClick: () => alert('Game starting!') },
    ],
  });
  menu.show();
</script>
```

## 📖 API Reference

### UIManager

| Method | Description |
|--------|-------------|
| `createUIManager(config?)` | Create new UI manager instance |
| `ui.getConfig()` | Get current configuration |
| `ui.setConfig(partial)` | Update configuration |
| `ui.setTheme('dark' \| 'light')` | Set theme |
| `ui.setLanguage('en' \| 'ru')` | Set language |
| `ui.setReducedMotion(boolean)` | Enable reduced motion |
| `ui.setHighContrast(boolean)` | Enable high contrast |
| `ui.showTransition(config)` | Show cinematic transition |
| `ui.showPrompt(config)` | Show interaction prompt |
| `ui.hidePrompt()` | Hide prompt |
| `ui.showHint(config)` | Show hint |
| `ui.hideHint()` | Hide hint |
| `ui.showNotification(config)` | Show toast notification |
| `ui.hideNotification(id)` | Hide notification |
| `ui.createMenu(id, config)` | Create menu |
| `ui.createPanel(id, config)` | Create panel |
| `ui.createTabs(id, config)` | Create tabs |
| `ui.createForm(id, config)` | Create form |
| `ui.showLoading(config)` | Show loading screen |
| `ui.updateLoading(progress, text?)` | Update loading progress |
| `ui.hideLoading()` | Hide loading screen |
| `ui.on(event, listener)` | Subscribe to events |
| `ui.emit(event, data)` | Emit event |
| `ui.destroy()` | Destroy everything |

### Events

```typescript
ui.on('themechange', ({ theme }) => {});
ui.on('languagechange', ({ language }) => {});
ui.on('transitionstart', ({ type }) => {});
ui.on('transitionend', ({ type }) => {});
ui.on('promptshow', ({ config }) => {});
ui.on('prompthide', () => {});
ui.on('hintshow', ({ config }) => {});
ui.on('hinthide', () => {});
ui.on('notificationshow', ({ config }) => {});
ui.on('notificationhide', ({ id }) => {});
ui.on('menuopen', ({ id }) => {});
ui.on('menuclose', ({ id }) => {});
ui.on('panelopen', ({ id }) => {});
ui.on('panelclose', ({ id }) => {});
ui.on('tabchange', ({ tabId }) => {});
ui.on('formsubmit', ({ data }) => {});
ui.on('formchange', ({ key, value }) => {});
ui.on('settingschange', ({ settings }) => {});
```

## 🏗️ Building from Source

```bash
# Clone and install
git clone https://github.com/dreamscape/ui-library.git
cd ui-library
npm install

# Development
npm run dev

# Build
npm run build

# Type check
npm run typecheck

# Run tests
npm run test
```

## 📁 Project Structure

```
ui-library/
├── src/
│   ├── index.ts                 # Main entry point
│   ├── types/
│   │   └── index.ts             # TypeScript definitions
│   ├── components/
│   │   ├── UIManager.ts         # Core manager
│   │   ├── Menu.ts              # Menu component
│   │   ├── Panel.ts             # Panel/modal component
│   │   ├── Tabs.ts              # Tabs component
│   │   └── Form.ts              # Form component
│   ├── utils/
│   │   ├── animations.ts        # Animation utilities (GSAP-like)
│   │   ├── event-emitter.ts     # Typed event emitter
│   │   └── dom.ts               # DOM helpers
│   └── styles/
│       ├── variables.css        # CSS custom properties
│       └── components.css       # Component styles
├── examples/                    # Usage examples
├── dist/                        # Built output
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🎮 Original Game Context

This UI library was extracted from **DREAMSCAPE**, a surreal exploration game featuring:

- Dual rendering modes (3D Dream / Symbolic)
- Procedural world generation
- Symbol-based puzzle system
- Atmospheric audio & visual design
- Journal/collection mechanics

The interface was designed to feel like a natural extension of the dream world — ethereal, responsive, and beautiful.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and type checks
5. Submit a pull request

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Made with ❤️ for the DREAMSCAPE universe**

*Enter the dream. Explore the unknown. Find yourself.*

</div>