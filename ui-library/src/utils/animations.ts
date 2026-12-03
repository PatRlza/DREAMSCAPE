/**
 * DREAMSCAPE UI Library - Animation Utilities
 * Lightweight animation helpers using Web Animations API with GSAP-like API
 */

export interface AnimationOptions {
  duration?: number;
  delay?: number;
  easing?: string | keyof typeof Easing;
  fill?: FillMode;
  direction?: PlaybackDirection;
  iterations?: number;
}

export interface KeyframeOptions {
  [property: string]: string | number | (string | number)[];
}

export interface TimelineOptions {
  defaults?: AnimationOptions;
  onComplete?: () => void;
  onUpdate?: (progress: number) => void;
}

export type FillMode = 'none' | 'forwards' | 'backwards' | 'both' | 'auto';
export type PlaybackDirection = 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';

export const Easing = {
  linear: 'linear',
  ease: 'ease',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  // Custom easings
  power1: 'cubic-bezier(0.25, 0, 0.75, 1)',
  power1In: 'cubic-bezier(0.55, 0, 1, 0.45)',
  power1Out: 'cubic-bezier(0, 0.55, 0.45, 1)',
  power1InOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  power2: 'cubic-bezier(0.25, 0, 0.75, 1)',
  power2In: 'cubic-bezier(0.55, 0, 1, 0.45)',
  power2Out: 'cubic-bezier(0, 0.55, 0.45, 1)',
  power2InOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  power3: 'cubic-bezier(0.25, 0, 0.75, 1)',
  power3In: 'cubic-bezier(0.55, 0, 1, 0.45)',
  power3Out: 'cubic-bezier(0, 0.55, 0.45, 1)',
  power3InOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  power4: 'cubic-bezier(0.25, 0, 0.75, 1)',
  power4In: 'cubic-bezier(0.55, 0, 1, 0.45)',
  power4Out: 'cubic-bezier(0, 0.55, 0.45, 1)',
  power4InOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  back: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  backIn: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
  backOut: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  backInOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  elastic: 'cubic-bezier(0.5, -0.5, 0.5, 1.5)',
  elasticIn: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
  elasticOut: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  elasticInOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  bounceIn: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
  bounceOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  bounceInOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  expo: 'cubic-bezier(0.19, 1, 0.22, 1)',
  expoIn: 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
  expoOut: 'cubic-bezier(0.19, 1, 0.22, 1)',
  expoInOut: 'cubic-bezier(1, 0, 0, 1)',
  circ: 'cubic-bezier(0.075, 0.82, 0.165, 1)',
  circIn: 'cubic-bezier(0.6, 0.04, 0.98, 0.335)',
  circOut: 'cubic-bezier(0.075, 0.82, 0.165, 1)',
  circInOut: 'cubic-bezier(0.785, 0.135, 0.15, 0.86)',
  sine: 'cubic-bezier(0.37, 0, 0.63, 1)',
  sineIn: 'cubic-bezier(0.47, 0, 0.745, 0.715)',
  sineOut: 'cubic-bezier(0.39, 0.575, 0.565, 1)',
  sineInOut: 'cubic-bezier(0.445, 0.05, 0.55, 0.95)',
  // DREAMSCAPE custom easings
  dream: 'cubic-bezier(0.23, 1, 0.32, 1)',
  dreamIn: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)',
  dreamOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  dreamInOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
} as const;

export interface AnimationInstance {
  animation: Animation;
  promise: Promise<void>;
  play: () => void;
  pause: () => void;
  reverse: () => void;
  finish: () => void;
  cancel: () => void;
  updateTiming: (options: AnimationOptions) => void;
}

function createAnimation(
  element: HTMLElement,
  keyframes: Keyframe[],
  options: AnimationOptions = {}
): AnimationInstance {
  const {
    duration = 300,
    delay = 0,
    easing = Easing.dreamOut,
    fill = 'both',
    direction = 'normal',
    iterations = 1,
  } = options;

  const animation = element.animate(keyframes, {
    duration,
    delay,
    easing,
    fill,
    direction,
    iterations,
  });

  const promise = new Promise<void>((resolve) => {
    animation.onfinish = () => resolve();
    animation.oncancel = () => resolve();
  });

  return {
    animation,
    promise,
    play: () => animation.play(),
    pause: () => animation.pause(),
    reverse: () => animation.reverse(),
    finish: () => animation.finish(),
    cancel: () => animation.cancel(),
    updateTiming: (opts: AnimationOptions) => {
      const timing = animation.effect?.getComputedTiming();
      animation.effect?.updateTiming({
        duration: opts.duration ?? (timing?.duration as number),
        delay: opts.delay ?? (timing?.delay as number),
        easing: opts.easing ?? timing?.easing,
        fill: opts.fill ?? timing?.fill,
        direction: opts.direction ?? timing?.direction,
        iterations: opts.iterations ?? (timing?.iterations as number),
      });
    },
  };
}

export function to(
  element: HTMLElement,
  keyframes: KeyframeOptions,
  options: AnimationOptions = {}
): AnimationInstance {
  const computedStyle = window.getComputedStyle(element);
  const fromKeyframes: Keyframe[] = [];
  const toKeyframes: Keyframe[] = [];

  for (const [prop, value] of Object.entries(keyframes)) {
    if (Array.isArray(value)) {
      fromKeyframes.push({ [prop]: value[0], offset: 0 } as Keyframe);
      toKeyframes.push({ [prop]: value[value.length - 1], offset: 1 } as Keyframe);
      if (value.length > 2) {
        for (let i = 1; i < value.length - 1; i++) {
          toKeyframes.push({ [prop]: value[i], offset: i / (value.length - 1) } as Keyframe);
        }
      }
    } else {
      fromKeyframes.push({ [prop]: computedStyle.getPropertyValue(prop) || '0', offset: 0 } as Keyframe);
      toKeyframes.push({ [prop]: value, offset: 1 } as Keyframe);
    }
  }

  return createAnimation(element, [...fromKeyframes, ...toKeyframes], options);
}

export function from(
  element: HTMLElement,
  keyframes: KeyframeOptions,
  options: AnimationOptions = {}
): AnimationInstance {
  const computedStyle = window.getComputedStyle(element);
  const fromKeyframes: Keyframe[] = [];
  const toKeyframes: Keyframe[] = [];

  for (const [prop, value] of Object.entries(keyframes)) {
    if (Array.isArray(value)) {
      fromKeyframes.push({ [prop]: value[0], offset: 0 } as Keyframe);
      toKeyframes.push({ [prop]: value[value.length - 1], offset: 1 } as Keyframe);
      if (value.length > 2) {
        for (let i = 1; i < value.length - 1; i++) {
          fromKeyframes.push({ [prop]: value[i], offset: i / (value.length - 1) } as Keyframe);
        }
      }
    } else {
      fromKeyframes.push({ [prop]: value, offset: 0 } as Keyframe);
      toKeyframes.push({ [prop]: computedStyle.getPropertyValue(prop) || '0', offset: 1 } as Keyframe);
    }
  }

  return createAnimation(element, [...fromKeyframes, ...toKeyframes], options);
}

export function fromTo(
  element: HTMLElement,
  fromKeyframes: KeyframeOptions,
  toKeyframes: KeyframeOptions,
  options: AnimationOptions = {}
): AnimationInstance {
  const fromFrames: Keyframe[] = [];
  const toFrames: Keyframe[] = [];

  const allProps = new Set([...Object.keys(fromKeyframes), ...Object.keys(toKeyframes)]);

  for (const prop of allProps) {
    const fromVal = fromKeyframes[prop];
    const toVal = toKeyframes[prop];

    if (fromVal !== undefined && toVal !== undefined) {
      if (Array.isArray(fromVal) && Array.isArray(toVal)) {
        const maxLen = Math.max(fromVal.length, toVal.length);
        for (let i = 0; i < maxLen; i++) {
          const offset = i / (maxLen - 1);
          fromFrames.push({ [prop]: fromVal[Math.min(i, fromVal.length - 1)], offset } as Keyframe);
          toFrames.push({ [prop]: toVal[Math.min(i, toVal.length - 1)], offset } as Keyframe);
        }
      } else if (Array.isArray(fromVal)) {
        for (let i = 0; i < fromVal.length; i++) {
          const offset = i / (fromVal.length - 1);
          fromFrames.push({ [prop]: fromVal[i], offset } as Keyframe);
        }
        toFrames.push({ [prop]: toVal, offset: 1 } as Keyframe);
      } else if (Array.isArray(toVal)) {
        fromFrames.push({ [prop]: fromVal, offset: 0 } as Keyframe);
        for (let i = 0; i < toVal.length; i++) {
          const offset = i / (toVal.length - 1);
          toFrames.push({ [prop]: toVal[i], offset } as Keyframe);
        }
      } else {
        fromFrames.push({ [prop]: fromVal, offset: 0 } as Keyframe);
        toFrames.push({ [prop]: toVal, offset: 1 } as Keyframe);
      }
    } else if (fromVal !== undefined) {
      fromFrames.push({ [prop]: fromVal, offset: 0 } as Keyframe);
      toFrames.push({ [prop]: fromVal, offset: 1 } as Keyframe);
    } else if (toVal !== undefined) {
      fromFrames.push({ [prop]: toVal, offset: 0 } as Keyframe);
      toFrames.push({ [prop]: toVal, offset: 1 } as Keyframe);
    }
  }

  return createAnimation(element, [...fromFrames, ...toFrames], options);
}

export function set(element: HTMLElement, properties: KeyframeOptions): void {
  for (const [prop, value] of Object.entries(properties)) {
    element.style.setProperty(prop, String(value));
  }
}

export function get(element: HTMLElement, property: string): string {
  return window.getComputedStyle(element).getPropertyValue(property);
}

export function killTweensOf(elements: HTMLElement | HTMLElement[]): void {
  const els = Array.isArray(elements) ? elements : [elements];
  for (const el of els) {
    el.getAnimations().forEach((anim) => anim.cancel());
  }
}

export interface TimelineInstance {
  animations: AnimationInstance[];
  play: () => void;
  pause: () => void;
  reverse: () => void;
  finish: () => void;
  kill: () => void;
  then: (callback: () => void) => TimelineInstance;
  add: (animation: AnimationInstance, position?: number | string) => TimelineInstance;
}

export function timeline(options: TimelineOptions = {}): TimelineInstance {
  const animations: AnimationInstance[] = [];
  let resolved = false;

  const instance: TimelineInstance = {
    animations,
    play: () => animations.forEach((a) => a.play()),
    pause: () => animations.forEach((a) => a.pause()),
    reverse: () => animations.forEach((a) => a.reverse()),
    finish: () => animations.forEach((a) => a.finish()),
    kill: () => animations.forEach((a) => a.cancel()),
    then: (callback) => {
      Promise.all(animations.map((a) => a.promise)).then(() => {
        if (!resolved) {
          resolved = true;
          callback();
        }
      });
      return instance;
    },
    add: (animation, position) => {
      animations.push(animation);
      if (typeof position === 'number' && position > 0) {
        animation.updateTiming({ delay: (animation.animation.effect?.getComputedTiming().delay ?? 0) + position });
      }
      return instance;
    },
  };

  return instance;
}

export function stagger(
  elements: HTMLElement[],
  keyframes: KeyframeOptions,
  options: AnimationOptions & { stagger?: number; from?: 'start' | 'center' | 'end' | number } = {}
): AnimationInstance[] {
  const { stagger = 100, from = 'start', ...animOptions } = options;
  const count = elements.length;

  return elements.map((el, index) => {
    let delay = animOptions.delay ?? 0;

    if (from === 'start') {
      delay += index * stagger;
    } else if (from === 'end') {
      delay += (count - 1 - index) * stagger;
    } else if (from === 'center') {
      const center = (count - 1) / 2;
      delay += Math.abs(index - center) * stagger;
    } else if (typeof from === 'number') {
      delay += Math.abs(index - from) * stagger;
    }

    return to(el, keyframes, { ...animOptions, delay });
  });
}

export function staggerFromTo(
  elements: HTMLElement[],
  fromKeyframes: KeyframeOptions,
  toKeyframes: KeyframeOptions,
  options: AnimationOptions & { stagger?: number; from?: 'start' | 'center' | 'end' | number } = {}
): AnimationInstance[] {
  const { stagger = 100, from = 'start', ...animOptions } = options;
  const count = elements.length;

  return elements.map((el, index) => {
    let delay = animOptions.delay ?? 0;

    if (from === 'start') {
      delay += index * stagger;
    } else if (from === 'end') {
      delay += (count - 1 - index) * stagger;
    } else if (from === 'center') {
      const center = (count - 1) / 2;
      delay += Math.abs(index - center) * stagger;
    } else if (typeof from === 'number') {
      delay += Math.abs(index - from) * stagger;
    }

    return fromTo(el, fromKeyframes, toKeyframes, { ...animOptions, delay });
  });
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function raf(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

export function frame(): Promise<number> {
  return new Promise((resolve) => requestAnimationFrame((time) => resolve(time)));
}

export const spring = (
  element: HTMLElement,
  property: string,
  targetValue: number | string,
  options: { stiffness?: number; damping?: number; mass?: number; velocity?: number } & AnimationOptions = {}
): Promise<void> => {
  const { stiffness = 100, damping = 10, mass = 1, velocity = 0, ...animOptions } = options;
  const currentValue = parseFloat(get(element, property)) || 0;
  const target = typeof targetValue === 'string' ? parseFloat(targetValue) : targetValue;

  return new Promise<void>((resolve) => {
    let current = currentValue;
    let currentVelocity = velocity;
    let animationFrame: number;

    const step = () => {
      const displacement = current - target;
      const springForce = -stiffness * displacement;
      const dampingForce = -damping * currentVelocity;
      const acceleration = (springForce + dampingForce) / mass;

      currentVelocity += acceleration * (16.67 / 1000);
      current += currentVelocity * (16.67 / 1000);

      element.style.setProperty(property, String(current));

      if (Math.abs(currentVelocity) < 0.01 && Math.abs(displacement) < 0.01) {
        element.style.setProperty(property, String(target));
        cancelAnimationFrame(animationFrame);
        resolve();
      } else {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);
  });
};

export function createTransition(
  element: HTMLElement,
  enterKeyframes: KeyframeOptions,
  leaveKeyframes: KeyframeOptions,
  options: AnimationOptions = {}
): { enter: () => AnimationInstance; leave: () => AnimationInstance } {
  return {
    enter: () => fromTo(element, leaveKeyframes, enterKeyframes, options),
    leave: () => fromTo(element, enterKeyframes, leaveKeyframes, options),
  };
}

export const fadeTransition = createTransition(
  { opacity: 0 } as any,
  { opacity: 1 } as any,
  { duration: 300, easing: Easing.dreamOut }
);

export const slideUpTransition = createTransition(
  { opacity: 0, transform: 'translateY(20px)' } as any,
  { opacity: 1, transform: 'translateY(0)' } as any,
  { duration: 400, easing: Easing.dreamOut }
);

export const slideDownTransition = createTransition(
  { opacity: 0, transform: 'translateY(-20px)' } as any,
  { opacity: 1, transform: 'translateY(0)' } as any,
  { duration: 400, easing: Easing.dreamOut }
);

export const slideLeftTransition = createTransition(
  { opacity: 0, transform: 'translateX(20px)' } as any,
  { opacity: 1, transform: 'translateX(0)' } as any,
  { duration: 400, easing: Easing.dreamOut }
);

export const slideRightTransition = createTransition(
  { opacity: 0, transform: 'translateX(-20px)' } as any,
  { opacity: 1, transform: 'translateX(0)' } as any,
  { duration: 400, easing: Easing.dreamOut }
);

export const scaleTransition = createTransition(
  { opacity: 0, transform: 'scale(0.95)' } as any,
  { opacity: 1, transform: 'scale(1)' } as any,
  { duration: 300, easing: Easing.dreamOut }
);

export const flipTransition = (
  element: HTMLElement,
  options: AnimationOptions = {}
): { enter: () => AnimationInstance; leave: () => AnimationInstance } => {
  return {
    enter: () =>
      fromTo(
        element,
        { opacity: 0, transform: 'rotateY(90deg) scale(0.9)' },
        { opacity: 1, transform: 'rotateY(0) scale(1)' },
        { duration: 500, easing: Easing.dreamOut, ...options }
      ),
    leave: () =>
      fromTo(
        element,
        { opacity: 1, transform: 'rotateY(0) scale(1)' },
        { opacity: 0, transform: 'rotateY(-90deg) scale(0.9)' },
        { duration: 500, easing: Easing.dreamIn, ...options }
      ),
  };
};