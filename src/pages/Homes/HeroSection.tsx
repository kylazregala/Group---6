
import { Link } from "react-router-dom";

function HeroSection() {
  return (
    <section
      style={{
        background: "#ffffff",
        border: "1px solid #e6dfd5",
        borderRadius: "16px",
        padding: "32px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
        gap: "28px",
        alignItems: "center",
        marginBottom: "28px",
      }}
    >
      <div>
        <span className="hero-label">WELCOME TO KAONTA</span>
        <h1 style={{ marginTop: "8px", marginBottom: "12px" }}>
          Gutom ka? <span>KaonTa!</span>
        </h1>
        <p style={{ marginBottom: "20px", lineHeight: 1.6 }}>
          Discover affordable meals around CTU Danao Campus, check student
          favorites, and manage your food entries in one place.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
          <Link to="/browse-food" className="primary-btn">
            Browse Food Spots →
          </Link>

          <Link
            to="/register"
            style={{
              padding: "12px 18px",
              color: "#b86b24",
              background: "#fff8ef",
              border: "1px solid #e3c29d",
              borderRadius: "9px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Register
          </Link>

          <Link
            to="/login"
            style={{
              padding: "12px 18px",
              color: "#514a42",
              background: "#faf8f5",
              border: "1px solid #ded8ce",
              borderRadius: "9px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Login
          </Link>
        </div>
      </div>

      <div
        style={{
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid #ece6dd",
          background: "#faf8f5",
        }}
      >
        <img
          src="https://images.cookjunkie.com/recipes/ab51de26fd2a7dcd30a858eb38995559fcf14970e3eab76ec583856e333e3ec4.jpg"
          alt="Filipino beef tapsilog with garlic rice and fried egg"
          style={{
            width: "100%",
            height: "240px",
            objectFit: "cover",
            display: "block",
          }}
        />
        <div style={{ padding: "12px 16px" }}>
          <strong style={{ display: "block", fontSize: "14px" }}>
            Budget Meals Around CTU Danao
          </strong>
          <span style={{ fontSize: "13px", color: "#6f675e" }}>
            Student-friendly prices and trusted spots
          </span>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
