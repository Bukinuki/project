import { NavLink } from "react-router-dom";
import { AppRoutes } from "../enums/routes";

export function AuthHeader() {
  return (
    <header className="top-bar">
      <nav className="top-nav">
        <NavLink
          to={AppRoutes.Login}
          className={({ isActive }) =>
            isActive ? "nav-btn nav-btn-active" : "nav-btn"
          }
        >
          Login
        </NavLink>
        <NavLink
          to={AppRoutes.Registration}
          className={({ isActive }) =>
            isActive ? "nav-btn nav-btn-active" : "nav-btn"
          }
        >
          Registration
        </NavLink>
      </nav>
    </header>
  );
}