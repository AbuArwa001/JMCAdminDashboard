import { Suspense } from "react";
import { AuthActionRouter } from "@/components/auth/AuthActionRouter";
import { AuthActionLoading } from "@/components/auth/AuthActionStatus";

export default function FirebaseAuthActionPage() {
  return (
    <Suspense fallback={<AuthActionLoading />}>
      <AuthActionRouter />
    </Suspense>
  );
}
