import { useState, useEffect } from "react";
import { Plus, X, Loader2, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useCreateBudget, useUpdateBudget } from "../hooks/useQueries";
import type { Budget, Allocation } from "../backend.d";
import { dollarsToCents, centsToDisplayDollars, formatCurrency } from "../utils/format";

interface AllocationRow {
  id: string;
  category: string;
  amount: string;
}

interface BudgetFormProps {
  existingBudget?: Budget | null;
  onSuccess: (budgetId: bigint) => void;
  onCancel: () => void;
}

function generateId(): string {
  return Math.random().toString(36).slice(2);
}

const CURRENCIES: { code: string; name: string }[] = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "CNY", name: "Chinese Yuan" },
  { code: "INR", name: "Indian Rupee" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "KRW", name: "South Korean Won" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "HKD", name: "Hong Kong Dollar" },
  { code: "NOK", name: "Norwegian Krone" },
  { code: "SEK", name: "Swedish Krona" },
  { code: "DKK", name: "Danish Krone" },
  { code: "PLN", name: "Polish Zloty" },
  { code: "CZK", name: "Czech Koruna" },
  { code: "HUF", name: "Hungarian Forint" },
  { code: "RON", name: "Romanian Leu" },
  { code: "TRY", name: "Turkish Lira" },
  { code: "ZAR", name: "South African Rand" },
  { code: "NGN", name: "Nigerian Naira" },
  { code: "KES", name: "Kenyan Shilling" },
  { code: "GHS", name: "Ghanaian Cedi" },
  { code: "EGP", name: "Egyptian Pound" },
  { code: "SAR", name: "Saudi Riyal" },
  { code: "AED", name: "UAE Dirham" },
  { code: "QAR", name: "Qatari Riyal" },
  { code: "KWD", name: "Kuwaiti Dinar" },
  { code: "BHD", name: "Bahraini Dinar" },
  { code: "PKR", name: "Pakistani Rupee" },
  { code: "BDT", name: "Bangladeshi Taka" },
  { code: "VND", name: "Vietnamese Dong" },
  { code: "THB", name: "Thai Baht" },
  { code: "MYR", name: "Malaysian Ringgit" },
  { code: "IDR", name: "Indonesian Rupiah" },
  { code: "PHP", name: "Philippine Peso" },
  { code: "NZD", name: "New Zealand Dollar" },
  { code: "ARS", name: "Argentine Peso" },
  { code: "CLP", name: "Chilean Peso" },
  { code: "COP", name: "Colombian Peso" },
  { code: "PEN", name: "Peruvian Sol" },
  { code: "UAH", name: "Ukrainian Hryvnia" },
  { code: "ILS", name: "Israeli Shekel" },
];

export function BudgetForm({ existingBudget, onSuccess, onCancel }: BudgetFormProps) {
  const isEditing = !!existingBudget;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [allocations, setAllocations] = useState<AllocationRow[]>([
    { id: generateId(), category: "", amount: "" },
  ]);

  // Populate form when editing
  useEffect(() => {
    if (existingBudget) {
      setName(existingBudget.name);
      setDescription(existingBudget.description);
      setTotalAmount(centsToDisplayDollars(existingBudget.totalAmount));
      setCurrency(existingBudget.currency || "USD");
      if (existingBudget.allocations.length > 0) {
        setAllocations(
          existingBudget.allocations.map((a) => ({
            id: generateId(),
            category: a.category,
            amount: centsToDisplayDollars(a.amount),
          }))
        );
      }
    }
  }, [existingBudget]);

  const createMutation = useCreateBudget();
  const updateMutation = useUpdateBudget();
  const isPending = createMutation.isPending || updateMutation.isPending;

  function addAllocation() {
    setAllocations((prev) => [
      ...prev,
      { id: generateId(), category: "", amount: "" },
    ]);
  }

  function removeAllocation(id: string) {
    setAllocations((prev) => prev.filter((a) => a.id !== id));
  }

  function updateAllocation(id: string, field: "category" | "amount", value: string) {
    setAllocations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [field]: value } : a))
    );
  }

  function validate(): string | null {
    if (!name.trim()) return "Budget name is required";
    const total = parseFloat(totalAmount);
    if (isNaN(total) || total <= 0) return "Total amount must be a positive number";

    for (const row of allocations) {
      if (row.category.trim() || row.amount.trim()) {
        if (!row.category.trim()) return "Category name is required for each allocation";
        const amt = parseFloat(row.amount);
        if (isNaN(amt) || amt <= 0) return "Allocation amount must be a positive number";
      }
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    const totalCents = dollarsToCents(totalAmount);
    const validAllocations: Allocation[] = allocations
      .filter((a) => a.category.trim() && a.amount.trim())
      .map((a) => ({
        category: a.category.trim(),
        amount: dollarsToCents(a.amount),
      }));

    try {
      if (isEditing && existingBudget) {
        await updateMutation.mutateAsync({
          id: existingBudget.id,
          name: name.trim(),
          description: description.trim(),
          totalAmount: totalCents,
          allocations: validAllocations,
          currency,
        });
        toast.success("Budget updated successfully");
        onSuccess(existingBudget.id);
      } else {
        const newId = await createMutation.mutateAsync({
          name: name.trim(),
          description: description.trim(),
          totalAmount: totalCents,
          allocations: validAllocations,
          currency,
        });
        toast.success("Budget created successfully");
        onSuccess(newId);
      }
    } catch {
      toast.error(`Failed to ${isEditing ? "update" : "create"} budget`);
    }
  }

  // Compute allocation total for visual feedback
  const allocationTotal = allocations
    .filter((a) => a.amount.trim())
    .reduce((sum, a) => {
      const v = parseFloat(a.amount);
      return isNaN(v) ? sum : sum + v;
    }, 0);
  const budgetTotal = parseFloat(totalAmount) || 0;
  const remainingToAllocate = budgetTotal - allocationTotal;
  const remainingCents = BigInt(Math.round(Math.abs(remainingToAllocate) * 100));

  return (
    <div className="animate-fade-slide-in max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Button variant="ghost" size="sm" onClick={onCancel} className="gap-1 -ml-2">
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>
        <div className="h-6 w-px bg-border" />
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEditing ? "Edit Budget" : "Create Budget"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isEditing
              ? "Update your budget details and allocations"
              : "Set up a new budget with category allocations"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info card */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h2 className="font-semibold text-foreground text-base">
            Budget Details
          </h2>

          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Budget Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Monthly Household Budget"
              className="h-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this budget…"
              className="resize-none"
              rows={2}
            />
          </div>

          {/* Currency selector */}
          <div className="space-y-2">
            <Label htmlFor="currency" className="text-sm font-medium">
              Currency
            </Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger id="currency" className="h-11">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="totalAmount" className="text-sm font-medium">
              Total Budget Amount <span className="text-destructive">*</span>
            </Label>
            <Input
              id="totalAmount"
              type="number"
              min="0.01"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
              className="h-11 font-mono"
              required
            />
          </div>
        </div>

        {/* Allocations card */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-foreground text-base">
                Category Allocations
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Divide your budget across spending categories
              </p>
            </div>
            {budgetTotal > 0 && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Remaining</p>
                <p
                  className={`text-sm font-bold font-mono tabular-nums ${
                    remainingToAllocate < 0
                      ? "text-destructive"
                      : remainingToAllocate === 0
                      ? "text-success"
                      : "text-foreground"
                  }`}
                >
                  {remainingToAllocate < 0 ? "-" : ""}
                  {formatCurrency(remainingCents, currency)}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {allocations.map((row, idx) => (
              <div key={row.id} className="flex gap-3 items-start">
                <div className="flex-1 space-y-1">
                  {idx === 0 && (
                    <Label className="text-xs text-muted-foreground">Category</Label>
                  )}
                  <Input
                    value={row.category}
                    onChange={(e) =>
                      updateAllocation(row.id, "category", e.target.value)
                    }
                    placeholder="e.g., Groceries"
                    className="h-10"
                  />
                </div>
                <div className="w-36 space-y-1">
                  {idx === 0 && (
                    <Label className="text-xs text-muted-foreground">Amount</Label>
                  )}
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={row.amount}
                    onChange={(e) =>
                      updateAllocation(row.id, "amount", e.target.value)
                    }
                    placeholder="0.00"
                    className="h-10 font-mono"
                  />
                </div>
                <div className={idx === 0 ? "pt-6" : ""}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAllocation(row.id)}
                    className="h-10 w-10 p-0 text-muted-foreground hover:text-destructive"
                    disabled={allocations.length === 1}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addAllocation}
            className="gap-2 w-full border-dashed"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </Button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end pb-8">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} className="min-w-32">
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isEditing ? "Saving…" : "Creating…"}
              </>
            ) : (
              <>{isEditing ? "Save Changes" : "Create Budget"}</>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
