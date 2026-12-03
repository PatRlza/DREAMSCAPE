/**
 * DREAMSCAPE UI Library - Tabs Component
 * Beautiful animated tab interface
 */

import { UIManager } from './UIManager.js';
import * as dom from '../utils/dom.js';
import * as anim from '../utils/animations.js';
import type { TabsConfig, TabsAPI, TabConfig, ComponentAPI } from '../types/index.js';

export function createTabs(manager: UIManager, id: string, config: TabsConfig): TabsAPI {
  const { tabs = [], defaultTab, onChange, variant = 'line' } = config;

  let destroyed = false;
  let visible = true;
  let activeTabId = defaultTab || tabs[0]?.id || '';
  const tabElements: Map<string, HTMLButtonElement> = new Map();
  const panelElements: Map<string, HTMLElement> = new Map();

  // Create tabs container
  const tabsEl = dom.createElement({
    tag: 'div',
    className: `ui-tabs ui-tabs--${variant}`,
    id: `ui-tabs-${id}`,
  });

  // Tab list
  const listEl = dom.createElement({
    tag: 'div',
    className: 'ui-tabs__list',
    attributes: { role: 'tablist' },
    parent: tabsEl,
  });

  // Panels container
  const panelsEl = dom.createElement({
    tag: 'div',
    className: 'ui-tabs__panels',
    parent: tabsEl,
  });

  function createTab(tabConfig: TabConfig): void {
    const { id: tabId, label, content, disabled = false, icon } = tabConfig;

    // Tab button
    const tabBtn = dom.createElement({
      tag: 'button',
      className: `ui-tabs__tab ${tabId === activeTabId ? 'ui-tabs__tab--active' : ''} ${disabled ? 'ui-tabs__tab--disabled' : ''}`,
      id: `ui-tabs-${id}-tab-${tabId}`,
      attributes: {
        role: 'tab',
        'aria-selected': tabId === activeTabId ? 'true' : 'false',
        'aria-controls': `ui-tabs-${id}-panel-${tabId}`,
        'data-tab-id': tabId,
      },
      parent: listEl,
    });

    if (icon) {
      tabBtn.innerHTML = `<span class="ui-tabs__tab-icon">${icon}</span><span class="ui-tabs__tab-label">${dom.escapeHtml(label)}</span>`;
    } else {
      tabBtn.textContent = label;
    }

    tabBtn.disabled = disabled;

    tabBtn.addEventListener('click', () => {
      if (!disabled) api.activateTab(tabId);
    });

    tabElements.set(tabId, tabBtn);

    // Panel
    const panelEl = dom.createElement({
      tag: 'div',
      className: `ui-tabs__panel ${tabId === activeTabId ? 'ui-tabs__panel--active' : ''}`,
      id: `ui-tabs-${id}-panel-${tabId}`,
      attributes: {
        role: 'tabpanel',
        'aria-labelledby': `ui-tabs-${id}-tab-${tabId}`,
        hidden: tabId !== activeTabId ? true : undefined,
      },
      parent: panelsEl,
    });

    if (typeof content === 'function') {
      const result = content();
      if (typeof result === 'string') {
        panelEl.innerHTML = result;
      } else {
        panelEl.appendChild(result);
      }
    } else if (typeof content === 'string') {
      panelEl.innerHTML = content;
    } else {
      panelEl.appendChild(content);
    }

    panelElements.set(tabId, panelEl);
  }

  function switchTab(newTabId: string): void {
    const oldTabId = activeTabId;
    if (oldTabId === newTabId) return;

    const oldTabBtn = tabElements.get(oldTabId);
    const newTabBtn = tabElements.get(newTabId);
    const oldPanel = panelElements.get(oldTabId);
    const newPanel = panelElements.get(newTabId);

    if (!newTabBtn || !newPanel) return;

    // Update buttons
    oldTabBtn?.classList.remove('ui-tabs__tab--active');
    oldTabBtn?.setAttribute('aria-selected', 'false');
    newTabBtn.classList.add('ui-tabs__tab--active');
    newTabBtn.setAttribute('aria-selected', 'true');

    // Animate panels
    if (oldPanel) {
      oldPanel.hidden = true;
      oldPanel.classList.remove('ui-tabs__panel--active');
    }

    newPanel.hidden = false;
    newPanel.classList.add('ui-tabs__panel--active');

    // Fade animation
    anim.fromTo(
      newPanel,
      { opacity: 0, transform: 'translateY(10px)' },
      { opacity: 1, transform: 'translateY(0)' },
      { duration: 200, easing: anim.Easing.dreamOut }
    );

    activeTabId = newTabId;
    onChange?.(newTabId);
    manager.emit('tabchange', { tabId: newTabId });
  }

  // Create initial tabs
  tabs.forEach(createTab);

  // Activate default tab
  if (activeTabId && tabElements.has(activeTabId)) {
    const activePanel = panelElements.get(activeTabId);
    if (activePanel) activePanel.hidden = false;
  }

  const api: TabsAPI & ComponentAPI = {
    show(): void {
      if (visible || destroyed) return;
      visible = true;
      tabsEl.style.display = 'flex';
      anim.fromTo(tabsEl, { opacity: 0 }, { opacity: 1 }, { duration: 200, easing: anim.Easing.dreamOut });
    },

    hide(): void {
      if (!visible || destroyed) return;
      visible = false;
      anim.to(tabsEl, { opacity: 0 }, { duration: 200, easing: anim.Easing.dreamIn }).promise.then(() => {
        if (!visible) tabsEl.style.display = 'none';
      });
    },

    toggle(): void {
      if (visible) api.hide();
      else api.show();
    },

    isVisible(): boolean {
      return visible;
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      dom.removeElement(tabsEl);
      tabElements.clear();
      panelElements.clear();
    },

    activateTab(tabId: string): void {
      if (tabElements.has(tabId)) {
        switchTab(tabId);
      }
    },

    getActiveTab(): string | null {
      return activeTabId || null;
    },

    addTab(tabConfig: TabConfig): void {
      createTab(tabConfig);
    },

    removeTab(tabId: string): void {
      const tabBtn = tabElements.get(tabId);
      const panelEl = panelElements.get(tabId);

      if (tabBtn) dom.removeElement(tabBtn);
      if (panelEl) dom.removeElement(panelEl);

      tabElements.delete(tabId);
      panelElements.delete(tabId);

      // If removing active tab, activate first available
      if (activeTabId === tabId) {
        const firstTab = tabElements.keys().next().value;
        if (firstTab) api.activateTab(firstTab);
        else activeTabId = '';
      }
    },

    updateTab(tabId: string, updates: Partial<TabConfig>): void {
      const tabBtn = tabElements.get(tabId);
      const panelEl = panelElements.get(tabId);

      if (!tabBtn || !panelEl) return;

      if (updates.label) {
        const labelEl = tabBtn.querySelector('.ui-tabs__tab-label') || tabBtn;
        labelEl.textContent = updates.label;
      }
      if (updates.disabled !== undefined) {
        tabBtn.disabled = updates.disabled;
        tabBtn.classList.toggle('ui-tabs__tab--disabled', updates.disabled);
      }
      if (updates.content) {
        dom.emptyElement(panelEl);
        if (typeof updates.content === 'function') {
          const result = updates.content();
          if (typeof result === 'string') {
            panelEl.innerHTML = result;
          } else {
            panelEl.appendChild(result);
          }
        } else if (typeof updates.content === 'string') {
          panelEl.innerHTML = updates.content;
        } else {
          panelEl.appendChild(updates.content);
        }
      }
    },

    getElement(): HTMLElement {
      return tabsEl;
    },
  };

  return api;
}