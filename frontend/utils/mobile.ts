export const isTouchDevice = () => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

export const supportsVibrate = () => typeof navigator !== 'undefined' && 'vibrate' in navigator;

export const haptic = (pattern: number | number[] = 10) => {
  if (supportsVibrate()) navigator.vibrate(pattern);
};

let scrollLocked = false;

export const lockBodyScroll = () => {
  if (typeof document === 'undefined' || scrollLocked) return;
  const { body } = document;
  const scrollBarCompensation = window.innerWidth - document.documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (scrollBarCompensation > 0) body.style.paddingRight = `${scrollBarCompensation}px`;
  scrollLocked = true;
};

export const unlockBodyScroll = () => {
  if (typeof document === 'undefined' || !scrollLocked) return;
  const { body } = document;
  body.style.overflow = '';
  body.style.paddingRight = '';
  scrollLocked = false;
};

export const passiveOptions: AddEventListenerOptions = { passive: true };
