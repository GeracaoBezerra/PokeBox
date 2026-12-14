import { Link, useLocation } from "react-router-dom";
import BackgroundVideo from "../components/ui/backGroundVideo";
import Logo from "../components/Logo/Logo";
import "../styles/login.css";

export default function AuthLayout({
  subtitle,
  footerText,
  footerLinkTo,
  footerLinkLabel,
  children,
}) {
  const location = useLocation();

  return (
    <div className="login-page">
      <BackgroundVideo />
      <main className="card">
        <div className="logo">
          <Logo variante="simbolo" tamanho={80} decorativa />
          <span>Poke<b>Box</b></span>
        </div>
        <h1 className="sub">{subtitle}</h1>

        {children}

        <div className="foot">
          {footerText} <Link to={footerLinkTo} state={location.state}>{footerLinkLabel}</Link>
        </div>
      </main>
    </div>
  );
}
