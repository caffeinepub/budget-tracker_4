import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { LoginPage } from "./components/LoginPage";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { BudgetDetail } from "./components/BudgetDetail";
import { BudgetForm } from "./components/BudgetForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBudget } from "./hooks/useQueries";

type View =
  | { name: "dashboard" }
  | { name: "detail"; budgetId: bigint }
  | { name: "create" }
  | { name: "edit"; budgetId: bigint };

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
          <Skeleton className="w-8 h-8 rounded-xl" />
        </div>
        <p className="text-muted-foreground text-sm animate-pulse">Loading…</p>
      </div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [view, setView] = useState<View>({ name: "dashboard" });

  if (isInitializing) {
    return <LoadingScreen />;
  }

  if (!identity) {
    return (
      <>
        <LoginPage />
        <Toaster />
      </>
    );
  }

  function navigate(newView: View) {
    setView(newView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <Layout>
        {view.name === "dashboard" && (
          <Dashboard
            onSelectBudget={(id) => navigate({ name: "detail", budgetId: id })}
            onCreateBudget={() => navigate({ name: "create" })}
          />
        )}

        {view.name === "detail" && (
          <BudgetDetail
            budgetId={view.budgetId}
            onBack={() => navigate({ name: "dashboard" })}
            onEdit={(id) => navigate({ name: "edit", budgetId: id })}
          />
        )}

        {view.name === "create" && (
          <BudgetForm
            onSuccess={(id) => navigate({ name: "detail", budgetId: id })}
            onCancel={() => navigate({ name: "dashboard" })}
          />
        )}

        {view.name === "edit" && (
          <EditBudgetView
            budgetId={view.budgetId}
            onSuccess={(id) => navigate({ name: "detail", budgetId: id })}
            onCancel={() => navigate({ name: "detail", budgetId: view.budgetId })}
          />
        )}
      </Layout>
      <Toaster />
    </>
  );
}

// Lazy-load the budget for the edit form
function EditBudgetView({
  budgetId,
  onSuccess,
  onCancel,
}: {
  budgetId: bigint;
  onSuccess: (id: bigint) => void;
  onCancel: () => void;
}) {
  const { data: budget, isLoading } = useGetBudget(budgetId);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-slide-in">
        <div className="flex items-center gap-3 mb-8">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  return (
    <BudgetForm
      existingBudget={budget}
      onSuccess={onSuccess}
      onCancel={onCancel}
    />
  );
}
