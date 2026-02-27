import { Plus, TrendingUp, Wallet, PiggyBank, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBudgets } from "../hooks/useQueries";
import type { Budget } from "../backend.d";
import { formatCurrency, getSpendingPercent } from "../utils/format";

interface DashboardProps {
  onSelectBudget: (id: bigint) => void;
  onCreateBudget: () => void;
}

function BudgetCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <Skeleton className="h-8 w-24" />
    </div>
  );
}

function BudgetCard({
  budget,
  onClick,
}: {
  budget: Budget;
  onClick: () => void;
}) {
  const totalCents = budget.totalAmount;
  const totalAllocated = budget.allocations.reduce(
    (sum, a) => sum + a.amount,
    0n
  );
  const allocationPct = getSpendingPercent(totalAllocated, totalCents);

  const categoryCount = budget.allocations.length;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left bg-card border border-border rounded-2xl p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-card-foreground truncate group-hover:text-primary transition-colors">
            {budget.name}
          </h3>
          {budget.description && (
            <p className="text-muted-foreground text-sm mt-0.5 line-clamp-1">
              {budget.description}
            </p>
          )}
        </div>
        <div className="ml-3 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5 text-primary" />
        </div>
      </div>

      {/* Total amount */}
      <div className="mb-4">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
          Total Budget
        </p>
        <p className="text-2xl font-bold font-mono text-card-foreground tabular-nums">
          {formatCurrency(totalCents, budget.currency)}
        </p>
      </div>

      {/* Allocation bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>Allocated</span>
          <span className="font-mono">{allocationPct.toFixed(0)}%</span>
        </div>
        <div className="progress-track h-2">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${allocationPct}%`,
              background:
                allocationPct >= 90
                  ? "oklch(var(--danger))"
                  : allocationPct >= 70
                  ? "oklch(var(--warning))"
                  : "oklch(var(--success))",
            }}
          />
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {categoryCount === 0
            ? "No categories"
            : `${categoryCount} categor${categoryCount === 1 ? "y" : "ies"}`}
        </span>
        <span className="text-xs font-medium text-primary group-hover:underline">
          View details →
        </span>
      </div>
    </button>
  );
}

function EmptyState({ onCreateBudget }: { onCreateBudget: () => void }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center animate-fade-slide-in">
      <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        <PiggyBank className="w-10 h-10 text-primary" />
      </div>
      <h3 className="text-xl font-bold text-foreground mb-2">No budgets yet</h3>
      <p className="text-muted-foreground text-sm max-w-xs mb-6">
        Create your first budget to start tracking income and expenses.
      </p>
      <Button onClick={onCreateBudget} className="gap-2">
        <Plus className="w-4 h-4" />
        Create your first budget
      </Button>
    </div>
  );
}

export function Dashboard({ onSelectBudget, onCreateBudget }: DashboardProps) {
  const { data: budgets, isLoading, isError } = useGetBudgets();

  // Quick summary stats across all budgets
  const totalBudget = budgets?.reduce((sum, b) => sum + b.totalAmount, 0n) ?? 0n;
  const totalAllocated = budgets?.reduce(
    (sum, b) => sum + b.allocations.reduce((s, a) => s + a.amount, 0n),
    0n
  ) ?? 0n;

  // If all budgets share one currency, use it for summary display; otherwise show plain numbers
  const uniqueCurrencies = budgets
    ? [...new Set(budgets.map((b) => b.currency).filter(Boolean))]
    : [];
  const sharedCurrency = uniqueCurrencies.length === 1 ? uniqueCurrencies[0] : null;

  return (
    <div className="animate-fade-slide-in">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My Budgets
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your budget plans
          </p>
        </div>
        <Button onClick={onCreateBudget} className="gap-2 hidden sm:flex">
          <Plus className="w-4 h-4" />
          New Budget
        </Button>
      </div>

      {/* Summary bar */}
      {!isLoading && budgets && budgets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-xl border border-border p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Total Budgeted
              </p>
            </div>
            <p className="text-2xl font-bold font-mono text-foreground tabular-nums">
              {sharedCurrency
                ? formatCurrency(totalBudget, sharedCurrency)
                : `${(Number(totalBudget) / 100).toFixed(2)}`}
            </p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Total Allocated
              </p>
            </div>
            <p className="text-2xl font-bold font-mono text-foreground tabular-nums">
              {sharedCurrency
                ? formatCurrency(totalAllocated, sharedCurrency)
                : `${(Number(totalAllocated) / 100).toFixed(2)}`}
            </p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 shadow-xs col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-1">
              <PiggyBank className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Budgets
              </p>
            </div>
            <p className="text-2xl font-bold font-mono text-foreground tabular-nums">
              {budgets.length}
            </p>
          </div>
        </div>
      )}

      {/* Budgets grid */}
      {isError ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertCircle className="w-10 h-10 text-destructive mb-3" />
          <p className="text-foreground font-semibold">Failed to load budgets</p>
          <p className="text-muted-foreground text-sm mt-1">
            Please try again later
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {isLoading ? (
            <>
              <BudgetCardSkeleton />
              <BudgetCardSkeleton />
              <BudgetCardSkeleton />
            </>
          ) : budgets && budgets.length > 0 ? (
            budgets.map((budget) => (
              <div key={budget.id.toString()} className="animate-fade-slide-in">
                <BudgetCard
                  budget={budget}
                  onClick={() => onSelectBudget(budget.id)}
                />
              </div>
            ))
          ) : (
            <EmptyState onCreateBudget={onCreateBudget} />
          )}
        </div>
      )}

      {/* Mobile FAB */}
      <div className="sm:hidden fixed bottom-6 right-6 z-30">
        <Button
          onClick={onCreateBudget}
          size="lg"
          className="rounded-full w-14 h-14 shadow-stat"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}
