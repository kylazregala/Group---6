import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { loginUser } from "../services/loginService";
import type { LoginFormData } from "../types";
import  ConfirmationModal  from "../components/ConfirmationModal";
import PasswordVisibilityToggle from "../components/PasswordVisibilityToggle";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
  email: false,
  password: false,
 });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successNotification, setSuccessNotification] = useState(false);

  // Receive successful registration notification.
  useEffect(() => {
    const state = location.state as { registrationSuccess?: boolean } | null;

    if (state?.registrationSuccess) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      setSuccessNotification(true);

      // Clear navigation state so notification won't repeat on refresh.
      navigate(location.pathname, {
        replace: true,
        state: null,
      });

      const notificationTimer = window.setTimeout(() => {
        setSuccessNotification(false);
      }, 5000);

      return () => {
        window.clearTimeout(notificationTimer);
      };
    }
  }, [location.state, location.pathname, navigate]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [e.target.name]: false,
    }));

    setError("");
  };
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;
        const email = formData.email.trim();
    const password = formData.password;
    const missingEmail = !email;
    const missingPassword = !password;

    if (missingEmail || missingPassword) {
      setFieldErrors({ email: missingEmail, password: missingPassword });

      if (missingEmail && missingPassword) {
        setError("Please complete all fields.");
      } else if (missingEmail) {
        setError("Please enter your email address.");
      } else {
        setError("Please enter your password.");
      }

      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFieldErrors({ email: true, password: false });
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const role = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (role === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else if (role === "student") {
        navigate("/student-dashboard", { replace: true });
      } else {
        navigate("/guest-dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);
      const code = (err as { code?: string }).code;

      if (code === "email_not_confirmed") {
        setError("Please confirm your email before logging in.");
      } else if (code === "invalid_credentials") {
        setError("Invalid email or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-container">
      <ConfirmationModal
        isOpen={loading}
        variant="loading"
        title="Logging In..."
        message="Please wait while we verify your account."
      />
      <div className="auth-card">
        {/* Registration Success Popup */}
        {successNotification && (
          <div
            role="status"
            aria-live="polite"
            style={{
              padding: "14px 16px",
              marginBottom: "20px",
              borderRadius: "10px",
              background: "#edf8ef",
              border: "1px solid #c8e8cf",
              color: "#26713b",
              fontSize: "13px",
              lineHeight: "1.6",
            }}
          >
            <strong>✓ Account created successfully!</strong>
            <p style={{ margin: "3px 0 0" }}>
              You can now login to your account.
            </p>
          </div>
        )}

        <span className="eyebrow">WELCOME BACK</span>

        <h1>Login to KaonTa</h1>

        <p>Access your account to discover affordable food.</p>

          <form onSubmit={handleSubmit} aria-busy={loading} noValidate>
          {/* Email */}
          <label htmlFor="email">Email Address</label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            autoFocus
            disabled={loading}
            className={fieldErrors.email ? "input-error" : ""}
            aria-invalid={fieldErrors.email}
            required
          />

          {/* Password */}
          <label htmlFor="password">Password</label>

          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
            }}
          >
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              disabled={loading}
              style={{ paddingRight: "46px" }}
              className={fieldErrors.password ? "input-error" : ""}
              aria-invalid={fieldErrors.password}
              required
            />

            <PasswordVisibilityToggle
              isVisible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
              disabled={loading}
            />
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="primary-button full-width"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
