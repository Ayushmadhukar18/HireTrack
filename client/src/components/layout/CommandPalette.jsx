import { CornerDownLeft, Moon, Plus, Search, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';
import { useTheme } from '../../context/ThemeContext';
import { useUI } from '../../context/UIContext';
import { useApplicationsList } from '../../hooks/useApplications';
import { useDebounce } from '../../hooks/useDebounce';
import { cn } from '../../lib/cn';
import { CompanyAvatar, Kbd, StatusBadge } from '../ui/Badges';
import { NAV_ITEMS } from './Sidebar';

/** ⌘K launcher: jump to pages, run actions and search applications. */
export function CommandPalette() {
  const { paletteOpen, setPaletteOpen } = useUI();
  // The dialog unmounts when closed, so its search state starts fresh each time.
  return createPortal(
    <AnimatePresence>{paletteOpen && <PaletteDialog close={() => setPaletteOpen(false)} />}</AnimatePresence>,
    document.body,
  );
}

function PaletteDialog({ close }) {
  const { openCreate, openDetail } = useUI();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const debounced = useDebounce(query.trim(), 200);
  const { data, isFetching } = useApplicationsList(debounced ? { q: debounced, limit: 6 } : null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const actions = [
      { id: 'new', group: 'Actions', label: 'New application', icon: Plus, run: () => openCreate(), hint: 'N' },
      {
        id: 'theme',
        group: 'Actions',
        label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
        icon: theme === 'dark' ? Sun : Moon,
        run: toggleTheme,
      },
      ...NAV_ITEMS.map((n) => ({ id: n.to, group: 'Go to', label: n.label, icon: n.icon, run: () => navigate(n.to) })),
    ].filter((a) => !q || a.label.toLowerCase().includes(q));

    const results = debounced
      ? (data?.data ?? []).map((app) => ({ id: app.id, group: 'Applications', app, run: () => openDetail(app.id) }))
      : [];
    return [...results, ...actions];
  }, [query, debounced, data, theme, toggleTheme, navigate, openCreate, openDetail]);

  const active = Math.min(selected, Math.max(items.length - 1, 0));
  const setActive = setSelected;

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % Math.max(items.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + items.length) % Math.max(items.length, 1));
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault();
      items[active].run();
      close();
    } else if (e.key === 'Escape') {
      close();
    }
  };

  let lastGroup = null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]">
      <motion.div
        className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="card relative w-full max-w-xl overflow-hidden shadow-2xl dark:bg-zinc-900"
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.15 }}
      >
        <div className="flex items-center gap-3 border-b border-zinc-100 px-4 dark:border-white/5">
          <Search className={cn('size-4 text-zinc-400', isFetching && 'animate-pulse text-brand-500')} />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search applications or type a command…"
            className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
          />
          <Kbd>Esc</Kbd>
        </div>
        <ul id="palette-list" role="listbox" className="max-h-[52vh] overflow-y-auto p-2 scrollbar-thin">
          {items.length === 0 && (
            <li className="px-3 py-10 text-center text-sm text-muted">No results for “{query}”</li>
          )}
          {items.map((item, index) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return (
              <li key={item.id} role="presentation">
                {header && (
                  <div className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {header}
                  </div>
                )}
                <div
                  id={`palette-${item.id}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseMove={() => setActive(index)}
                  onClick={() => {
                    item.run();
                    close();
                  }}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                    index === active ? 'bg-zinc-100 dark:bg-white/[0.06]' : '',
                  )}
                >
                  {item.app ? (
                    <>
                      <CompanyAvatar name={item.app.company} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{item.app.position}</div>
                        <div className="truncate text-xs text-muted">{item.app.company}</div>
                      </div>
                      <StatusBadge status={item.app.status} />
                    </>
                  ) : (
                    <>
                      <item.icon className="size-4 text-zinc-400" />
                      <span className="flex-1">{item.label}</span>
                      {item.hint && <Kbd>{item.hint}</Kbd>}
                    </>
                  )}
                  {index === active && <CornerDownLeft className="size-3.5 text-zinc-400" />}
                </div>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </div>
  );
}
