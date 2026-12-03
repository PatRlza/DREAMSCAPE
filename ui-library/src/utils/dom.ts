/**
 * DREAMSCAPE UI Library - DOM Utilities
 * Lightweight DOM helpers
 */

export interface ElementAttributes {
  [key: string]: string | number | boolean | null | undefined | Record<string, any>;
}

export interface ElementStyle {
  [key: string]: string | number;
}

export interface CreateElementOptions<T extends keyof HTMLElementTagNameMap = 'div'> {
  tag?: T;
  className?: string | string[];
  id?: string;
  attributes?: ElementAttributes;
  style?: ElementStyle;
  text?: string;
  html?: string;
  children?: (HTMLElement | string)[];
  parent?: HTMLElement;
  events?: Record<string, EventListenerOrEventListenerObject>;
  insertBefore?: HTMLElement;
}

export function createElement<T extends keyof HTMLElementTagNameMap = 'div'>(
  options: CreateElementOptions<T>
): HTMLElementTagNameMap[T] {
  const { tag = 'div' as T, className, id, attributes, style, text, html, children, parent, events, insertBefore } = options;

  const element = document.createElement(tag);

  if (className) {
    const classes = Array.isArray(className) ? className : className.split(' ');
    element.classList.add(...classes.filter(Boolean));
  }

  if (id) {
    element.id = id;
  }

  if (attributes) {
    for (const [key, value] of Object.entries(attributes)) {
      if (value !== null && value !== undefined) {
        if (typeof value === 'boolean') {
          if (value) element.setAttribute(key, '');
        } else {
          element.setAttribute(key, String(value));
        }
      }
    }
  }

  if (style) {
    Object.assign(element.style, style);
  }

  if (text !== undefined) {
    element.textContent = text;
  } else if (html !== undefined) {
    element.innerHTML = html;
  }

  if (children) {
    for (const child of children) {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child);
      }
    }
  }

  if (events) {
    for (const [event, handler] of Object.entries(events)) {
      element.addEventListener(event, handler);
    }
  }

  if (parent) {
    if (insertBefore && parent.contains(insertBefore)) {
      parent.insertBefore(element, insertBefore);
    } else {
      parent.appendChild(element);
    }
  }

  return element;
}

export function createFragment(children: (HTMLElement | string)[]): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const child of children) {
    if (typeof child === 'string') {
      fragment.appendChild(document.createTextNode(child));
    } else {
      fragment.appendChild(child);
    }
  }
  return fragment;
}

export function removeElement(element: HTMLElement | null): void {
  if (element && element.parentNode) {
    element.parentNode.removeChild(element);
  }
}

export function emptyElement(element: HTMLElement): void {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

export function query<T extends Element = Element>(
  selector: string,
  parent: Document | HTMLElement = document
): T | null {
  return parent.querySelector<T>(selector);
}

export function queryAll<T extends Element = Element>(
  selector: string,
  parent: Document | HTMLElement = document
): NodeListOf<T> {
  return parent.querySelectorAll<T>(selector);
}

export function addClass(element: HTMLElement, ...classes: string[]): void {
  element.classList.add(...classes.filter(Boolean));
}

export function removeClass(element: HTMLElement, ...classes: string[]): void {
  element.classList.remove(...classes.filter(Boolean));
}

export function toggleClass(element: HTMLElement, className: string, force?: boolean): boolean {
  return element.classList.toggle(className, force);
}

export function hasClass(element: HTMLElement, className: string): boolean {
  return element.classList.contains(className);
}

export function setStyle(element: HTMLElement, style: ElementStyle): void {
  Object.assign(element.style, style);
}

export function getStyle(element: HTMLElement, property: string): string {
  return window.getComputedStyle(element).getPropertyValue(property);
}

export function setAttribute(element: HTMLElement, name: string, value: string | number | boolean): void {
  if (typeof value === 'boolean') {
    if (value) element.setAttribute(name, '');
    else element.removeAttribute(name);
  } else {
    element.setAttribute(name, String(value));
  }
}

export function removeAttribute(element: HTMLElement, name: string): void {
  element.removeAttribute(name);
}

export function getAttribute(element: HTMLElement, name: string): string | null {
  return element.getAttribute(name);
}

export function dataAttribute(element: HTMLElement, name: string, value?: string): string | null {
  const attrName = `data-${name}`;
  if (value !== undefined) {
    if (value === null) element.removeAttribute(attrName);
    else element.setAttribute(attrName, value);
    return value;
  }
  return element.getAttribute(attrName);
}

export function on<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  event: K,
  handler: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any,
  options?: boolean | AddEventListenerOptions
): () => void {
  element.addEventListener(event, handler, options);
  return () => element.removeEventListener(event, handler, options);
}

export function once<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  event: K,
  handler: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any,
  options?: boolean | AddEventListenerOptions
): void {
  const wrapper = (ev: HTMLElementEventMap[K]) => {
    element.removeEventListener(event, wrapper, options);
    handler.call(element, ev);
  };
  element.addEventListener(event, wrapper, options);
}

export function delegate<K extends keyof HTMLElementEventMap>(
  parent: HTMLElement,
  selector: string,
  event: K,
  handler: (this: HTMLElement, ev: HTMLElementEventMap[K], target: HTMLElement) => any
): () => void {
  const listener = (ev: HTMLElementEventMap[K]) => {
    const target = ev.target as HTMLElement;
    const matched = target.closest(selector) as HTMLElement | null;
    if (matched && parent.contains(matched)) {
      handler.call(matched, ev, matched);
    }
  };
  parent.addEventListener(event, listener);
  return () => parent.removeEventListener(event, listener);
}

export function ready(callback: () => void): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback, { once: true });
  } else {
    callback();
  }
}

export function onResize(callback: (width: number, height: number) => void): () => void {
  let rafId: number;
  const handler = () => {
    rafId = requestAnimationFrame(() => {
      callback(window.innerWidth, window.innerHeight);
    });
  };
  window.addEventListener('resize', handler);
  handler(); // Initial call
  return () => {
    window.removeEventListener('resize', handler);
    cancelAnimationFrame(rafId);
  };
}

export function onScroll(callback: (scrollY: number, scrollX: number) => void): () => void {
  let rafId: number;
  const handler = () => {
    rafId = requestAnimationFrame(() => {
      callback(window.scrollY, window.scrollX);
    });
  };
  window.addEventListener('scroll', handler, { passive: true });
  return () => {
    window.removeEventListener('scroll', handler);
    cancelAnimationFrame(rafId);
  };
}

export function getRect(element: HTMLElement): DOMRect {
  return element.getBoundingClientRect();
}

export function getViewportRect(): DOMRect {
  return {
    top: 0,
    left: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    bottom: window.innerHeight,
    right: window.innerWidth,
    x: 0,
    y: 0,
    toJSON: () => {},
  } as DOMRect;
}

export function isInViewport(element: HTMLElement, threshold = 0): boolean {
  const rect = element.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;

  return (
    rect.bottom >= threshold &&
    rect.right >= threshold &&
    rect.top <= viewportHeight - threshold &&
    rect.left <= viewportWidth - threshold
  );
}

export function scrollIntoView(
  element: HTMLElement,
  options: ScrollIntoViewOptions = { behavior: 'smooth', block: 'center', inline: 'nearest' }
): void {
  element.scrollIntoView(options);
}

export function focusTrap(element: HTMLElement): () => void {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0] as HTMLElement | undefined;
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement | undefined;

  const handleTab = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    }
  };

  element.addEventListener('keydown', handleTab);
  firstElement?.focus();

  return () => {
    element.removeEventListener('keydown', handleTab);
  };
}

export function lockScroll(): void {
  document.body.style.overflow = 'hidden';
  document.body.style.touchAction = 'none';
}

export function unlockScroll(): void {
  document.body.style.overflow = '';
  document.body.style.touchAction = '';
}

export function measureText(text: string, font: string): { width: number; height: number } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  return {
    width: metrics.width,
    height: parseInt(font, 10) || 16,
  };
}

export function generateId(prefix = 'ui'): string {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

export function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function unescapeHtml(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || '';
}