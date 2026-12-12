import { Menu, Moon, Plus, Search, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useTheme } from '../../context/ThemeContext';
import { useUI } from '../../context/UIContext';
import { useHotkey } from '../../hooks/useHotkey';
import { ApplicationDrawer } from '../applications/ApplicationDrawer';
import { ApplicationFormModal } from '../applications/ApplicationFormModal';
import { Kbd } from '../ui/Badges';
import { Button } from '../ui/Button';
import { CommandPalette } from './CommandPalette';
import { Logo } from './Logo';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const { openCreate, setPaletteOpen } = useUI();
  const [mobileNav, setMobileNav] = useState(false);
  const location = useLocation();

  useHotkey(
    'mod+k',
    useCallback(() => setPaletteOpen((o) => !o), [setPaletteOpen]),
  );
  useHotkey(
    'n',
    useCallback(() => openCreate(), [openCreate]),
  );

  return (
    <div className="min-h-dvh overflow-x-clip lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-zinc-200/70 bg-zinc-50/80 backdrop-blur lg:block dark:border-white/5 dark:bg-zinc-950/80">
        <Sidebar />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileNav && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNav(false)}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72 bg-zinc-50 shadow-2xl dark:bg-zinc-950"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <button
                className="absolute right-3 top-4 rounded-lg p-2 text-zinc-500"
                onClick={() => setMobileNav(false)}
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
              <Sidebar onNavigate={() => setMobileNav(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-zinc-200/70 bg-zinc-50/75 px-4 backdrop-blur-xl sm:px-6 dark:border-white/5 dark:bg-zinc-950/75">
        <button
          className="rounded-lg p-2 text-zinc-500 lg:hidden"
          onClick={() => setMobileNav(true)}
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <Logo withText={false} className="lg:hidden" />

        <button
          onClick={() => setPaletteOpen(true)}
          aria-label="Search or jump to"
          className="group flex h-9 min-w-0 flex-1 items-center gap-2.5 sm:max-w-sm rounded-xl bg-white px-3 text-sm text-zinc-400 shadow-sm ring-1 ring-zinc-200 transition hover:ring-zinc-300 dark:bg-white/[0.04] dark:ring-white/10 dark:hover:ring-white/20"
        >
          <Search className="size-4" />
          <span className="flex-1 truncate text-left">Search or jump to…</span>
          <span className="hidden items-center gap-1 sm:flex">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {theme === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
              </motion.span>
            </AnimatePresence>
          </Button>
          <span className="hidden sm:block">
            <Button onClick={() => openCreate()}>
              <Plus className="size-4" /> New application
            </Button>
          </span>
          <span className="sm:hidden">
            <Button onClick={() => openCreate()} size="icon" aria-label="New application">
              <Plus className="size-4" />
            </Button>
          </span>
        </div>
      </header>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </motion.div>
      </main>

      <ApplicationFormModal />
      <ApplicationDrawer />
      <CommandPalette />
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
