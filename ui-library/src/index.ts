/**
 * DREAMSCAPE UI Library - Main Entry Point
 * Beautiful, animated interface components for web applications
 * 
 * @package @dreamscape/ui
 * @version 1.0.0
 */

// Styles (auto-injected on import)
import './styles/variables.css';
import './styles/components.css';

// Types
export type {
  UIConfig,
  TransitionConfig,
  PromptConfig,
  HintConfig,
  NotificationConfig,
  ButtonConfig,
  MenuConfig,
  PanelConfig,
  TabConfig,
  TabsConfig,
  FormFieldConfig,
  FormConfig,
  LoadingConfig,
  Language,
  Theme,
  UIEvents,
  UIEventType,
  UIEventData,
  UIEventListener,
  UICleanup,
  ComponentAPI,
  UIManagerAPI,
  MenuAPI,
  PanelAPI,
  TabsAPI,
  FormAPI,
} from './types/index.js';

// Core
import { UIManager, createUIManager } from './components/UIManager.js';
export { UIManager, createUIManager };

// Components
import { createMenu } from './components/Menu.js';
export { createMenu };
import { createPanel } from './components/Panel.js';
export { createPanel };
import { createTabs } from './components/Tabs.js';
export { createTabs };
import { createForm } from './components/Form.js';
export { createForm };

// Utilities
export * from './utils/animations.js';
export * from './utils/event-emitter.js';
export * from './utils/dom.js';

// ============================================================================
// Convenience: Auto-inject styles on import
// ============================================================================

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;

  // Variables are already imported above via CSS modules
  // But we need to ensure they're in the document
  const variablesStyle = document.createElement('style');
  variablesStyle.textContent = `
    /* DREAMSCAPE UI Variables */
    :root {
      --ui-color-primary: #8ba4b8;
      --ui-color-primary-light: #a8bccf;
      --ui-color-primary-dark: #6b8a9e;
      --ui-color-primary-muted: rgba(139, 164, 184, 0.15);
      --ui-color-primary-glow: rgba(139, 164, 184, 0.4);
      --ui-color-secondary: #c9d4db;
      --ui-color-bg-deep: #1a1d24;
      --ui-color-bg-base: #1e222b;
      --ui-color-bg-elevated: #252a35;
      --ui-color-bg-overlay: #2d3340;
      --ui-color-bg-hover: #353d4d;
      --ui-color-bg-active: #3d475a;
      --ui-color-surface: rgba(26, 29, 36, 0.95);
      --ui-color-surface-glass: rgba(26, 29, 36, 0.8);
      --ui-color-border-subtle: #2d3340;
      --ui-color-border-default: #3d475a;
      --ui-color-border-strong: #4a5a6a;
      --ui-color-border-accent: #8ba4b8;
      --ui-color-border-focus: #a8bccf;
      --ui-color-text-primary: #d8dce3;
      --ui-color-text-secondary: #a8b8c3;
      --ui-color-text-muted: #6b7a8a;
      --ui-color-text-disabled: #4a5a6a;
      --ui-color-text-inverse: #1a1d24;
      --ui-color-text-accent: #8ba4b8;
      --ui-font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --ui-font-mono: 'SF Mono', 'Fira Code', monospace;
      --ui-transition-fast: 150ms;
      --ui-transition-base: 250ms;
      --ui-transition-slow: 350ms;
      --ui-transition-slower: 500ms;
      --ui-easing-dream-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);
      --ui-z-sticky: 200;
      --ui-z-fixed: 300;
      --ui-z-modal-backdrop: 400;
      --ui-z-modal: 500;
      --ui-z-tooltip: 700;
      --ui-z-toast: 800;
      --ui-z-loading: 900;
    }
  `;
  document.head.appendChild(variablesStyle);
}

// Auto-inject on module load
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyles, { once: true });
  } else {
    injectStyles();
  }
}

// ============================================================================
// Default export with everything
// ============================================================================

export default {
  UIManager,
  createUIManager,
  createMenu,
  createPanel,
  createTabs,
  createForm,
  // Types re-exported for convenience
  types: {
    UIConfig: {} as any,
    TransitionConfig: {} as any,
    PromptConfig: {} as any,
    HintConfig: {} as any,
    NotificationConfig: {} as any,
    ButtonConfig: {} as any,
    MenuConfig: {} as any,
    PanelConfig: {} as any,
    TabConfig: {} as any,
    TabsConfig: {} as any,
    FormFieldConfig: {} as any,
    FormConfig: {} as any,
    LoadingConfig: {} as any,
    Language: {} as any,
    Theme: {} as any,
  },
};