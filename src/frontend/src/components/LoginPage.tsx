import { TrendingUp, Shield, PieChart, BarChart3, Loader2 } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";

export function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const features = [
    {
      icon: PieChart,
      title: "Category Budgets",
      desc: "Allocate spending across categories",
    },
    {
      icon: BarChart3,
      title: "Track Transactions",
      desc: "Log income and expenses in real-time",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      desc: "Stored on the Internet Computer",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-slide-in">
          {/* Logo */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Ledger
              <span className="text-primary">.ai</span>
            </h1>
            <p className="mt-2 text-muted-foreground text-lg">
              Smart budget tracking, beautifully simple
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-3 mb-8">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border shadow-xs"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{title}</p>
                  <p className="text-muted-foreground text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Login button */}
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-12 text-base font-semibold rounded-xl"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Signing in…
              </>
            ) : (
              "Sign in to get started"
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Secured by Internet Identity
          </p>
        </div>
      </div>

      <footer className="py-4 text-center text-sm text-muted-foreground">
        © 2026. Built with{" "}
        <span className="text-danger">♥</span>{" "}using{" "}
        <a
          href="https://caffeine.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline font-medium"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
