import { Link } from "react-router-dom";

function Contact() {
  return (
    <main style={{ width: "100%", padding: "32px 5% 64px" }}>
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e6dfd5",
          borderRadius: "16px",
          padding: "32px",
          marginBottom: "24px",
        }}
      >
        <span className="eyebrow">CONTACT US</span>
        <h1 style={{ marginTop: "8px", marginBottom: "12px" }}>
          Contact KaonTa
        </h1>
        <p style={{ lineHeight: 1.65, maxWidth: "760px" }}>
          Have questions, suggestions, or concerns about food entries? Find our
          contact details below and reach out to the KaonTa team.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "18px",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>Location</h3>
          <p style={{ fontSize: "14px", lineHeight: 1.55 }}>
            CTU Danao Campus, Sabang, Danao City, Cebu
          </p>
        </div>

        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>Email</h3>
          <p style={{ fontSize: "14px", lineHeight: 1.55 }}>
            support@kaonta.test
            <br />
            admin@kaonta.test
          </p>
        </div>

        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>Account Access</h3>
          <p style={{ fontSize: "14px", lineHeight: 1.55 }}>
            Register or log in to submit and manage food entries around campus.
          </p>
        </div>
      </div>

      <Link to="/" className="primary-btn">
        ← Back to Dashboard
      </Link>
    </main>
  );
}

export default Contact;