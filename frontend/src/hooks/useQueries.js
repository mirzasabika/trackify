import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionAPI, budgetAPI, analyticsAPI } from '../api/services';
import toast from 'react-hot-toast';

// ─── Transaction Hooks ──────────────────────────────────────
export function useTransactions(params = {}) {
  return useQuery({
    queryKey: ['transactions', params],
    queryFn:  () => transactionAPI.getAll(params).then(r => r.data),
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => transactionAPI.create(data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      qc.invalidateQueries({ queryKey: ['budget'] });
      toast.success('Transaction added!');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to add'),
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => transactionAPI.update(id, data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      toast.success('Transaction updated!');
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => transactionAPI.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      qc.invalidateQueries({ queryKey: ['budget'] });
      toast.success('Transaction deleted');
    },
  });
}

// ─── Budget Hooks ───────────────────────────────────────────
export function useBudget() {
  return useQuery({
    queryKey: ['budget'],
    queryFn:  () => budgetAPI.get().then(r => r.data.data),
  });
}

export function useSetBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => budgetAPI.set(data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['budget'] });
      toast.success('Budget saved!');
    },
  });
}

// ─── Analytics Hooks ────────────────────────────────────────
export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn:  () => analyticsAPI.summary().then(r => r.data.data),
    staleTime: 1000 * 60 * 2,
  });
}

export function useMonthlyAnalytics(months = 6) {
  return useQuery({
    queryKey: ['analytics', 'monthly', months],
    queryFn:  () => analyticsAPI.monthly(months).then(r => r.data.data),
  });
}

export function useCategoryAnalytics(params) {
  return useQuery({
    queryKey: ['analytics', 'categories', params],
    queryFn:  () => analyticsAPI.categories(params).then(r => r.data.data),
  });
}
