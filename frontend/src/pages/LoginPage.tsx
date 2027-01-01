import type { FormEvent } from "react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../api/authApi";
import { AuthCard } from "../components/AuthCard";
import { AuthHeader } from "../components/AuthHeader";
import { AppRoutes } from "../enums/routes";
import type { User } from "../interface/auth";

interface LoginLocationState {
  successMessage?: string;
  username?: string;
}

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LoginLocationState | null;

  const [username, setUsername] = useState(state?.username ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Будь ласка, заповніть логін та пароль.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser({ username: trimmedUsername, password });
      onLogin(user);
      navigate(AppRoutes.Dashboard, { replace: true });
    } catch (err) {
      if (err instanceof TypeError) {
        setError("Не вдалося з'єднатися з сервером. Перевірте Flask та CORS.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Сталася невідома помилка під час входу.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <AuthHeader />
      <main className="auth-main">
        <AuthCard
          title="Authorization"
          subtitle="Log in or register to continue."
        >
          {state?.successMessage && !error && (
            <div className="alert alert-success">{state.successMessage}</div>
          )}
          {error && <div className="alert alert-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              className="field-input"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
            <input
              type="password"
              className="field-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button type="submit" className="primary-btn" disabled={isLoading}>
              {isLoading ? "Loading..." : "Continue"}
            </button>
          </form>

          <p className="form-hint">
            Use a strong password that you don&apos;t reuse on other services.
          </p>
        </AuthCard>
      </main>
    </div>
  );
}