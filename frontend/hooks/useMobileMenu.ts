import { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { haptic, lockBodyScroll, unlockBodyScroll } from '@/utils/mobile';

export function useMobileMenu() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const close = useCallback(() => {
    setOpen(false);
    haptic(5);
  }, []);

  const openMenu = useCallback(() => {
    setOpen(true);
    haptic(10);
  }, []);

  const toggle = useCallback(() => {
    setOpen((v) => {
      const next = !v;
      haptic(next ? 10 : 5);
      return next;
    });
  }, []);

  useEffect(() => {
    if (open) lockBodyScroll();
    else unlockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);

  useEffect(() => {
    if (open) setOpen(false);
  }, [location.pathname]);

  return { open, setOpen, close, openMenu, toggle };
}
