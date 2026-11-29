"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { EmailActionHandler, NonResetActionMode } from "./EmailActionHandler";
import { AuthActionError } from "./AuthActionStatus";

const HEADERS: Record<string, { title: string; subtitle: string }> = {
  resetPassword: { title: "Set New Password", subtitle: "Enter a strong new password for your Jamia Mosque account" },
  verifyEmail: { title: "Email Verification", subtitle: "Confirming your Jamia Mosque email address" },
  recoverEmail: { title: "Recover Email Address", subtitle: "Restoring your previous Jamia Mosque email address" },
  verifyAndChangeEmail: { title: "Confirm Email Change", subtitle: "Verifying your updated Jamia Mosque email address" },
  revertSecondFactorAddition: { title: "Security Alert Action", subtitle: "Reverting multi-factor authentication enrollment" },
};

const NON_RESET_MODES: NonResetActionMode[] = [
  "verifyEmail",
  "recoverEmail",
  "verifyAndChangeEmail",
  "revertSecondFactorAddition",
];

export function AuthActionRouter() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "";
  const oobCode = searchParams.get("oobCode") || "";

  const header = HEADERS[mode] || {
    title: "Account Security Action",
    subtitle: "Jamia Mosque Committee Account Management",
  };

  const isNonReset = NON_RESET_MODES.includes(mode as NonResetActionMode);

  return (
    <>
      <div className="text-center space-y-2 mb-6">
        <div className="relative w-16 h-16 mx-auto mb-3">
          <Image src="/logo.png" alt="JMC Logo" fill className="object-contain" priority />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: "var(--font-cinzel), serif" }}>
          {header.title}
        </h1>
        <p className="text-xs text-gray-500">{header.subtitle}</p>
      </div>

      {!oobCode ? (
        <AuthActionError message="No security verification code was found in this link." />
      ) : mode === "resetPassword" ? (
        <ResetPasswordForm />
      ) : isNonReset ? (
        <EmailActionHandler mode={mode as NonResetActionMode} oobCode={oobCode} />
      ) : (
        <AuthActionError message="Unsupported or missing authentication action type." />
      )}

      <p className="text-center text-xs text-gray-400 mt-6">
        Need help?{" "}
        <Link href="/login" className="text-[#c99335] hover:underline font-semibold">Return to Sign In</Link>
      </p>
    </>
  );
}
