import { useState } from "react";
import {
  ChevronLeft,
  Plus,
  Edit3,
  Trash2,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  AlertCircle,
  Receipt,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  useGetBudget,
  useGetBudgetSummary,
  useGetTransactionsByBudget,
  useDeleteBudget,
  useDeleteTransaction,
} from "../hooks/useQueries";
import { AddTransactionModal } from "./AddTransactionModal";
import {
  formatCurrency,
  formatTimestamp,
  getSpendingLevel,
  getSpendingPercent,
} from "../utils/format";
import type { Transaction } from "../backend.d";
import { Variant_expense_income } from "../backend.d";

interface BudgetDetailProps {
  budgetId: bigint;
  onBack: () => void;
  onEdit: (budgetId: bigint) => void;
}

function StatCard({
  label,
  value,
  icon: Icon,
  variant = "default",
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  variant?: "default" | "success" | "danger" | "warning";
}) {
  const colorMap = {
    default: "text-foreground",
    success: "text-success",
    danger: "text-danger",
    warning: "text-warning",
  };
  const bgMap = {
    default: "bg-primary/10",
    success: "bg-success/10",
    danger: "bg-danger/10",
    warning: "bg-warning/10",
  };
  const iconColorMap = {
    default: "text-primary",
    success: "text-success",
    danger: "text-danger",
    warning: "text-warning",
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-xs">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg ${bgMap[variant]} flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${iconColorMap[variant]}`} />
        </div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </p>
      </div>
      <p className={`text-xl font-bold font-mono tabular-nums ${colorMap[variant]}`}>
        {value}
      </p>
    </div>
  );
}

function CategoryProgress({
  category,
  allocated,
  spent,
  currency,
}: {
  category: string;
  allocated: bigint;
  spent: bigint;
  currency: string;
}) {
  const level = getSpendingLevel(Number(spent), Number(allocated));
  const pct = getSpendingPercent(spent, allocated);
  const remaining = allocated - spent;

  const colorClass = {
    green: "progress-fill-green",
    yellow: "progress-fill-yellow",
    red: "progress-fill-red",
  }[level];

  const textClass = {
    green: "text-success",
    yellow: "text-warning",
    red: "text-danger",
  }[level];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{category}</span>
        <div className="text-right">
          <span className={`text-sm font-bold font-mono tabular-nums ${textClass}`}>
            {formatCurrency(spent, currency)}
          </span>
          <span className="text-xs text-muted-foreground font-mono">
            {" "}/ {formatCurrency(allocated, currency)}
          </span>
        </div>
      </div>
      <div className="progress-track h-2.5">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{pct.toFixed(0)}% spent</span>
        <span className={remaining < 0n ? "text-danger font-medium" : ""}>
          {remaining < 0n ? "-" : ""}
          {formatCurrency(remaining < 0n ? -remaining : remaining, currency)} remaining
        </span>
      </div>
    </div>
  );
}

function TransactionRow({
  transaction,
  currency,
  onDelete,
}: {
  transaction: Transaction;
  currency: string;
  onDelete: (id: bigint) => void;
}) {
  const isIncome = transaction.transactionType === Variant_expense_income.income;

  return (
    <div className="flex items-center gap-4 py-3">
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          isIncome ? "bg-success/10" : "bg-danger/10"
        }`}
      >
        {isIncome ? (
          <TrendingUp className="w-4 h-4 text-success" />
        ) : (
          <TrendingDown className="w-4 h-4 text-danger" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {transaction.description}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-muted-foreground">
            {formatTimestamp(transaction.timestamp)}
          </span>
          <span className="text-muted-foreground text-xs">·</span>
          <Badge
            variant="outline"
            className="text-xs px-1.5 py-0 h-4 font-normal border-border"
          >
            {transaction.category}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`text-sm font-bold font-mono tabular-nums ${
            isIncome ? "text-success" : "text-danger"
          }`}
        >
          {isIncome ? "+" : "-"}
          {formatCurrency(transaction.amount, currency)}
        </span>

        <button
          type="button"
          onClick={() => onDelete(transaction.id)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          aria-label="Delete transaction"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="bg-card border border-border rounded-xl p-4">
          <Skeleton className="h-4 w-20 mb-3" />
          <Skeleton className="h-6 w-28" />
        </div>
      ))}
    </div>
  );
}

export function BudgetDetail({ budgetId, onBack, onEdit }: BudgetDetailProps) {
  const [addTxOpen, setAddTxOpen] = useState(false);

  const {
    data: budget,
    isLoading: budgetLoading,
    isError: budgetError,
  } = useGetBudget(budgetId);

  const { data: summary, isLoading: summaryLoading } =
    useGetBudgetSummary(budgetId);

  const { data: transactions, isLoading: txLoading } =
    useGetTransactionsByBudget(budgetId);

  const deleteBudget = useDeleteBudget();
  const deleteTransaction = useDeleteTransaction();

  async function handleDeleteBudget() {
    try {
      await deleteBudget.mutateAsync(budgetId);
      toast.success("Budget deleted");
      onBack();
    } catch {
      toast.error("Failed to delete budget");
    }
  }

  async function handleDeleteTransaction(txId: bigint) {
    try {
      await deleteTransaction.mutateAsync({ id: txId, budgetId });
      toast.success("Transaction deleted");
    } catch {
      toast.error("Failed to delete transaction");
    }
  }

  if (budgetError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">Budget not found</h2>
        <p className="text-muted-foreground mb-6">
          This budget may have been deleted.
        </p>
        <Button onClick={onBack}>Go back</Button>
      </div>
    );
  }

  const sortedTransactions = transactions
    ? [...transactions].sort((a, b) => Number(b.timestamp - a.timestamp))
    : [];

  // Compute per-category spending
  const categorySpending: Record<string, bigint> = {};
  for (const tx of sortedTransactions) {
    if (tx.transactionType === Variant_expense_income.expense) {
      categorySpending[tx.category] =
        (categorySpending[tx.category] ?? 0n) + tx.amount;
    }
  }

  return (
    <div className="animate-fade-slide-in space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="gap-1 -ml-2 mt-0.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {budget && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(budgetId)}
                className="gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-destructive hover:text-destructive hover:border-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Delete</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Budget</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{budget.name}"? This will
                      permanently delete the budget and all associated transactions.
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteBudget}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      {deleteBudget.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Deleting…
                        </>
                      ) : (
                        "Delete Budget"
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      {/* Budget title */}
      {budgetLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
      ) : budget ? (
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {budget.name}
            </h1>
            <span className="text-2xl font-bold font-mono text-primary tabular-nums">
              {formatCurrency(budget.totalAmount, budget.currency)}
            </span>
          </div>
          {budget.description && (
            <p className="text-muted-foreground mt-1">{budget.description}</p>
          )}
        </div>
      ) : null}

      {/* Summary stats */}
      {summaryLoading ? (
        <SummarySkeleton />
      ) : summary ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Total Budget"
            value={formatCurrency(budget?.totalAmount ?? 0n, budget?.currency ?? "USD")}
            icon={Wallet}
            variant="default"
          />
          <StatCard
            label="Total Spent"
            value={formatCurrency(summary.totalSpent, budget?.currency ?? "USD")}
            icon={TrendingDown}
            variant="danger"
          />
          <StatCard
            label="Total Income"
            value={formatCurrency(summary.totalIncome, budget?.currency ?? "USD")}
            icon={TrendingUp}
            variant="success"
          />
          <StatCard
            label="Remaining"
            value={formatCurrency(
              summary.remainingBalance < 0n
                ? summary.remainingBalance
                : summary.remainingBalance,
              budget?.currency ?? "USD"
            )}
            icon={PiggyBank}
            variant={
              summary.remainingBalance < 0n
                ? "danger"
                : summary.remainingBalance < (budget?.totalAmount ?? 0n) / 4n
                ? "warning"
                : "success"
            }
          />
        </div>
      ) : null}

      {/* Category breakdown */}
      {budget && budget.allocations.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h2 className="font-semibold text-foreground text-base">
            Category Breakdown
          </h2>
          <div className="space-y-5 divide-y divide-border">
            {budget.allocations.map((alloc, idx) => (
              <div key={alloc.category} className={idx > 0 ? "pt-5" : ""}>
                <CategoryProgress
                  category={alloc.category}
                  allocated={alloc.amount}
                  spent={categorySpending[alloc.category] ?? 0n}
                  currency={budget.currency}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-foreground text-base">
              Transactions
            </h2>
            {!txLoading && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {sortedTransactions.length === 0
                  ? "No transactions yet"
                  : `${sortedTransactions.length} transaction${
                      sortedTransactions.length !== 1 ? "s" : ""
                    }`}
              </p>
            )}
          </div>
          {budget && (
            <Button
              size="sm"
              onClick={() => setAddTxOpen(true)}
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add
            </Button>
          )}
        </div>

        {txLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-4 py-2">
                <Skeleton className="w-9 h-9 rounded-xl" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        ) : sortedTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
              <Receipt className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No transactions yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Add your first income or expense to start tracking
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {sortedTransactions.map((tx) => (
              <div key={tx.id.toString()} className="group">
                <TransactionRow
                  transaction={tx}
                  currency={budget?.currency ?? "USD"}
                  onDelete={handleDeleteTransaction}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Transaction Modal */}
      {budget && (
        <AddTransactionModal
          open={addTxOpen}
          onOpenChange={setAddTxOpen}
          budget={budget}
        />
      )}
    </div>
  );
}
