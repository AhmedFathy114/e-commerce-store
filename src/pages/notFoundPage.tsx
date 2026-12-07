import { ArrowLeft, FileQuestion, LayoutGrid } from "lucide-react";
import { Link, useNavigate } from "react-router";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[72vh] items-center justify-center py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FileQuestion className="size-7" strokeWidth={1.75} />
        </div>

        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          404 • Error
        </span>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          The page you are looking for doesn&apos;t exist or may have been
          moved. Check the URL or head back to the dashboard.
        </p>

        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="size-4" strokeWidth={1.85} />
            <span>Go back</span>
          </button>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <LayoutGrid className="size-4" strokeWidth={1.85} />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
