"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ConfirmEmailPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Verifying your email address…");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const complete = async () => {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const type = params.get("type");
      const providerError = params.get("error_description") || params.get("error");

      if (providerError) {
        if (active) {
          setFailed(true);
          setMessage(decodeURIComponent(providerError.replace(/\+/g, " ")));
        }
        return;
      }
      if (!accessToken || !refreshToken || (type && type !== "signup" && type !== "email")) {
        if (active) {
          setFailed(true);
          setMessage("This confirmation link is incomplete or has expired. Request a fresh confirmation email.");
        }
        return;
      }

      try {
        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Email verification could not be completed.");
        if (active) {
          setMessage("Email verified. Opening your workspace…");
          window.history.replaceState(null, "", window.location.pathname);
          router.replace("/");
          router.refresh();
        }
      } catch (error) {
        if (active) {
          setFailed(true);
          setMessage(error instanceof Error ? error.message : "Email verification could not be completed.");
        }
      }
    };
    void complete();
    return () => { active = false; };
  }, [router]);

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#08091D", color: "#F4F2FF", fontFamily: "system-ui, sans-serif" }}>
      <section style={{ width: "100%", maxWidth: 460, padding: 32, border: "1px solid rgba(182,154,255,.22)", borderRadius: 24, background: "#11112B", boxShadow: "0 24px 80px rgba(0,0,0,.35)" }}>
        <div style={{ fontSize: 12, letterSpacing: 3, color: "#B69AFF", marginBottom: 18 }}>KIVORA · ACCOUNT SECURITY</div>
        <h1 style={{ fontSize: 25, margin: "0 0 12px" }}>{failed ? "Confirmation needs attention" : "Confirming your email"}</h1>
        <p role="status" aria-live="polite" style={{ color: "#C4C0DA", lineHeight: 1.65, marginBottom: 24 }}>{message}</p>
        {failed && <a href="/" style={{ color: "#B69AFF" }}>Return to Kivora and request another email</a>}
      </section>
    </main>
  );
}
