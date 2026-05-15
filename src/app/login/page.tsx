import { Suspense } from "react";
import { LoginClient } from "@/app/login/LoginClient";

function LoginFallback() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-16">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mint/80">
        Initializing secure channel…
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginClient />
    </Suspense>
  );
}
