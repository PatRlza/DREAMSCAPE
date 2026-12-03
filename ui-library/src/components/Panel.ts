/**
 * DREAMSCAPE UI Library - Panel Component
 * Beautiful animated panels/modals
 */

import { UIManager } from './UIManager.js';
import * as dom from '../utils/dom.js';
import * as anim from '../utils/animations.js';
import type { PanelConfig, PanelAPI, ComponentAPI } from '../types/index.js';

export function createPanel(manager: UIManager, id: string, config: PanelConfig): PanelAPI {
  const {
    title,
    content,
    position = 'center',
    width = 'auto',
    height = 'auto',
    closable = true,
    onClose,
    backdrop = true,
    backdropBlur = true,
  } = config;

  let destroyed = false;
  let visible = false;
  let backdropEl: HTMLElement | null = null;

  // Create panel element
  const panelEl = dom.createElement({
    tag: 'div',
    className: `ui-panel ui-panel--${position}`,
    id: `ui-panel-${id}`,
    parent: manager['portal'] || document.body,
    style: {
      width,
      height,
      maxWidth: width === 'auto' ? '90vw' : width,
      maxHeight: height === 'auto' ? '90vh' : height,
    },
  });

  // Header
  const headerEl = dom.createElement({
    tag: 'div',
    className: 'ui-panel__header',
    parent: panelEl,
  });

  const titleEl = dom.createElement({
    tag: 'h2',
    className: 'ui-panel__title',
    text: title,
    parent: headerEl,
  });

  let closeBtn: HTMLButtonElement | null = null;
  if (closable) {
    closeBtn = dom.createElement({
      tag: 'button',
      className: 'ui-panel__close',
      html: '✕',
      attributes: { 'aria-label': 'Close panel' },
      parent: headerEl,
    });
    closeBtn.addEventListener('click', () => {
      api.hide();
      onClose?.();
    });
  }
  
  const closeBtnEl = closeBtn;

  // Content
  const contentEl = dom.createElement({
    tag: 'div',
    className: 'ui-panel__content',
    parent: panelEl,
  });

  if (typeof content === 'string') {
    contentEl.innerHTML = content;
  } else {
    contentEl.appendChild(content);
  }

  // Footer (optional)
  let footerEl: HTMLElement | null = null;

  function createBackdrop(): HTMLElement {
    const backdrop = dom.createElement({
      tag: 'div',
      className: 'ui-backdrop',
      parent: manager['portal'] || document.body,
    });
    if (!backdropBlur) {
      backdrop.style.backdropFilter = 'none';
    }
    backdrop.addEventListener('click', () => {
      if (closable) {
        api.hide();
        onClose?.();
      }
    });
    return backdrop;
  }

  function setContent(newContent: string | HTMLElement): void {
    dom.emptyElement(contentEl);
    if (typeof newContent === 'string') {
      contentEl.innerHTML = newContent;
    } else {
      contentEl.appendChild(newContent);
    }
  }

  // Focus trap for modal panels
  let focusTrapCleanup: (() => void) | null = null;

  const api: PanelAPI & ComponentAPI = {
    show(): void {
      if (visible || destroyed) return;
      visible = true;

      if (backdrop) {
        backdropEl = createBackdrop();
      }

      panelEl.style.display = 'block';
      panelEl.classList.add('ui-panel--visible');

      // Animate in
      if (position === 'center') {
        anim.fromTo(
          panelEl,
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.95)' },
          { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          { duration: 350, easing: anim.Easing.dreamOut }
        );
      } else if (position === 'left') {
        anim.fromTo(panelEl, { opacity: 0, transform: 'translateX(-100%)' }, { opacity: 1, transform: 'translateX(0)' }, { duration: 350, easing: anim.Easing.dreamOut });
      } else if (position === 'right') {
        anim.fromTo(panelEl, { opacity: 0, transform: 'translateX(100%)' }, { opacity: 1, transform: 'translateX(0)' }, { duration: 350, easing: anim.Easing.dreamOut });
      } else if (position === 'top') {
        anim.fromTo(panelEl, { opacity: 0, transform: 'translate(-50%, -100%)' }, { opacity: 1, transform: 'translate(-50%, 0)' }, { duration: 350, easing: anim.Easing.dreamOut });
      } else if (position === 'bottom') {
        anim.fromTo(panelEl, { opacity: 0, transform: 'translate(-50%, 100%)' }, { opacity: 1, transform: 'translate(-50%, 0)' }, { duration: 350, easing: anim.Easing.dreamOut });
      }

      // Focus trap
      if (position === 'center') {
        focusTrapCleanup = dom.focusTrap(panelEl);
      }

      manager.emit('panelopen', { id });
    },

    hide(): void {
      if (!visible || destroyed) return;
      visible = false;

      // Animate out
      const leavePromise = (async () => {
        if (position === 'center') {
          await anim.to(panelEl, { opacity: 0, transform: 'translate(-50%, -50%) scale(0.95)' }, { duration: 250, easing: anim.Easing.dreamIn }).promise;
        } else if (position === 'left') {
          await anim.to(panelEl, { opacity: 0, transform: 'translateX(-100%)' }, { duration: 250, easing: anim.Easing.dreamIn }).promise;
        } else if (position === 'right') {
          await anim.to(panelEl, { opacity: 0, transform: 'translateX(100%)' }, { duration: 250, easing: anim.Easing.dreamIn }).promise;
        } else if (position === 'top') {
          await anim.to(panelEl, { opacity: 0, transform: 'translate(-50%, -100%)' }, { duration: 250, easing: anim.Easing.dreamIn }).promise;
        } else if (position === 'bottom') {
          await anim.to(panelEl, { opacity: 0, transform: 'translate(-50%, 100%)' }, { duration: 250, easing: anim.Easing.dreamIn }).promise;
        }
      })();

      if (backdropEl) {
        anim.to(backdropEl, { opacity: 0 }, { duration: 200, easing: anim.Easing.dreamIn }).promise.then(() => {
          dom.removeElement(backdropEl);
          backdropEl = null;
        });
      }

      leavePromise.then(() => {
        if (!visible) {
          panelEl.style.display = 'none';
          panelEl.classList.remove('ui-panel--visible');
        }
      });

      if (focusTrapCleanup) {
        focusTrapCleanup();
        focusTrapCleanup = null;
      }

      manager.emit('panelclose', { id });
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

      if (visible) {
        // Force hide without animation
        panelEl.style.display = 'none';
        if (backdropEl) dom.removeElement(backdropEl);
      }

      dom.removeElement(panelEl);
    },

    update(newConfig: Partial<PanelConfig>): void {
      if (newConfig.title) titleEl.textContent = newConfig.title;
      if (newConfig.content) setContent(newConfig.content);
      if (newConfig.closable !== undefined && closeBtnEl) {
        closeBtnEl.style.display = newConfig.closable ? 'flex' : 'none';
      }
    },

    setContent(newContent: string | HTMLElement): void {
      setContent(newContent);
    },
  };

  return api;
}