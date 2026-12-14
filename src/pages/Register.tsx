
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import type { RegistrationFormData, UserRole } from "../types";
import PasswordVisibilityToggle from "../components/PasswordVisibilityToggle";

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

  const handleChange = (
    field: keyof RegistrationFormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedUsername = formData.username.trim();
    const trimmedEmail = formData.email.trim();

    if (
      !trimmedUsername ||
      !trimmedEmail ||
      !formData.password ||
      !confirmPassword
    ) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const defaultRole: UserRole = "student";

      // Create the Supabase authentication account.
      const { data: authData, error: authError } =
        await supabase.auth.signUp({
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
        return;
      }

      if (!authData.user) {
        setErrorMsg("Registration failed. Please try again.");
        return;
      }

      // Check whether the profile already exists.
      const { data: existingProfile, error: profileCheckError } =
        await supabase
          .from("profiles")
          .select("id")
          .eq("id", authData.user.id)
          .maybeSingle();

      if (profileCheckError) {
        setErrorMsg(
          `Account created, but profile verification failed: ${profileCheckError.message}`
        );
        return;
      }

      // Create the profile if it does not exist.
      if (!existingProfile) {
        const { error: profileError } = await supabase
          .from("profiles")
          .insert({
            id: authData.user.id,
            username: trimmedUsername,
            email: trimmedEmail,
            role: defaultRole,
          });

        if (profileError) {
          setErrorMsg(
            `Account created, but profile setup failed: ${profileError.message}`
          );
          return;
        }
      }

      // Sign out the newly registered user.
      // This ensures they must manually log in.
      if (authData.session) {
        const { error: signOutError } =
          await supabase.auth.signOut();

        if (signOutError) {
          setErrorMsg(
            `Account created, but sign-out failed: ${signOutError.message}`
          );
          return;
        }
      }

      setSuccessMsg(
        "Registration successful! Redirecting to login..."
      );

      setFormData({
        username: "",
        email: "",
        password: "",
      });

      setConfirmPassword("");

      // Allow the success message to appear before redirecting.
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1000);

    } catch (error) {
      console.error("Registration error:", error);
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
            onChange={(e) =>
              handleChange("username", e.target.value)
            }
            disabled={loading}
            required
          />

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={(e) =>
              handleChange("email", e.target.value)
            }
            disabled={loading}
            required
          />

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
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) =>
                handleChange("password", e.target.value)
              }
              disabled={loading}
              style={{ paddingRight: "46px" }}
              required
            />

            <PasswordVisibilityToggle
              isVisible={showPassword}
              onToggle={() =>
                setShowPassword((prev) => !prev)
              }
              disabled={loading}
            />
          </div>

          <label htmlFor="confirmPassword">
            Confirm Password
          </label>

          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
            }}
          >
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              disabled={loading}
              style={{ paddingRight: "46px" }}
              required
            />

            <PasswordVisibilityToggle
              isVisible={showConfirmPassword}
              onToggle={() =>
                setShowConfirmPassword((prev) => !prev)
              }
              disabled={loading}
            />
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
