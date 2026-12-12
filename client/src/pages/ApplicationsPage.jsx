import { ChevronLeft, ChevronRight, Download, List } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { applicationsApi } from '../api/endpoints';
import { ChipGroup, SearchInput } from '../components/applications/FilterBar';
import { PageHeader } from '../components/layout/AppLayout';
import { CompanyAvatar, PriorityIndicator, StatusBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback';
import { Select } from '../components/ui/Field';
import { useUI } from '../context/UIContext';
import { useApplicationsList } from '../hooks/useApplications';
import { useDebounce } from '../hooks/useDebounce';
import { SOURCES, STATUSES, WORK_TYPES, labelOf } from '../lib/constants';
import { formatDate, formatSalary, isOverdue, relativeDay } from '../lib/format';

const SORTS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: '-appliedAt', label: 'Recently applied' },
  { value: '-updatedAt', label: 'Recently updated' },
  { value: 'company', label: 'Company A–Z' },
  { value: 'followUpAt', label: 'Follow-up date' },
];

const PAGE_SIZE = 10;

async function downloadCsv() {
  try {
    const blob = await applicationsApi.exportCsv();
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `hiretrack-${new Date().toISOString().slice(0, 10)}.csv`,
    });
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export ready');
  } catch (err) {
    toast.error('Export failed', { description: err.message });
  }
}

export default function ApplicationsPage() {
  const { openDetail, openCreate } = useUI();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState([]);
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const q = useDebounce(search.trim());

  const { data, isLoading, isFetching, error, refetch } = useApplicationsList({
    q,
    status,
    sort,
    page,
    limit: PAGE_SIZE,
  });
  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Applications"
        description={
          pagination
            ? `${pagination.total} application${pagination.total === 1 ? '' : 's'} found`
            : 'All your applications in one list'
        }
        actions={
          <Button variant="secondary" onClick={downloadCsv}>
            <Download className="size-4" /> Export CSV
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={search} onChange={resetPage(setSearch)} />
        <ChipGroup label="Stage" options={STATUSES} value={status} onChange={resetPage(setStatus)} />
        <Select
          value={sort}
          onChange={(e) => resetPage(setSort)(e.target.value)}
          options={SORTS}
          aria-label="Sort by"
          className="h-9 w-auto sm:ml-auto"
        />
      </div>

      <div className="card overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={List}
            title={q || status.length ? 'No matches' : 'No applications yet'}
            description={
              q || status.length
                ? 'Try a different search or clear the filters.'
                : 'Applications you add will show up here.'
            }
            action={!q && !status.length && <Button onClick={() => openCreate()}>Add application</Button>}
          />
        ) : (
          <div className={`overflow-x-auto transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-zinc-100 bg-zinc-50/60 text-left text-[11px] uppercase tracking-wider text-zinc-400 dark:border-white/5 dark:bg-white/[0.02]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-3 py-3 font-semibold">Stage</th>
                  <th className="px-3 py-3 font-semibold">Location</th>
                  <th className="px-3 py-3 font-semibold">Salary</th>
                  <th className="px-3 py-3 font-semibold">Source</th>
                  <th className="px-3 py-3 font-semibold">Applied</th>
                  <th className="px-3 py-3 font-semibold">Follow-up</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
                {rows.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => openDetail(app.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openDetail(app.id)}
                    tabIndex={0}
                    className="cursor-pointer transition hover:bg-zinc-50 focus:bg-zinc-50 focus:outline-none dark:hover:bg-white/[0.03] dark:focus:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <CompanyAvatar name={app.company} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{app.position}</div>
                          <div className="truncate text-xs text-muted">{app.company}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-3 py-3 text-muted">
                      {app.location || '—'}
                      {app.location.toLowerCase() !== app.workType && (
                        <div className="text-[11px]">{labelOf(WORK_TYPES, app.workType)}</div>
                      )}
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {formatSalary(app.salaryMin, app.salaryMax, app.currency) ?? (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-muted">{labelOf(SOURCES, app.source)}</td>
                    <td className="px-3 py-3 tabular-nums text-muted">{formatDate(app.appliedAt, 'MMM d')}</td>
                    <td className="px-3 py-3">
                      {app.followUpAt && app.status !== 'rejected' ? (
                        <span
                          className={
                            isOverdue(app.followUpAt)
                              ? 'font-medium text-rose-600 dark:text-rose-400'
                              : 'text-zinc-700 dark:text-zinc-300'
                          }
                        >
                          {relativeDay(app.followUpAt)}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <PriorityIndicator priority={app.priority} showLabel />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.total > 0 && (
          <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-3 text-sm dark:border-white/5">
            <span className="text-muted">
              Page {pagination.page} of {pagination.pages}
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="size-4" /> Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
