import type { ReactNode } from "react";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ProtectedRouteProps {
  children: ReactNode;
}

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  is_active: boolean;
}