import { useEffect } from 'react';

const isTyping = (el) => el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

/**
 * Runs `handler` for a key combo like "mod+k" or "n". Plain keys are ignored while
 * the user is typing in a field; "mod" means Cmd on macOS and Ctrl elsewhere.
 */
export function useHotkey(combo, handler, { enabled = true } = {}) {
  useEffect(() => {
    if (!enabled) return undefined;
    const parts = combo.toLowerCase().split('+');
    const key = parts.at(-1);
    const needsMod = parts.includes('mod');

    const onKeyDown = (event) => {
      if (event.key?.toLowerCase() !== key) return;
      const mod = event.metaKey || event.ctrlKey;
      if (needsMod !== mod) return;
      if (!needsMod && (isTyping(event.target) || event.altKey)) return;
      event.preventDefault();
      handler(event);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [combo, handler, enabled]);
}
