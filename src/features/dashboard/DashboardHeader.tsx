import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function DashboardHeader() {
  return (
    <div className="flex items-center justify-between gap-4 pt-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Welcome back, Ahmed. Here&apos;s what&apos;s happening with your
          store.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/reports"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 gap-2 border-slate-200 bg-white px-4 text-slate-700 hover:bg-slate-50 hover:text-slate-900",
          )}
        >
          <ArrowUpRight className="size-4 text-slate-500" />
          <span>View reports</span>
        </Link>

        <Button
          variant="default"
          size="lg"
          className="cursor-pointer h-10 gap-2 bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="size-4" />
          <span>New order</span>
        </Button>

      </div>
    </div>
  );
}

export default DashboardHeader;
