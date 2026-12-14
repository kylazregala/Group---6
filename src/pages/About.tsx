import { Link } from "react-router-dom";

function About() {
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
        <span className="eyebrow">ABOUT KAONTA</span>
        <h1 style={{ marginTop: "8px", marginBottom: "12px" }}>
          About KaonTa
        </h1>
        <p style={{ lineHeight: 1.65, maxWidth: "760px" }}>
          KaonTa is a student food discovery platform designed for CTU Danao
          Campus. It helps students find affordable meals, nearby eateries, and
          trusted recommendations without overspending their daily allowance.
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
          <h3 style={{ marginBottom: "8px" }}>Student Budget Focus</h3>
          <p style={{ fontSize: "14px", lineHeight: 1.55 }}>
            Built for students looking for budget-friendly and filling meals between classes.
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
          <h3 style={{ marginBottom: "8px" }}>Campus & Nearby Spots</h3>
          <p style={{ fontSize: "14px", lineHeight: 1.55 }}>
            Highlights food spots inside and around CTU Danao Campus for quick discovery.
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
          <h3 style={{ marginBottom: "8px" }}>Community Driven</h3>
          <p style={{ fontSize: "14px", lineHeight: 1.55 }}>
            Created by students for students to make finding great food simple and reliable.
          </p>
        </div>
      </div>

      <Link to="/" className="primary-btn">
        ← Back to Dashboard
      </Link>
    </main>
  );
}

export default About;