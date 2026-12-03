/**
 * DREAMSCAPE UI Library - Menu Component
 * Beautiful animated menus
 */

import { UIManager } from './UIManager.js';
import * as dom from '../utils/dom.js';
import * as anim from '../utils/animations.js';
import type { MenuConfig, MenuAPI, ButtonConfig, ComponentAPI } from '../types/index.js';

export function createMenu(manager: UIManager, id: string, config: MenuConfig): MenuAPI {
  const { title, subtitle, buttons = [], closable = false, onClose, className = '' } = config;

  let destroyed = false;
  let visible = false;

  // Create menu element
  const menuEl = dom.createElement({
    tag: 'div',
    className: `ui-menu ${className}`,
    id: `ui-menu-${id}`,
    parent: manager['portal'] || document.body,
  });

  // Title
  const titleEl = dom.createElement({
    tag: 'h1',
    className: 'ui-menu__title',
    text: title,
    parent: menuEl,
  });

  // Subtitle
  if (subtitle) {
    dom.createElement({
      tag: 'p',
      className: 'ui-menu__subtitle',
      text: subtitle,
      parent: menuEl,
    });
  }

  // Buttons container
  const buttonsEl = dom.createElement({
    tag: 'div',
    className: 'ui-menu__buttons',
    parent: menuEl,
  });

  // Close button
  if (closable) {
    const closeBtn = dom.createElement({
      tag: 'button',
      className: 'ui-btn ui-btn--ghost ui-btn--sm',
      html: '✕',
      attributes: { 'aria-label': 'Close menu' },
      parent: menuEl,
      style: { position: 'absolute', top: '1rem', right: '1rem' },
    });
    closeBtn.addEventListener('click', () => {
      api.hide();
      onClose?.();
    });
  }

  // Create buttons
  const buttonElements: HTMLButtonElement[] = [];

  function createButton(btnConfig: ButtonConfig, index: number): HTMLButtonElement {
    const { text, onClick, variant = 'secondary', size = 'md', disabled = false, fullWidth = true, icon, ariaLabel } = btnConfig;

    const btn = dom.createElement({
      tag: 'button',
      className: `ui-btn ui-btn--${variant} ui-btn--${size} ${fullWidth ? 'ui-btn--full' : ''}`,
      id: `ui-menu-${id}-btn-${index}`,
      parent: buttonsEl,
      attributes: { 'aria-label': ariaLabel },
    });

    if (icon) {
      btn.innerHTML = `
        <span class="ui-btn__icon">${icon}</span>
        <span class="ui-btn__text">${dom.escapeHtml(text)}</span>
      `;
    } else {
      btn.textContent = text;
    }

    btn.disabled = disabled;

    if (onClick) {
      btn.addEventListener('click', onClick);
    }

    // Hover/tap feedback
    btn.addEventListener('mousedown', () => !btn.disabled && btn.classList.add('ui-btn--active'));
    btn.addEventListener('mouseup', () => btn.classList.remove('ui-btn--active'));
    btn.addEventListener('mouseleave', () => btn.classList.remove('ui-btn--active'));
    btn.addEventListener('touchstart', () => !btn.disabled && btn.classList.add('ui-btn--active'), { passive: true });
    btn.addEventListener('touchend', () => btn.classList.remove('ui-btn--active'), { passive: true });

    return btn;
  }

  buttons.forEach((btnConfig, index) => {
    buttonElements.push(createButton(btnConfig, index));
  });

  // Stagger animation for buttons
  function animateButtonsIn(): void {
    const staggerDelay = 80;
    buttonElements.forEach((btn, index) => {
      anim.fromTo(
        btn,
        { opacity: 0, transform: 'translateY(20px)' },
        { opacity: 1, transform: 'translateY(0)' },
        { duration: 400, delay: index * staggerDelay, easing: anim.Easing.dreamOut }
      );
    });
  }

  function animateButtonsOut(): Promise<void> {
    return Promise.all(
      buttonElements.map((btn, index) =>
        anim.to(btn, { opacity: 0, transform: 'translateY(-10px)' }, {
          duration: 200,
          delay: index * 30,
          easing: anim.Easing.dreamIn,
        }).promise
      )
    ).then(() => {});
  }

  // API
  const api: MenuAPI & ComponentAPI = {
    show(): void {
      if (visible || destroyed) return;
      visible = true;
      menuEl.style.display = 'flex';
      menuEl.classList.add('ui-menu--visible');

      anim.fromTo(
        menuEl,
        { opacity: 0 },
        { opacity: 1 },
        { duration: 300, easing: anim.Easing.dreamOut }
      );

      animateButtonsIn();
      manager.emit('menuopen', { id });
    },

    hide(): void {
      if (!visible || destroyed) return;
      visible = false;

      animateButtonsOut().then(() => {
        anim.to(menuEl, { opacity: 0 }, { duration: 200, easing: anim.Easing.dreamIn }).promise.then(() => {
          if (!visible) {
            menuEl.style.display = 'none';
            menuEl.classList.remove('ui-menu--visible');
          }
        });
      });

      manager.emit('menuclose', { id });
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
      dom.removeElement(menuEl);
    },

    update(newConfig: Partial<MenuConfig>): void {
      if (newConfig.title) titleEl.textContent = newConfig.title;
      if (newConfig.subtitle) {
        const subtitleEl = menuEl.querySelector('.ui-menu__subtitle');
        if (subtitleEl) subtitleEl.textContent = newConfig.subtitle;
        else dom.createElement({ tag: 'p', className: 'ui-menu__subtitle', text: newConfig.subtitle!, parent: menuEl, insertBefore: buttonsEl });
      }
      if (newConfig.buttons) {
        // Remove old buttons
        buttonElements.forEach(btn => dom.removeElement(btn));
        buttonElements.length = 0;
        // Create new buttons
        newConfig.buttons.forEach((btnConfig, index) => {
          buttonElements.push(createButton(btnConfig, index));
        });
      }
    },

    addButton(button: ButtonConfig): void {
      const index = buttonElements.length;
      buttonElements.push(createButton(button, index));
      // Animate in
      anim.fromTo(
        buttonElements[index],
        { opacity: 0, transform: 'translateY(20px)' },
        { opacity: 1, transform: 'translateY(0)' },
        { duration: 400, easing: anim.Easing.dreamOut }
      );
    },

    removeButton(index: number): void {
      const btn = buttonElements[index];
      if (btn) {
        anim.to(btn, { opacity: 0, transform: 'translateY(-10px)' }, { duration: 200, easing: anim.Easing.dreamIn }).promise.then(() => {
          dom.removeElement(btn);
          buttonElements.splice(index, 1);
        });
      }
    },
  };

  return api;
}