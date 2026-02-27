import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useAddTransaction } from "../hooks/useQueries";
import type { Budget } from "../backend.d";
import { Variant_expense_income } from "../backend.d";
import { dollarsToCents, nowNs } from "../utils/format";

interface AddTransactionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget: Budget;
}

export function AddTransactionModal({
  open,
  onOpenChange,
  budget,
}: AddTransactionModalProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [transactionType, setTransactionType] = useState<Variant_expense_income>(
    Variant_expense_income.expense
  );

  const addTransaction = useAddTransaction();

  function resetForm() {
    setDescription("");
    setAmount("");
    setCategory("");
    setTransactionType(Variant_expense_income.expense);
  }

  function handleClose() {
    resetForm();
    onOpenChange(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!description.trim()) {
      toast.error("Description is required");
      return;
    }
    const amountCents = dollarsToCents(amount);
    if (amountCents <= 0n) {
      toast.error("Amount must be a positive number");
      return;
    }
    if (!category) {
      toast.error("Please select a category");
      return;
    }

    try {
      await addTransaction.mutateAsync({
        budgetId: budget.id,
        description: description.trim(),
        amount: amountCents,
        category,
        transactionType,
        timestamp: nowNs(),
      });
      toast.success("Transaction added");
      handleClose();
    } catch {
      toast.error("Failed to add transaction");
    }
  }

  const categories = budget.allocations.map((a) => a.category);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Add Transaction</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-description" className="text-sm font-medium">
              Description <span className="text-destructive">*</span>
            </Label>
            <Input
              id="tx-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this for?"
              className="h-10"
              required
            />
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-amount" className="text-sm font-medium">
              Amount ({budget.currency || "USD"}) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="h-10 font-mono"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">
              Category <span className="text-destructive">*</span>
            </Label>
            {categories.length > 0 ? (
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Enter category name"
                className="h-10"
                required
              />
            )}
          </div>

          {/* Type toggle */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Transaction Type</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTransactionType(Variant_expense_income.expense)}
                className={`h-10 rounded-lg border text-sm font-medium transition-all ${
                  transactionType === Variant_expense_income.expense
                    ? "border-danger bg-danger/10 text-danger"
                    : "border-border bg-card text-muted-foreground hover:border-danger/50"
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setTransactionType(Variant_expense_income.income)}
                className={`h-10 rounded-lg border text-sm font-medium transition-all ${
                  transactionType === Variant_expense_income.income
                    ? "border-success bg-success/10 text-success"
                    : "border-border bg-card text-muted-foreground hover:border-success/50"
                }`}
              >
                Income
              </button>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={addTransaction.isPending}>
              {addTransaction.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding…
                </>
              ) : (
                "Add Transaction"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
