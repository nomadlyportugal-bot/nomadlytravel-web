import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireVerification?: boolean;
}

const ProtectedRoute = ({ children, requireVerification = true }: ProtectedRouteProps) => {
  const { user, loading, isVerified } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // User is not logged in, redirect to auth
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (requireVerification && !isVerified) {
    // User is logged in but not verified
    return <Navigate to="/auth?verification=pending" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
