"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean; // If true, requires authenticated user (not anonymous)
}

export function ProtectedRoute({ children, requireAuth = false }: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthReady, isAuthenticated, isAnonymous } = useAuth();

  useEffect(() => {
    if (isAuthReady && requireAuth && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthReady, isAuthenticated, requireAuth, router]);

  // Show loading while checking auth
  if (!isAuthReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // If requires auth but not authenticated, don't render
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
