import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * App-wide UI state: which modal/drawer is open. Lets any component (topbar,
 * command palette, board column, keyboard shortcut) open the same dialogs.
 */
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [form, setForm] = useState(null); // { mode: 'create', defaults } | { mode: 'edit', application }
  const [detailId, setDetailId] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openCreate = useCallback((defaults = {}) => setForm({ mode: 'create', defaults }), []);
  const openEdit = useCallback((application) => setForm({ mode: 'edit', application }), []);
  const closeForm = useCallback(() => setForm(null), []);
  const openDetail = useCallback((id) => setDetailId(id), []);
  const closeDetail = useCallback(() => setDetailId(null), []);

  const value = useMemo(
    () => ({ form, openCreate, openEdit, closeForm, detailId, openDetail, closeDetail, paletteOpen, setPaletteOpen }),
    [form, openCreate, openEdit, closeForm, detailId, openDetail, closeDetail, paletteOpen],
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside <UIProvider>');
  return ctx;
}
