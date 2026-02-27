import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type {
  Budget,
  BudgetId,
  Transaction,
  TransactionId,
  Allocation,
  BudgetSummary,
  Variant_expense_income,
  Category,
} from "../backend.d";

// ── Budget queries ──────────────────────────────────────────────────────────

export function useGetBudgets() {
  const { actor, isFetching } = useActor();
  return useQuery<Budget[]>({
    queryKey: ["budgets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBudgets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBudget(id: BudgetId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Budget>({
    queryKey: ["budget", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) throw new Error("No actor or id");
      return actor.getBudget(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetBudgetSummary(budgetId: BudgetId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<BudgetSummary>({
    queryKey: ["budgetSummary", budgetId?.toString()],
    queryFn: async () => {
      if (!actor || budgetId === null) throw new Error("No actor or budgetId");
      return actor.getBudgetSummary(budgetId);
    },
    enabled: !!actor && !isFetching && budgetId !== null,
  });
}

export function useGetTransactionsByBudget(budgetId: BudgetId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Transaction[]>({
    queryKey: ["transactions", budgetId?.toString()],
    queryFn: async () => {
      if (!actor || budgetId === null) return [];
      return actor.getTransactionsByBudget(budgetId);
    },
    enabled: !!actor && !isFetching && budgetId !== null,
  });
}

// ── Budget mutations ────────────────────────────────────────────────────────

export function useCreateBudget() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
      totalAmount,
      allocations,
      currency,
    }: {
      name: string;
      description: string;
      totalAmount: bigint;
      allocations: Allocation[];
      currency: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createBudget(name, description, totalAmount, allocations, currency);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });
}

export function useUpdateBudget() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      description,
      totalAmount,
      allocations,
      currency,
    }: {
      id: BudgetId;
      name: string;
      description: string;
      totalAmount: bigint;
      allocations: Allocation[];
      currency: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateBudget(id, name, description, totalAmount, allocations, currency);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["budget", variables.id.toString()] });
      queryClient.invalidateQueries({ queryKey: ["budgetSummary", variables.id.toString()] });
    },
  });
}

export function useDeleteBudget() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: BudgetId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteBudget(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });
}

// ── Transaction mutations ───────────────────────────────────────────────────

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      budgetId,
      description,
      amount,
      category,
      transactionType,
      timestamp,
    }: {
      budgetId: BudgetId;
      description: string;
      amount: bigint;
      category: Category;
      transactionType: Variant_expense_income;
      timestamp: bigint;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addTransaction(budgetId, description, amount, category, transactionType, timestamp);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["transactions", variables.budgetId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["budgetSummary", variables.budgetId.toString()] });
    },
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, budgetId }: { id: TransactionId; budgetId: BudgetId }) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteTransaction(id);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["transactions", variables.budgetId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["budgetSummary", variables.budgetId.toString()] });
    },
  });
}
