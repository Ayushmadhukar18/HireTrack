import { SquareKanban } from 'lucide-react';
import { useState } from 'react';
import { ChipGroup, SearchInput } from '../components/applications/FilterBar';
import { KanbanBoard } from '../components/board/KanbanBoard';
import { PageHeader } from '../components/layout/AppLayout';
import { Kbd } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { useUI } from '../context/UIContext';
import { useBoard } from '../hooks/useApplications';
import { useDebounce } from '../hooks/useDebounce';
import { PRIORITIES, STATUSES, WORK_TYPES } from '../lib/constants';

function BoardSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {STATUSES.map((s) => (
        <div key={s.value} className="w-[300px] shrink-0 space-y-3">
          <Skeleton className="h-6 w-32" />
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function BoardPage() {
  const { openCreate, openDetail } = useUI();
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState([]);
  const [workType, setWorkType] = useState([]);
  const q = useDebounce(search.trim());
  const { data: columns, isLoading, error, refetch } = useBoard({ q, priority, workType });

  const total = columns ? Object.values(columns).reduce((n, c) => n + c.length, 0) : 0;
  const filtering = Boolean(q || priority.length || workType.length);

  return (
    <>
      <PageHeader
        title="Board"
        description={
          <>
            Drag cards between stages to update them. Press <Kbd>N</Kbd> to add a new one.
          </>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <SearchInput value={search} onChange={setSearch} />
        <ChipGroup label="Priority" options={PRIORITIES} value={priority} onChange={setPriority} />
        <ChipGroup label="Work type" options={WORK_TYPES} value={workType} onChange={setWorkType} />
        {filtering && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setPriority([]);
              setWorkType([]);
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {isLoading ? (
        <BoardSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : total === 0 && !filtering ? (
        <div className="card">
          <EmptyState
            icon={SquareKanban}
            title="Your board is empty"
            description="Add the first role you're interested in and watch it move from wishlist to offer."
            action={<Button onClick={() => openCreate()}>Add your first application</Button>}
          />
        </div>
      ) : (
        <KanbanBoard columns={columns} onOpen={openDetail} onAdd={(status) => openCreate({ status })} />
      )}
    </>
  );
}
