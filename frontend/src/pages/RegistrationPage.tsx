import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { AuthCard } from "../components/AuthCard";
import { AuthHeader } from "../components/AuthHeader";
import { AppRoutes } from "../enums/routes";

export function RegistrationPage() {
  const navigate = useNavigate();
  const redirectTimerRef = useRef<number | null>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password || !repeatPassword) {
      setError("Усі поля обов'язкові для заповнення.");
      return;
    }
    if (password.length < 3) {
      setError("Пароль має містити щонайменше 3 символи.");
      return;
    }
    if (password !== repeatPassword) {
      setError("Паролі не співпадають.");
      return;
    }

    setIsLoading(true);
    try {
      await registerUser({ username: trimmedUsername, password });
      const msg = "Реєстрація успішна! Тепер увійдіть у свій акаунт.";
      setSuccess("Реєстрація успішна! Перенаправлення на сторінку логіну...");

      redirectTimerRef.current = window.setTimeout(() => {
        navigate(AppRoutes.Login, {
          replace: true,
          state: { successMessage: msg, username: trimmedUsername },
        });
      }, 1500);
    } catch (err) {
      if (err instanceof TypeError) {
        setError("Не вдалося з'єднатися з сервером. Перевірте Flask та CORS.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Сталася невідома помилка під час реєстрації.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <AuthHeader />
      <main className="auth-main">
        <AuthCard title="Registration" subtitle="Create new account.">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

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
              autoComplete="new-password"
            />
            <input
              type="password"
              className="field-input"
              placeholder="Repeat password"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
              autoComplete="new-password"
            />
            <button type="submit" className="primary-btn" disabled={isLoading}>
              {isLoading ? "Loading..." : "Registration"}
            </button>
          </form>
        </AuthCard>
      </main>
    </div>
  );
}