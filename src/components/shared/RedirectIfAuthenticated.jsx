import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

// Sign-in pages are only for people without a session. Someone who already has
// one (for example, reopening the app at /login) goes straight to the home
// screen instead of being asked to sign in again.
export default function RedirectIfAuthenticated({ children }) {
  const { isLoadingAuth, isAuthenticated } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    );
  }

  if (isAuthenticated) return <Navigate to="/" replace />;

  return children;
}