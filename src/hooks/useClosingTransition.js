import { useCallback, useEffect, useRef, useState } from 'react';

export const TRANSITION_DURATION_MS = 400;

/**
 * Gere estado de abertura/fecho com atraso para permitir animação de saída.
 */
export function useClosingTransition(durationMs = TRANSITION_DURATION_MS) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const timerRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const open = useCallback(() => {
    clearTimer();
    setIsClosing(false);
    setIsOpen(true);
  }, [clearTimer]);

  const close = useCallback(
    (onClosed) => {
      if (!isOpen || isClosing) {
        return;
      }
      setIsClosing(true);
      clearTimer();
      timerRef.current = setTimeout(() => {
        setIsOpen(false);
        setIsClosing(false);
        timerRef.current = null;
        onClosed?.();
      }, durationMs);
    },
    [clearTimer, durationMs, isClosing, isOpen]
  );

  const closeImmediately = useCallback(() => {
    clearTimer();
    setIsOpen(false);
    setIsClosing(false);
  }, [clearTimer]);

  return { isOpen, isClosing, open, close, closeImmediately };
}
