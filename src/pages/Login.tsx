import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="auth-container">
      <div className="auth-card">
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Login to KaonTa</h1>
        <p>Access your account to discover affordable food.</p>

        <form>
          <label htmlFor="loginEmail">Email Address</label>
          <input id="loginEmail" type="email" placeholder="Enter your email" />

          <label htmlFor="loginPassword">Password</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              id="loginPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              style={{ paddingRight: "46px" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "transparent",
                border: "none",
                color: "#82796f",
                padding: "4px",
              }}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <button type="button" className="primary-button full-width">
            Login
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </main>
  );
}

export default Login;