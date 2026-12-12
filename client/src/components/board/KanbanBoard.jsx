import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useRef, useState } from 'react';
import { useMoveApplication } from '../../hooks/useApplications';
import { STATUSES } from '../../lib/constants';
import { CardBody } from './KanbanCard';
import { KanbanColumn } from './KanbanColumn';

// Auto-scroll only the board's own scroller, never the page itself (it would shift the whole layout sideways).
const autoScroll = { canScroll: (element) => element !== document.scrollingElement };

const dropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.4' } } }),
};

/**
 * Drag-and-drop board. While dragging, cards move inside local state so the UI
 * responds instantly; on drop a single API call persists the new stage and position.
 */
export function KanbanBoard({ columns, onOpen, onAdd }) {
  const [items, setItems] = useState(columns);
  const [activeId, setActiveId] = useState(null);
  const origin = useRef(null);
  const move = useMoveApplication();

  // Accept fresh server data whenever we are not mid-drag (state derived during render).
  const [syncedColumns, setSyncedColumns] = useState(columns);
  if (columns !== syncedColumns && !activeId) {
    setSyncedColumns(columns);
    setItems(columns);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const findContainer = (id) =>
    id in items ? id : Object.keys(items).find((key) => items[key].some((c) => c.id === id));
  const activeCard = activeId
    ? Object.values(items)
        .flat()
        .find((c) => c.id === activeId)
    : null;

  const handleDragStart = ({ active }) => {
    const container = findContainer(active.id);
    origin.current = { container, index: items[container].findIndex((c) => c.id === active.id) };
    setActiveId(active.id);
  };

  const handleDragOver = ({ active, over }) => {
    if (!over) return;
    const from = findContainer(active.id);
    const to = findContainer(over.id);
    if (!from || !to || from === to) return;

    setItems((prev) => {
      const fromCards = prev[from];
      const toCards = prev[to];
      const card = fromCards.find((c) => c.id === active.id);
      const overIndex = toCards.findIndex((c) => c.id === over.id);
      const isBelow =
        over.rect &&
        active.rect.current.translated &&
        active.rect.current.translated.top > over.rect.top + over.rect.height / 2;
      const index = overIndex >= 0 ? overIndex + (isBelow ? 1 : 0) : toCards.length;

      return {
        ...prev,
        [from]: fromCards.filter((c) => c.id !== active.id),
        [to]: [...toCards.slice(0, index), { ...card, status: to }, ...toCards.slice(index)],
      };
    });
  };

  const handleDragEnd = ({ active, over }) => {
    const start = origin.current;
    setActiveId(null);
    origin.current = null;
    if (!over || !start) {
      setItems(columns);
      return;
    }

    const container = findContainer(active.id);
    let cards = items[container];
    const oldIndex = cards.findIndex((c) => c.id === active.id);
    const overIndex = cards.findIndex((c) => c.id === over.id);
    if (overIndex >= 0 && overIndex !== oldIndex) {
      cards = arrayMove(cards, oldIndex, overIndex);
      setItems((prev) => ({ ...prev, [container]: cards }));
    }
    const index = cards.findIndex((c) => c.id === active.id);

    if (container !== start.container || index !== start.index) {
      move.mutate({ id: active.id, status: container, index });
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      autoScroll={autoScroll}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        setActiveId(null);
        setItems(columns);
      }}
    >
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 scrollbar-thin sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {STATUSES.map((stage) => (
          <KanbanColumn
            key={stage.value}
            stage={stage}
            cards={items[stage.value] ?? []}
            onOpen={onOpen}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={dropAnimation}>
        {activeCard ? <CardBody app={activeCard} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
