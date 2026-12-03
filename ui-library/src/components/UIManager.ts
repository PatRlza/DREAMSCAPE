/**
 * DREAMSCAPE UI Library - Core UI Manager
 * Main entry point for the beautiful animated interface
 */

import { EventEmitter } from '../utils/event-emitter.js';
import * as dom from '../utils/dom.js';
import * as anim from '../utils/animations.js';
import type {
  UIConfig,
  UIManagerAPI,
  UIEvents,
  UIEventType,
  UIEventData,
  UIEventListener,
  UICleanup,
  TransitionConfig,
  PromptConfig,
  HintConfig,
  NotificationConfig,
  MenuConfig,
  MenuAPI,
  PanelConfig,
  PanelAPI,
  TabsConfig,
  TabsAPI,
  FormConfig,
  FormAPI,
  LoadingConfig,
  Language,
  Theme,
  ComponentAPI,
} from '../types/index.js';
import { createMenu } from './Menu.js';
import { createPanel } from './Panel.js';
import { createTabs } from './Tabs.js';
import { createForm } from './Form.js';

export class UIManager extends EventEmitter<UIEvents> implements UIManagerAPI {
  private config: Required<UIConfig>;
  private root: HTMLElement;
  private portal: HTMLElement;
  private loadingEl: HTMLElement | null = null;
  private transitionEl: HTMLElement | null = null;
  private promptEl: HTMLElement | null = null;
  private hintEl: HTMLElement | null = null;
  private toastContainer: HTMLElement | null = null;
  private menus: Map<string, MenuAPI> = new Map();
  private panels: Map<string, PanelAPI> = new Map();
  private tabs: Map<string, TabsAPI> = new Map();
  private forms: Map<string, FormAPI> = new Map();
  private destroyed = false;

  constructor(config: UIConfig = {}) {
    super();

    this.config = {
      container: config.container ?? document.body,
      language: config.language ?? 'en',
      theme: config.theme ?? 'dark',
      reducedMotion: config.reducedMotion ?? false,
      highContrast: config.highContrast ?? false,
      customProperties: config.customProperties ?? {},
      zIndexBase: config.zIndexBase ?? 100,
      debug: config.debug ?? false,
    };

    this.applyCustomProperties();
    this.applyTheme();
    this.applyLanguage();
    this.applyReducedMotion();
    this.applyHighContrast();

    this.root = this.createRoot();
    this.portal = this.createPortal();
    this.createTransitionOverlay();
    this.createToastContainer();

    if (this.config.debug) {
      console.log('[UIManager] Initialized', this.config);
    }
  }

  private applyCustomProperties(): void {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(this.config.customProperties)) {
      root.style.setProperty(key, value);
    }
  }

  private applyTheme(): void {
    document.documentElement.setAttribute('data-ui-theme', this.config.theme);
  }

  private applyLanguage(): void {
    document.documentElement.setAttribute('data-ui-lang', this.config.language);
  }

  private applyReducedMotion(): void {
    document.documentElement.setAttribute('data-ui-reduced-motion', String(this.config.reducedMotion));
  }

  private applyHighContrast(): void {
    document.documentElement.setAttribute('data-ui-high-contrast', String(this.config.highContrast));
  }

  private createRoot(): HTMLElement {
    const root = dom.createElement({
      tag: 'div',
      className: 'ui-root',
      id: 'ui-root',
      parent: this.config.container,
    });
    return root;
  }

  private createPortal(): HTMLElement {
    const portal = dom.createElement({
      tag: 'div',
      className: 'ui-portal',
      id: 'ui-portal',
      parent: this.config.container,
    });
    return portal;
  }

  private createTransitionOverlay(): void {
    this.transitionEl = dom.createElement({
      tag: 'div',
      className: 'ui-transition',
      id: 'ui-transition',
      parent: this.portal,
      html: `
        <div class="ui-transition__text" id="ui-transition-text"></div>
      `,
    });
  }

  private createToastContainer(): void {
    this.toastContainer = dom.createElement({
      tag: 'div',
      className: 'ui-toast-container ui-toast-container--top-right',
      id: 'ui-toast-container',
      parent: this.portal,
    });
  }

  // ========================================================================
  // Public API - Configuration
  // ========================================================================

  getConfig(): Required<UIConfig> {
    return { ...this.config };
  }

  setConfig(config: Partial<UIConfig>): void {
    const prevTheme = this.config.theme;
    const prevLanguage = this.config.language;
    const prevReducedMotion = this.config.reducedMotion;
    const prevHighContrast = this.config.highContrast;

    Object.assign(this.config, config);

    if (config.customProperties) {
      this.applyCustomProperties();
    }
    if (config.theme && config.theme !== prevTheme) {
      this.applyTheme();
      this.emit('themechange', { theme: this.config.theme });
    }
    if (config.language && config.language !== prevLanguage) {
      this.applyLanguage();
      this.emit('languagechange', { language: this.config.language });
    }
    if (config.reducedMotion !== undefined && config.reducedMotion !== prevReducedMotion) {
      this.applyReducedMotion();
    }
    if (config.highContrast !== undefined && config.highContrast !== prevHighContrast) {
      this.applyHighContrast();
    }
  }

  setLanguage(lang: Language): void {
    if (this.config.language !== lang) {
      this.config.language = lang;
      this.applyLanguage();
      this.emit('languagechange', { language: lang });
    }
  }

  getLanguage(): Language {
    return this.config.language;
  }

  setTheme(theme: Theme): void {
    if (this.config.theme !== theme) {
      this.config.theme = theme;
      this.applyTheme();
      this.emit('themechange', { theme });
    }
  }

  getTheme(): Theme {
    return this.config.theme;
  }

  setReducedMotion(enabled: boolean): void {
    if (this.config.reducedMotion !== enabled) {
      this.config.reducedMotion = enabled;
      this.applyReducedMotion();
    }
  }

  getReducedMotion(): boolean {
    return this.config.reducedMotion;
  }

  setHighContrast(enabled: boolean): void {
    if (this.config.highContrast !== enabled) {
      this.config.highContrast = enabled;
      this.applyHighContrast();
    }
  }

  getHighContrast(): boolean {
    return this.config.highContrast;
  }

  // ========================================================================
  // Public API - Transitions
  // ========================================================================

  async showTransition(config: TransitionConfig): Promise<void> {
    if (!this.transitionEl) return;

    const {
      type,
      text,
      duration = 1000,
      textDelay = 300,
      holdTime = 2000,
      backgroundColor,
      textColor,
    } = config;

    const overlay = this.transitionEl;
    const textEl = overlay.querySelector('#ui-transition-text') as HTMLElement;

    // Apply custom colors if provided
    if (backgroundColor) overlay.style.background = backgroundColor;
    if (textColor) textEl.style.color = textColor;

    const displayText = text || this.getTransitionText(type);
    textEl.textContent = displayText;
    textEl.style.opacity = '0';

    overlay.style.display = 'flex';
    overlay.classList.add('ui-transition--visible');

    // Fade in overlay
    await anim.to(overlay, { opacity: 1 }, { duration: duration / 2, easing: anim.Easing.dreamOut }).promise;

    // Fade in text
    await anim.to(textEl, { opacity: 1 }, { duration: duration / 2, delay: textDelay, easing: anim.Easing.dreamOut }).promise;

    this.emit('transitionstart', { type });

    // Hold
    await anim.wait(holdTime);

    // Fade out text
    await anim.to(textEl, { opacity: 0 }, { duration: duration / 2, easing: anim.Easing.dreamIn }).promise;

    // Fade out overlay
    await anim.to(overlay, { opacity: 0 }, { duration: duration / 2, easing: anim.Easing.dreamIn }).promise;

    overlay.style.display = 'none';
    overlay.classList.remove('ui-transition--visible');

    // Reset custom colors
    if (backgroundColor) overlay.style.background = '';
    if (textColor) textEl.style.color = '';

    this.emit('transitionend', { type });
  }

  private getTransitionText(type: string): string {
    const texts: Record<string, string> = {
      door: 'Through the Door',
      stairs: 'Ascending',
      bridge: 'Crossing',
      tunnel: 'Through the Tunnel',
      fog: 'Into the Mist',
      window: 'Through the Window',
      lift: 'Rising',
      rift: 'Between Worlds',
      loading: 'Loading...',
      saving: 'Saving...',
      transition: 'Transition',
    };
    return texts[type] || 'Transition';
  }

  // ========================================================================
  // Public API - Prompts
  // ========================================================================

  showPrompt(config: PromptConfig): void {
    const {
      message,
      position = 'bottom',
      customPosition,
      autoHide = 0,
      showDuration = 300,
      hideDuration = 200,
    } = config;

    if (!this.promptEl) {
      this.promptEl = dom.createElement({
        tag: 'div',
        className: 'ui-prompt',
        id: 'ui-prompt',
        parent: this.portal,
      });
    }

    const el = this.promptEl;
    el.textContent = message;
    el.className = `ui-prompt ui-prompt--${position}`;

    if (customPosition) {
      el.style.left = `${customPosition.x}px`;
      el.style.top = `${customPosition.y}px`;
      el.style.transform = 'translate(-50%, -50%)';
    }

    // Show with animation
    el.classList.add('ui-prompt--visible');
    anim.fromTo(
      el,
      { opacity: 0, transform: this.getPromptTransform(position, true) },
      { opacity: 1, transform: this.getPromptTransform(position, false) },
      { duration: showDuration, easing: anim.Easing.dreamOut }
    );

    this.emit('promptshow', { config });

    if (autoHide > 0) {
      setTimeout(() => this.hidePrompt(), autoHide);
    }
  }

  private getPromptTransform(position: string, isEnter: boolean): string {
    const base = position === 'center' ? 'translate(-50%, -50%)' : 'translateX(-50%)';
    const offset = isEnter
      ? position === 'bottom'
        ? 'translateY(10px)'
        : position === 'top'
        ? 'translateY(-10px)'
        : 'scale(0.95)'
      : '';
    return `${base} ${offset}`.trim();
  }

  hidePrompt(): void {
    if (!this.promptEl) return;

    const el = this.promptEl;
    const position = el.classList.contains('ui-prompt--top')
      ? 'top'
      : el.classList.contains('ui-prompt--center')
      ? 'center'
      : 'bottom';

    anim.to(el, { opacity: 0, transform: this.getPromptTransform(position, true) }, {
      duration: 200,
      easing: anim.Easing.dreamIn,
    }).promise.then(() => {
      el.classList.remove('ui-prompt--visible');
      el.style.transform = '';
    });

    this.emit('prompthide', undefined);
  }

  // ========================================================================
  // Public API - Hints
  // ========================================================================

  showHint(config: HintConfig): void {
    const {
      content,
      tier = 1,
      position = 'bottom',
      autoHide = 8000,
      maxWidth = '80%',
    } = config;

    if (!this.hintEl) {
      this.hintEl = dom.createElement({
        tag: 'div',
        className: 'ui-hint',
        id: 'ui-hint',
        parent: this.portal,
      });
    }

    const el = this.hintEl;
    el.style.maxWidth = maxWidth;
    el.className = `ui-hint ui-hint--${position} ui-hint--visible`;

    const tierEl = document.createElement('div');
    tierEl.className = 'ui-hint__tier';
    tierEl.textContent = `Tier ${tier}`;

    const contentEl = document.createElement('div');
    contentEl.textContent = content;

    el.innerHTML = '';
    el.appendChild(tierEl);
    el.appendChild(contentEl);

    anim.fromTo(
      el,
      { opacity: 0, transform: 'translateX(-50%) translateY(10px)' },
      { opacity: 1, transform: 'translateX(-50%) translateY(0)' },
      { duration: 500, easing: anim.Easing.dreamOut }
    );

    this.emit('hintshow', { config });

    if (autoHide > 0) {
      setTimeout(() => this.hideHint(), autoHide);
    }
  }

  hideHint(): void {
    if (!this.hintEl) return;

    const el = this.hintEl;
    anim.to(el, { opacity: 0, transform: 'translateX(-50%) translateY(-10px)' }, {
      duration: 500,
      easing: anim.Easing.dreamIn,
    }).promise.then(() => {
      el.classList.remove('ui-hint--visible');
    });

    this.emit('hinthide', undefined);
  }

  // ========================================================================
  // Public API - Notifications
  // ========================================================================

  showNotification(config: NotificationConfig): string {
    if (!this.toastContainer) return '';

    const id = dom.generateId('toast');
    const {
      message,
      type = 'info',
      duration = 5000,
      position = 'top-right',
      action,
    } = config;

    const container = this.toastContainer;
    container.className = `ui-toast-container ui-toast-container--${position}`;

    const toast = dom.createElement({
      tag: 'div',
      className: `ui-toast ui-toast--${type}`,
      id: id,
      parent: container,
    });

    const iconMap: Record<string, string> = {
      success: '✓',
      warning: '⚠',
      error: '✕',
      info: 'ℹ',
    };

    toast.innerHTML = `
      <div class="ui-toast__icon" aria-hidden="true">${iconMap[type]}</div>
      <div class="ui-toast__content">
        <div class="ui-toast__title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
        <div class="ui-toast__message">${dom.escapeHtml(message)}</div>
      </div>
      ${action ? `<button class="ui-btn ui-btn--ghost ui-btn--sm ui-toast__action">${dom.escapeHtml(action.label)}</button>` : ''}
      <button class="ui-toast__close" aria-label="Close">✕</button>
    `;

    const closeBtn = toast.querySelector('.ui-toast__close') as HTMLButtonElement;
    closeBtn.addEventListener('click', () => this.hideNotification(id));

    if (action) {
      const actionBtn = toast.querySelector('.ui-toast__action') as HTMLButtonElement;
      actionBtn.addEventListener('click', () => {
        action.onClick();
        this.hideNotification(id);
      });
    }

    if (duration > 0) {
      setTimeout(() => this.hideNotification(id), duration);
    }

    this.emit('notificationshow', { config });
    return id;
  }

  hideNotification(id: string): void {
    if (!this.toastContainer) return;

    const toast = this.toastContainer.querySelector(`#${id}`) as HTMLElement;
    if (!toast) return;

    toast.classList.add('ui-toast--leaving');
    anim.wait(300).then(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    });

    this.emit('notificationhide', { id });
  }

  // ========================================================================
  // Public API - Menus
  // ========================================================================

  createMenu(id: string, config: MenuConfig): MenuAPI {
    const menu = createMenu(this, id, config);
    this.menus.set(id, menu);
    return menu;
  }

  getMenu(id: string): MenuAPI | null {
    return this.menus.get(id) ?? null;
  }

  removeMenu(id: string): void {
    const menu = this.menus.get(id);
    if (menu) {
      menu.destroy();
      this.menus.delete(id);
    }
  }

  // ========================================================================
  // Public API - Panels
  // ========================================================================

  createPanel(id: string, config: PanelConfig): PanelAPI {
    const panel = createPanel(this, id, config);
    this.panels.set(id, panel);
    return panel;
  }

  getPanel(id: string): PanelAPI | null {
    return this.panels.get(id) ?? null;
  }

  removePanel(id: string): void {
    const panel = this.panels.get(id);
    if (panel) {
      panel.destroy();
      this.panels.delete(id);
    }
  }

  // ========================================================================
  // Public API - Tabs
  // ========================================================================

  createTabs(id: string, config: TabsConfig): TabsAPI {
    const tabs = createTabs(this, id, config);
    this.tabs.set(id, tabs);
    return tabs;
  }

  getTabs(id: string): TabsAPI | null {
    return this.tabs.get(id) ?? null;
  }

  removeTabs(id: string): void {
    const tabs = this.tabs.get(id);
    if (tabs) {
      tabs.destroy();
      this.tabs.delete(id);
    }
  }

  // ========================================================================
  // Public API - Forms
  // ========================================================================

  createForm(id: string, config: FormConfig): FormAPI {
    const form = createForm(this, id, config);
    this.forms.set(id, form);
    return form;
  }

  getForm(id: string): FormAPI | null {
    return this.forms.get(id) ?? null;
  }

  removeForm(id: string): void {
    const form = this.forms.get(id);
    if (form) {
      form.destroy();
      this.forms.delete(id);
    }
  }

  // ========================================================================
  // Public API - Loading
  // ========================================================================

  showLoading(config: LoadingConfig = {}): void {
    const { title = 'DREAMSCAPE', text = 'Initializing...', progress = 0, showProgress = true, indeterminate = false } = config;

    if (!this.loadingEl) {
      this.loadingEl = dom.createElement({
        tag: 'div',
        className: 'ui-loading',
        id: 'ui-loading',
        parent: this.portal,
        html: `
          <div class="ui-loading__title">${dom.escapeHtml(title)}</div>
          <div class="ui-loading__bar" aria-hidden="true">
            <div class="ui-loading__progress" id="ui-loading-progress"></div>
          </div>
          <div class="ui-loading__text" id="ui-loading-text">${dom.escapeHtml(text)}</div>
        `,
      });
    }

    const el = this.loadingEl;
    el.classList.remove('ui-loading--hidden');

    const titleEl = el.querySelector('.ui-loading__title') as HTMLElement;
    const textEl = el.querySelector('#ui-loading-text') as HTMLElement;
    const progressEl = el.querySelector('#ui-loading-progress') as HTMLElement;
    const barEl = el.querySelector('.ui-loading__bar') as HTMLElement;

    titleEl.textContent = title;
    textEl.textContent = text;
    barEl.style.display = showProgress ? 'block' : 'none';

    if (indeterminate) {
      progressEl.style.animation = 'ui-loading-indeterminate 1.5s infinite';
    } else {
      progressEl.style.animation = 'none';
      progressEl.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    }
  }

  updateLoading(progress: number, text?: string): void {
    if (!this.loadingEl) return;

    const progressEl = this.loadingEl.querySelector('#ui-loading-progress') as HTMLElement;
    const textEl = this.loadingEl.querySelector('#ui-loading-text') as HTMLElement;

    progressEl.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    if (text) textEl.textContent = text;
  }

  hideLoading(): void {
    if (!this.loadingEl) return;
    this.loadingEl.classList.add('ui-loading--hidden');
  }

  // ========================================================================
  // Public API - Component Interface
  // ========================================================================

  show(): void {
    this.root.style.display = 'block';
  }

  hide(): void {
    this.root.style.display = 'none';
  }

  toggle(): void {
    this.root.style.display = this.root.style.display === 'none' ? 'block' : 'none';
  }

  isVisible(): boolean {
    return this.root.style.display !== 'none';
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;

    // Destroy all components
    for (const menu of this.menus.values()) menu.destroy();
    for (const panel of this.panels.values()) panel.destroy();
    for (const tabs of this.tabs.values()) tabs.destroy();
    for (const form of this.forms.values()) form.destroy();

    this.menus.clear();
    this.panels.clear();
    this.tabs.clear();
    this.forms.clear();

    // Remove DOM elements
    dom.removeElement(this.root);
    dom.removeElement(this.portal);

    this.removeAllListeners();

    if (this.config.debug) {
      console.log('[UIManager] Destroyed');
    }
  }

  // ========================================================================
  // Event handling (inherited from EventEmitter)
  // ========================================================================

  on<T extends UIEventType>(type: T, listener: UIEventListener<T>): UICleanup {
    return super.on(type, listener);
  }

  emit<T extends UIEventType>(type: T, data: UIEventData<T>): void {
    super.emit(type, data);
  }
}

// Add indeterminate loading animation
const style = document.createElement('style');
style.textContent = `
  @keyframes ui-loading-indeterminate {
    0% { width: 0%; left: 0%; }
    50% { width: 60%; left: 0%; }
    100% { width: 0%; left: 100%; }
  }
  .ui-loading__progress {
    position: relative;
  }
`;
document.head.appendChild(style);

export function createUIManager(config?: UIConfig): UIManager {
  return new UIManager(config);
}