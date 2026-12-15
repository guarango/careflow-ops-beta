import React, { useState, useEffect, useContext } from "react";
import { PortalContext } from "@/pages/Portal";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Heart, Lock } from "lucide-react";

export default function PortalLogin() {
  const { handleLogin } = useContext(PortalContext);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.me().then((me) => setEmail(me?.email || "")).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await handleLogin();
    if (!result.ok) setError(result.error);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-sky-600 shadow-lg mb-4">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">CareOps Family Portal</h1>
          <p className="text-slate-500 text-sm mt-1">Secure access to your loved one's care</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-lg bg-sky-50 border border-sky-100 p-3 text-sm text-slate-700">
                <p className="font-medium text-slate-800">Sign in with your invited account</p>
                <p className="text-xs text-slate-500 mt-1">
                  Portal access is tied to the email address your agency invited. Your identity is
                  verified securely each time you open the portal.
                </p>
                {email && (
                  <p className="text-xs text-slate-600 mt-2">
                    Signed in as <span className="font-medium">{email}</span>
                  </p>
                )}
              </div>
              {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
              <Button type="submit" className="w-full bg-sky-600 hover:bg-sky-700" disabled={loading}>
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Enter Family Portal"}
              </Button>
              <p className="text-xs text-center text-slate-400 flex items-center justify-center gap-1.5">
                <Lock className="w-3 h-3" /> No portal access yet? Contact your program supervisor.
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-slate-400">
          <Shield className="w-3 h-3" /> HIPAA-compliant · Encrypted · Secure
        </div>
      </div>
    </div>
  );
}