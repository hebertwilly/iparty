import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function BrandLink({ children, className, onClick, "aria-label": label }) {
  const { role, loadingAuth } = useAuth();

  if (loadingAuth) {
    return <span className={className} aria-busy="true">{children}</span>;
  }

  const home = role === "company" ? "/empresa/dashboard" : role === "client" ? "/explorar" : "/";
  return <Link to={home} className={className} onClick={onClick} aria-label={label}>{children}</Link>;
}
