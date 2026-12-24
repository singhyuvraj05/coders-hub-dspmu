import { useEffect, useRef, type RefObject } from 'react';

interface UseAccessibleDialogOptions {
  isOpen: boolean;
  onClose: () => void;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function useAccessibleDialog({
  isOpen,
  onClose,
  containerRef,
  initialFocusRef,
  onArrowLeft,
  onArrowRight,
}: UseAccessibleDialogOptions) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    }

    if (!isOpen && wasOpenRef.current) {
      const targetToRestore = previousFocusRef.current;
      previousFocusRef.current = null;
      if (targetToRestore && targetToRestore.isConnected) {
        requestAnimationFrame(() => targetToRestore.focus());
      }
    }

    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current && previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Isolate background document tree from pointer, keyboard, and screen-reader browse mode
    // while portal-rendered dialogs are mounted directly under document.body.
    const appRoot = document.getElementById('root');
    const shouldIsolateRoot = Boolean(
      appRoot && containerRef.current && !appRoot.contains(containerRef.current)
    );
    const hadInert = appRoot?.hasAttribute('inert') ?? false;
    const prevAriaHidden = appRoot?.getAttribute('aria-hidden') ?? null;

    if (shouldIsolateRoot && appRoot) {
      appRoot.setAttribute('inert', '');
      appRoot.setAttribute('aria-hidden', 'true');
    }

    const focusTimer = requestAnimationFrame(() => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
        return;
      }
      const container = containerRef.current;
      if (!container) return;
      const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0]?.focus();
      } else {
        container.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft' && onArrowLeft) {
        event.preventDefault();
        onArrowLeft();
        return;
      }

      if (event.key === 'ArrowRight' && onArrowRight) {
        event.preventDefault();
        onArrowRight();
        return;
      }

      if (event.key === 'Tab') {
        const container = containerRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          event.preventDefault();
          container.focus();
          return;
        }

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !container.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !container.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      if (shouldIsolateRoot && appRoot) {
        if (!hadInert) appRoot.removeAttribute('inert');
        if (prevAriaHidden === null) {
          appRoot.removeAttribute('aria-hidden');
        } else {
          appRoot.setAttribute('aria-hidden', prevAriaHidden);
        }
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, containerRef, initialFocusRef, onArrowLeft, onArrowRight]);
}
