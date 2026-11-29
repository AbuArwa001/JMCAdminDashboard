"use client";

import { useEffect, useState } from "react";
import { applyActionCode, checkActionCode } from "firebase/auth";
import { toast } from "sonner";
import api from "@/lib/api";
import { auth } from "@/lib/firebase";
import { AuthActionError, AuthActionLoading, AuthActionSuccess } from "./AuthActionStatus";

export type NonResetActionMode =
  | "verifyEmail"
  | "recoverEmail"
  | "verifyAndChangeEmail"
  | "revertSecondFactorAddition";

const COPY: Record<NonResetActionMode, { loading: string; title: string; desc: string }> = {
  verifyEmail: {
    loading: "Verifying Email Address...",
    title: "Email Address Verified",
    desc: "Your Jamia Mosque account email has been successfully verified. You can now return to the app or sign in.",
  },
  recoverEmail: {
    loading: "Restoring Previous Email Address...",
    title: "Email Address Restored",
    desc: "Your original email address has been restored. If you did not authorize the change, we recommend resetting your password immediately.",
  },
  verifyAndChangeEmail: {
    loading: "Confirming New Email Address...",
    title: "Email Address Updated",
    desc: "Your new email address has been verified and saved to your Jamia Mosque account.",
  },
  revertSecondFactorAddition: {
    loading: "Reverting Multi-Factor Enrollment...",
    title: "Multi-Factor Method Removed",
    desc: "The newly enrolled multi-factor authentication method has been removed from your account for your protection.",
  },
};

export function EmailActionHandler({ mode, oobCode }: { mode: NonResetActionMode; oobCode: string }) {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [email, setEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    let active = true;
    const execute = async () => {
      try {
        const info = await checkActionCode(auth, oobCode);
        if (active) setEmail(info.data.email || null);
        await applyActionCode(auth, oobCode);
        if (active) setStatus("success");
      } catch {
        if (active) {
          setErrorMsg("This security link is invalid, already used, or has expired. Please request a fresh email.");
          setStatus("error");
        }
      }
    };
    execute();
    return () => { active = false; };
  }, [oobCode]);

  const handleSendReset = async () => {
    if (!email) return;
    setSendingReset(true);
    try {
      await api.post("/api/v1/auth/password-reset", { email });
      setResetSent(true);
      toast.success("Password reset email sent!");
    } catch {
      toast.error("Unable to send password reset email right now.");
    } finally {
      setSendingReset(false);
    }
  };

  const copy = COPY[mode];
  if (status === "loading") return <AuthActionLoading label={copy.loading} />;
  if (status === "error") return <AuthActionError message={errorMsg} />;

  return (
    <AuthActionSuccess
      title={copy.title}
      description={copy.desc}
      email={email}
      onSendReset={mode === "recoverEmail" && email ? handleSendReset : undefined}
      resetSent={resetSent}
      sendingReset={sendingReset}
    />
  );
}
