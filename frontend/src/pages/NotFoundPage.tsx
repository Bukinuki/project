import { Link } from "react-router-dom";
import { AppRoutes } from "../enums/routes";

export function NotFoundPage() {
  return (
    <main className="page-shell notfound-main">
      <div className="notfound-card">
        <div className="notfound-code">404</div>
        <h1 className="notfound-title">Page not found</h1>
        <Link to={AppRoutes.Login} className="notfound-btn">
          Login
        </Link>
        <div className="notfound-face" aria-hidden="true">
          <span className="notfound-eye" />
          <span className="notfound-eye" />
        </div>
      </div>
    </main>
  );
}