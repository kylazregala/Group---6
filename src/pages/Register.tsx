
import { Link } from "react-router-dom";

function Register() {
  return (
    <main className="auth-container">
      <div className="auth-card">
        <span className="eyebrow">JOIN KAONTA</span>
        <h1>Create an Account</h1>
        <p>Start discovering affordable food around CTU Danao.</p>

        <form>
          <label>Full Name</label>
          <input type="text" placeholder="Enter your full name" />

          <label>Email Address</label>
          <input type="email" placeholder="Enter your email" />

          <label>Password</label>
          <input type="password" placeholder="Create a password" />

          <label>Account Type</label>
          <select defaultValue="student">
            <option value="student">Student</option>
            <option value="owner">Food Shop Owner</option>
          </select>

          <button type="button" className="primary-button full-width">
            Create Account
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
}

export default Register;
