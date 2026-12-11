import { Loader2 } from "lucide-react";
import { Navigate } from "react-router";
import { useUser } from "@/features/auth/query/useUser";
import type { ProtectedRouteProps } from "@/types/auth";



function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { isPending, isAuthenticated } = useUser();

    if (isPending) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-50">
                <Loader2 className="size-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}

export default ProtectedRoute;
