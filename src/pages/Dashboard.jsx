import React from "react";
import { useRole } from "@/hooks/useRole";
import { useAuth } from "@/lib/AuthContext";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import DSPDashboard from "@/components/dashboard/DSPDashboard";
import HRDashboard from "@/components/dashboard/HRDashboard";

export default function Dashboard() {
  const { role, effectiveUser } = useRole();
  const { user } = useAuth();
  // While viewing as another user, every panel must resolve against that user
  // (a DSP being previewed must never see the admin's data).
  const viewer = effectiveUser || user;

  // Layout is chosen only on an exact role match — never defaulted to Admin.
  const panel =
    role === "manager" || role === "admin" || role === "super_admin" ? (
      <AdminDashboard user={viewer} />
    ) : role === "dsp" ? (
      <DSPDashboard user={viewer} />
    ) : null;

  if (!panel) return null;

  return (
    <div className="space-y-5 md:space-y-6">
      {panel}
    </div>
  );
}