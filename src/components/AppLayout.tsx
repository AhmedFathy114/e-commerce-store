import { WifiOff } from "lucide-react";
import { Outlet } from "react-router";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";

function AppLayout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="grid grid-cols-[16rem_1fr] h-screen ">
      <div className="border-e overflow-y-auto custom-scrollbar">
        <AppSidebar />
      </div>

      <div className="flex flex-col min-h-0">
        <AppHeader />

        {!isOnline && (
          <div className="flex items-center justify-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
            <WifiOff className="size-4 shrink-0" />
            <span>
              You are offline. Please check your internet connection.
            </span>
          </div>
        )}

        <main className="bg-gray-50 h-screen flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-275 min-h-full flex flex-col mx-auto gap-7 pt-4 px-6">
            <div>
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
