import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";

export function HomeHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="container flex items-center justify-between h-14">
        <Link to="/" className="font-semibold text-foreground tracking-tight">
          Adaptive Complexity Router
        </Link>
        <Link
          to="/scaling"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <BarChart3 className="h-4 w-4" />
          Scaling Playbook
        </Link>
      </div>
    </header>
  );
}
