/**
 * DREAMSCAPE UI Library - Event Emitter
 * Lightweight typed event emitter
 */

export interface EventMap {
  [event: string]: any;
}

export type EventListener<T = any> = (data: T) => void;

export type Unsubscribe = () => void;

export class EventEmitter<T extends EventMap = EventMap> {
  private listeners: Map<keyof T, Set<EventListener>> = new Map();
  private onceListeners: Map<keyof T, Set<EventListener>> = new Map();
  private debug = false;

  constructor(debug = false) {
    this.debug = debug;
  }

  /**
   * Subscribe to an event
   */
  on<K extends keyof T>(event: K, listener: EventListener<T[K]>): Unsubscribe {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);

    if (this.debug) {
      console.log(`[EventEmitter] Subscribed to "${String(event)}"`);
    }

    return () => this.off(event, listener);
  }

  /**
   * Subscribe to an event once
   */
  once<K extends keyof T>(event: K, listener: EventListener<T[K]>): Unsubscribe {
    if (!this.onceListeners.has(event)) {
      this.onceListeners.set(event, new Set());
    }
    this.onceListeners.get(event)!.add(listener);

    if (this.debug) {
      console.log(`[EventEmitter] Subscribed once to "${String(event)}"`);
    }

    const unsubscribe = () => {
      this.onceListeners.get(event)?.delete(listener);
    };

    const wrappedListener = (data: T[K]) => {
      listener(data);
      unsubscribe();
    };

    this.on(event, wrappedListener);

    return unsubscribe;
  }

  /**
   * Unsubscribe from an event
   */
  off<K extends keyof T>(event: K, listener: EventListener<T[K]>): void {
    this.listeners.get(event)?.delete(listener);
    this.onceListeners.get(event)?.delete(listener);

    if (this.debug) {
      console.log(`[EventEmitter] Unsubscribed from "${String(event)}"`);
    }
  }

  /**
   * Emit an event
   */
  emit<K extends keyof T>(event: K, data: T[K]): void {
    if (this.debug) {
      console.log(`[EventEmitter] Emitting "${String(event)}"`, data);
    }

    this.listeners.get(event)?.forEach((listener) => {
      try {
        listener(data);
      } catch (error) {
        console.error(`[EventEmitter] Error in listener for "${String(event)}":`, error);
      }
    });

    this.onceListeners.get(event)?.forEach((listener) => {
      try {
        listener(data);
      } catch (error) {
        console.error(`[EventEmitter] Error in once listener for "${String(event)}":`, error);
      }
    });

    this.onceListeners.get(event)?.clear();
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners<K extends keyof T>(event?: K): void {
    if (event) {
      this.listeners.get(event)?.clear();
      this.onceListeners.get(event)?.clear();
    } else {
      this.listeners.clear();
      this.onceListeners.clear();
    }
  }

  /**
   * Get listener count for an event
   */
  listenerCount<K extends keyof T>(event: K): number {
    return (this.listeners.get(event)?.size ?? 0) + (this.onceListeners.get(event)?.size ?? 0);
  }

  /**
   * Check if event has listeners
   */
  hasListeners<K extends keyof T>(event: K): boolean {
    return this.listenerCount(event) > 0;
  }

  /**
   * Get all event names
   */
  eventNames(): (keyof T)[] {
    return Array.from(new Set([...this.listeners.keys(), ...this.onceListeners.keys()]));
  }

  /**
   * Set debug mode
   */
  setDebug(enabled: boolean): void {
    this.debug = enabled;
  }

  /**
   * Destroy emitter
   */
  destroy(): void {
    this.removeAllListeners();
  }
}

export function createEventEmitter<T extends EventMap = EventMap>(debug = false): EventEmitter<T> {
  return new EventEmitter<T>(debug);
}

export type { EventMap as UIEventMap, EventListener as UIEventListener, Unsubscribe as UIUnsubscribe };