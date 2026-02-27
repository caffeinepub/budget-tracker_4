import { type ReactNode } from "react";
import { Wallet, LogOut, User, TrendingUp } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { identity, clear, loginStatus } = useInternetIdentity();

  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-4)}`
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 bg-sidebar border-b border-sidebar-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sidebar-primary/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-sidebar-primary" />
              </div>
              <div>
                <span className="text-sidebar-foreground font-bold text-lg tracking-tight">
                  Ledger
                </span>
                <span className="text-sidebar-primary font-bold text-lg tracking-tight">
                  .ai
                </span>
              </div>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sidebar-foreground/60 text-sm">
                <Wallet className="w-4 h-4" />
                <span>Budget Tracker</span>
              </div>

              {identity ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground gap-2"
                    >
                      <div className="w-7 h-7 rounded-full bg-sidebar-primary/25 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-sidebar-primary" />
                      </div>
                      <span className="hidden sm:inline text-xs font-mono">
                        {shortPrincipal}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem
                      onClick={clear}
                      className="text-destructive focus:text-destructive gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="text-sidebar-foreground/50 text-sm">
                  {loginStatus === "logging-in" ? "Signing in..." : "Guest"}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-muted-foreground text-sm">
            © 2026. Built with{" "}
            <span className="text-danger">♥</span> using{" "}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
