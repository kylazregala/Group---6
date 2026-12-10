
import { Link } from "react-router-dom";

function Login() {
  return (
    <main className="auth-container">
      <div className="auth-card">
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Login to KaonTa</h1>
        <p>Access your account to discover affordable food.</p>

        <form>
          <label>Email Address</label>
          <input type="email" placeholder="Enter your email" />

          <label>Password</label>
          <input type="password" placeholder="Enter your password" />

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
