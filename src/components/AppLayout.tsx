import { Outlet } from "react-router";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";

function AppLayout() {
  return (
    <div className="grid grid-cols-[16rem_1fr] h-screen ">
      <div className="border-e overflow-y-auto custom-scrollbar">
        <AppSidebar />
      </div>

      <div className="flex flex-col min-h-0">
        <AppHeader />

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
