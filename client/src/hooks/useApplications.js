import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { applicationsApi, statsApi } from '../api/endpoints';

export const queryKeys = {
  all: ['applications'],
  list: (params) => ['applications', 'list', params],
  board: (params) => ['applications', 'board', params],
  detail: (id) => ['applications', 'detail', id],
  reminders: ['reminders'],
  stats: ['stats'],
};

/** Everything derived from applications must refresh after a write. */
function useInvalidateAll() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.reminders }),
      queryClient.invalidateQueries({ queryKey: queryKeys.stats }),
    ]);
}

export const useApplicationsList = (params) =>
  useQuery({
    queryKey: queryKeys.list(params),
    queryFn: () => applicationsApi.list(params),
    placeholderData: keepPreviousData,
    enabled: params != null,
  });

export const useBoard = (params) =>
  useQuery({
    queryKey: queryKeys.board(params),
    queryFn: () => applicationsApi.board(params),
    placeholderData: keepPreviousData,
  });

export const useApplication = (id) =>
  useQuery({ queryKey: queryKeys.detail(id), queryFn: () => applicationsApi.get(id), enabled: Boolean(id) });

export const useReminders = (days = 14) =>
  useQuery({ queryKey: [...queryKeys.reminders, days], queryFn: () => applicationsApi.reminders(days) });

export const useStats = () => useQuery({ queryKey: queryKeys.stats, queryFn: statsApi.get });

export function useCreateApplication() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: applicationsApi.create,
    onSuccess: (app) => {
      toast.success(`Added ${app.company}`, { description: app.position });
      return invalidate();
    },
  });
}

export function useUpdateApplication() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, data }) => applicationsApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteApplication() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (app) => applicationsApi.remove(app.id),
    onSuccess: (_res, app) => {
      toast.success(`Deleted ${app.company}`);
      return invalidate();
    },
    onError: (err) => toast.error(err.message),
  });
}

/** Moves `card` to `index` in `status`, returning new board columns. Pure, so it is easy to test. */
export function moveCard(columns, cardId, status, index) {
  let card;
  const next = Object.fromEntries(
    Object.entries(columns).map(([key, cards]) => [
      key,
      cards.filter((c) => {
        if (c.id === cardId) card = c;
        return c.id !== cardId;
      }),
    ]),
  );
  if (!card) return columns;
  const target = [...(next[status] ?? [])];
  target.splice(Math.min(index, target.length), 0, { ...card, status });
  next[status] = target;
  return next;
}

/** Drag-and-drop move with an optimistic update that rolls back on failure. */
export function useMoveApplication() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateAll();

  return useMutation({
    mutationFn: ({ id, status, index }) => applicationsApi.move(id, { status, index }),
    onMutate: async ({ id, status, index }) => {
      const boardKey = ['applications', 'board'];
      await queryClient.cancelQueries({ queryKey: boardKey });
      const snapshot = queryClient.getQueriesData({ queryKey: boardKey });
      queryClient.setQueriesData({ queryKey: boardKey }, (columns) =>
        columns ? moveCard(columns, id, status, index) : columns,
      );
      return { snapshot };
    },
    onError: (err, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error('Could not move the card', { description: err.message });
    },
    onSettled: invalidate,
  });
}
