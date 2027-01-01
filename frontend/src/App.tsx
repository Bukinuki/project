import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppRoutes } from "./enums/routes";
import type { User } from "./interface/auth";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegistrationPage } from "./pages/RegistrationPage";

const STORAGE_KEY = "auth_user";

function loadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<User>;
    if (typeof parsed.id === "number" && typeof parsed.username === "string") {
      return { id: parsed.id, username: parsed.username };
    }
    return null;
  } catch {
    return null;
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(loadStoredUser);

  function handleLogin(loggedInUser: User) {
    setUser(loggedInUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={user ? AppRoutes.Dashboard : AppRoutes.Login}
              replace
            />
          }
        />
        <Route
          path={AppRoutes.Login}
          element={<LoginPage onLogin={handleLogin} />}
        />
        <Route
          path={AppRoutes.Registration}
          element={<RegistrationPage />}
        />
        <Route
          path={AppRoutes.Dashboard}
          element={
            <ProtectedRoute user={user}>
              <DashboardPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;