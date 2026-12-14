import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import type { RegistrationFormData, UserRole } from "../types";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<RegistrationFormData>({
    username: "",
    email: "",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleChange = (field: keyof RegistrationFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedUsername = formData.username.trim();
    const trimmedEmail = formData.email.trim();

    // Validate required fields
    if (!trimmedUsername || !trimmedEmail || !formData.password || !confirmPassword) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    // Validate password confirmation
    if (formData.password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // Strictly enforce 'student' role during registration
      const defaultRole: UserRole = "student";

      // 1. Register user in Supabase Authentication
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: formData.password,
        options: {
          data: {
            username: trimmedUsername,
            role: defaultRole,
          },
        },
      });

      if (authError) {
        setErrorMsg(authError.message);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setErrorMsg("Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      // 2. Create corresponding profile in 'profiles' table
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: authData.user.id,
          username: trimmedUsername,
          email: trimmedEmail,
          role: defaultRole,
        },
        { onConflict: "id" }
      );

      if (profileError) {
        setErrorMsg(`Account created, but profile setup failed: ${profileError.message}`);
        setLoading(false);
        return;
      }

      setSuccessMsg("Account created successfully! Redirecting to login...");
      setFormData({ username: "", email: "", password: "" });
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-container">
      <div className="auth-card">
        <span className="eyebrow">JOIN KAONTA</span>
        <h1>Create an Account</h1>
        <p>Start discovering affordable food around CTU Danao.</p>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: "12px 14px",
              marginBottom: "12px",
              borderRadius: "9px",
              fontSize: "13px",
              color: "#b53d2e",
              background: "#fff0ed",
              border: "1px solid #f2c9c1",
            }}
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            style={{
              padding: "12px 14px",
              marginBottom: "12px",
              borderRadius: "9px",
              fontSize: "13px",
              color: "#26713b",
              background: "#edf8ef",
              border: "1px solid #c8e8cf",
            }}
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="Enter your username"
            value={formData.username}
            onChange={(e) => handleChange("username", e.target.value)}
            disabled={loading}
            required
          />

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            disabled={loading}
            required
          />

          <label htmlFor="password">Password</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              disabled={loading}
              style={{ paddingRight: "65px" }}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "12px",
                background: "transparent",
                border: "none",
                color: "#b86b24",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <label htmlFor="confirmPassword">Confirm Password</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              style={{ paddingRight: "65px" }}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              style={{
                position: "absolute",
                right: "12px",
                background: "transparent",
                border: "none",
                color: "#b86b24",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className="primary-button full-width"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </div>
    </main>
  );
}

export default Register;