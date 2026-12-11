import { LogOut, User } from "lucide-react";
import { Link } from "react-router";
import { useLogout } from "@/features/auth/query/useLogout";
import { useProfile } from "@/features/auth/query/useProfile";
import { useUser } from "@/features/auth/query/useUser";

function AppHeader() {
  const { user } = useUser();
  const { data: profile } = useProfile();
  const { mutate: signOut, isPending: isLoggingOut } = useLogout();

  const displayName = profile?.full_name || user?.email || "User";
  const initial = displayName.trim().charAt(0).toUpperCase();

  return (
    <header className="flex h-18 shrink-0 items-center justify-end border-b border-slate-200 bg-white px-8">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              className="size-9 rounded-full object-cover"
            />
          ) : (
            <div className="flex size-9 items-center justify-center rounded-full border border-indigo-100 bg-indigo-50 text-xs font-semibold text-indigo-600">
              {initial}
            </div>
          )}
          <span className="text-sm font-medium text-slate-700">
            {displayName}
          </span>
        </div>

        <Link
          to="/settings"
          aria-label="Profile"
          title="Profile"
          className="flex size-9 items-center justify-center rounded-lg text-indigo-600 transition-colors hover:bg-indigo-50"
        >
          <User className="size-[18px]" strokeWidth={1.85} />
        </Link>

        <div className="h-5 w-px bg-slate-200" />

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={() => signOut()}
          className="group flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut
            className="size-4 text-slate-500 transition-colors group-hover:text-red-600"
            strokeWidth={1.85}
          />
          <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
