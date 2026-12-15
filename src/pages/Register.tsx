import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import type { RegistrationFormData, UserRole } from "../types";
import PasswordVisibilityToggle from "../components/PasswordVisibilityToggle";
import ConfirmationModal from "../components/ConfirmationModal";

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

  // Validation rules
  const usernameValid = /^[A-Za-z0-9_]{3,20}$/.test(formData.username.trim());

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());

  const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    special: /[^A-Za-z0-9]/.test(formData.password),
  };

  const passwordStrong = Object.values(passwordChecks).every(Boolean);

  const passwordsMatch =
    confirmPassword.length > 0 && formData.password === confirmPassword;

  const handleChange = (field: keyof RegistrationFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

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

    if (!usernameValid) {
      setErrorMsg(
        "Invalid username. Use 3–20 characters containing only letters, numbers, or underscores.",
      );
      return;
    }

    if (!emailValid) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!passwordStrong) {
      setErrorMsg(
        "Your password is not strong enough. Please meet all the password requirements.",
      );
      return;
    }

    if (!passwordsMatch) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const defaultRole: UserRole = "student";

      // Create the Supabase authentication account.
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
        return;
      }

      if (!authData.user) {
        setErrorMsg("Registration failed. Please try again.");
        return;
      }

      // Check whether the profile already exists.
      const { data: existingProfile, error: profileCheckError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (profileCheckError) {
        setErrorMsg(
          `Account created, but profile verification failed: ${profileCheckError.message}`,
        );
        return;
      }

      // Create the profile if it does not exist.
      if (!existingProfile) {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: authData.user.id,
          username: trimmedUsername,
          email: trimmedEmail,
          role: defaultRole,
        });

        if (profileError) {
          setErrorMsg(
            `Account created, but profile setup failed: ${profileError.message}`,
          );
          return;
        }
      }

      // Sign out if Supabase automatically created a session.
      if (authData.session) {
        const { error: signOutError } = await supabase.auth.signOut();

        if (signOutError) {
          setErrorMsg(
            `Account created, but sign-out failed: ${signOutError.message}`,
          );
          return;
        }
      }

      // Clear the registration form.
      setFormData({
        username: "",
        email: "",
        password: "",
      });

      setConfirmPassword("");

      // Redirect to Login with a success notification.
      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const validationStyle = (valid: boolean) => ({
    display: "block",
    marginTop: "5px",
    marginBottom: "12px",
    fontSize: "12px",
    color: valid ? "#26713b" : "#b53d2e",
  });

  return (
    <>
      <ConfirmationModal
        isOpen={loading}
        variant="loading"
        title="Creating Account"
        message="Please wait while we create your account."
      />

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

          <form onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={formData.username}
              onChange={(e) => handleChange("username", e.target.value)}
              maxLength={20}
              autoComplete="username"
              disabled={loading}
              required
            />

            {formData.username.trim() && (
              <small style={validationStyle(usernameValid)}>
                {usernameValid
                  ? "✓ Username is valid."
                  : "✗ Username is invalid. Use 3–20 letters, numbers, or underscores."}
              </small>
            )}

            {/* Email */}
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              autoComplete="email"
              disabled={loading}
              required
            />

            {formData.email.trim() && (
              <small style={validationStyle(emailValid)}>
                {emailValid
                  ? "✓ Email address is valid."
                  : "✗ Please enter a valid email address."}
              </small>
            )}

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
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                autoComplete="new-password"
                disabled={loading}
                style={{ paddingRight: "46px" }}
                required
              />

              <PasswordVisibilityToggle
                isVisible={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
                disabled={loading}
              />
            </div>

            {formData.password && (
              <div
                style={{
                  marginTop: "8px",
                  marginBottom: "14px",
                  padding: "10px",
                  background: "#f8f8f8",
                  borderRadius: "8px",
                }}
              >
                <strong
                  style={{
                    fontSize: "12px",
                    color: passwordStrong ? "#26713b" : "#b53d2e",
                  }}
                >
                  {passwordStrong
                    ? "✓ Strong password"
                    : "Password requirements"}
                </strong>

                {[
                  ["At least 8 characters", passwordChecks.length],
                  ["One uppercase letter (A–Z)", passwordChecks.uppercase],
                  ["One lowercase letter (a–z)", passwordChecks.lowercase],
                  ["One number (0–9)", passwordChecks.number],
                  ["One special character (!@#$...)", passwordChecks.special],
                ].map(([label, valid]) => (
                  <p
                    key={String(label)}
                    style={{
                      margin: "5px 0 0",
                      fontSize: "12px",
                      color: valid ? "#26713b" : "#777",
                    }}
                  >
                    {valid ? "✓" : "○"} {label}
                  </p>
                ))}
              </div>
            )}

            {/* Confirm Password */}
            <label htmlFor="confirmPassword">Confirm Password</label>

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
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrorMsg(null);
                }}
                autoComplete="new-password"
                disabled={loading}
                style={{ paddingRight: "46px" }}
                required
              />

              <PasswordVisibilityToggle
                isVisible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((prev) => !prev)}
                disabled={loading}
              />
            </div>

            {confirmPassword && (
              <small style={validationStyle(passwordsMatch)}>
                {passwordsMatch
                  ? "✓ Passwords match."
                  : "✗ Passwords do not match."}
              </small>
            )}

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
    </>
  );
}

export default Register;
