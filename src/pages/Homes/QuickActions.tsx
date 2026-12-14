
import { Link } from "react-router-dom";

function QuickActions() {
  return (
    <section
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "18px",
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
        <h3 style={{ marginBottom: "8px" }}>Budget-Friendly</h3>
        <p style={{ fontSize: "14px", lineHeight: 1.55, marginBottom: "14px" }}>
          Find meals that fit your daily allowance between classes.
        </p>
        <Link
          to="/browse-food"
          style={{ color: "#b86b24", fontWeight: 600, fontSize: "14px" }}
        >
          Go to Browse Food →
        </Link>
      </div>

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e6dfd5",
          borderRadius: "14px",
          padding: "22px",
        }}
      >
        <h3 style={{ marginBottom: "8px" }}>Share a Spot</h3>
        <p style={{ fontSize: "14px", lineHeight: 1.55, marginBottom: "14px" }}>
          Know a great and affordable food spot? Submit a new entry here.
        </p>
        <Link
          to="/add-food"
          style={{ color: "#b86b24", fontWeight: 600, fontSize: "14px" }}
        >
          Add Food Entry →
        </Link>
      </div>

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e6dfd5",
          borderRadius: "14px",
          padding: "22px",
        }}
      >
        <h3 style={{ marginBottom: "8px" }}>About & Contact</h3>
        <p style={{ fontSize: "14px", lineHeight: 1.55, marginBottom: "14px" }}>
          Learn more about KaonTa or reach out to the team on their dedicated
          pages.
        </p>
        <div
          style={{
            display: "flex",
            gap: "14px",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          <Link to="/about" style={{ color: "#b86b24" }}>
            About Page →
          </Link>
          <Link to="/contact" style={{ color: "#b86b24" }}>
            Contact Page →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default QuickActions;
