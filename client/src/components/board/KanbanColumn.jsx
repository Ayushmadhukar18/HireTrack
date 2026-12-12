import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { cn } from '../../lib/cn';
import { KanbanCard } from './KanbanCard';

export function KanbanColumn({ stage, cards, onOpen, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.value });
  const Icon = stage.icon;

  return (
    <section className="flex min-w-[280px] flex-1 flex-col" aria-label={`${stage.label} column`}>
      <header className="mb-3 flex items-center gap-2 px-1">
        <span className={cn('flex size-6 items-center justify-center rounded-lg text-white shadow-sm', stage.dot)}>
          <Icon className="size-3.5" />
        </span>
        <h2 className="text-sm font-semibold">{stage.label}</h2>
        <span className="rounded-full bg-zinc-200/70 px-2 py-px text-xs font-medium tabular-nums text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
          {cards.length}
        </span>
        <button
          onClick={() => onAdd(stage.value)}
          className="ml-auto rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
          aria-label={`Add application to ${stage.label}`}
        >
          <Plus className="size-4" />
        </button>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-[calc(100dvh-260px)] flex-1 flex-col gap-2.5 rounded-2xl border border-transparent bg-zinc-100/70 p-2 transition-colors dark:bg-white/[0.025]',
          isOver && 'border-dashed border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/[0.06]',
        )}
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((app) => (
            <KanbanCard key={app.id} app={app} onOpen={onOpen} />
          ))}
        </SortableContext>
        {cards.length === 0 && (
          <button
            onClick={() => onAdd(stage.value)}
            className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-xs text-zinc-400 transition hover:border-zinc-400 hover:text-zinc-600 dark:border-white/10 dark:hover:border-white/20 dark:hover:text-zinc-300"
          >
            <Plus className="size-4" />
            Drop a card here or add one
          </button>
        )}
      </div>
    </section>
  );
}
