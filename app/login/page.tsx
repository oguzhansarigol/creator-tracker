"use client";

import { useId, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { LogoIcon } from "@/components/icons";
import LanguageSwitcher from "@/components/LanguageSwitcher";

/** Only reachable when SITE_PASSWORD is set (see proxy.ts) */
export default function LoginPage() {
  const { t } = useI18n();
  const logoId = useId();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.href = "/";
        return;
      }
      setError(true);
    } catch {
      setError(true);
    }
    setLoading(false);
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">
          <LogoIcon id={logoId} width={26} height={26} />
          {t.app.name}
        </div>
        <p className="login-sub">{t.login.subtitle}</p>
        <input
          type="password"
          autoFocus
          placeholder={t.login.placeholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="login-error">{t.login.error}</div>}
        <button type="submit" className="btn primary" disabled={loading || !password}>
          {loading ? t.login.submitting : t.login.submit}
        </button>
        <LanguageSwitcher />
      </form>
    </div>
  );
}
