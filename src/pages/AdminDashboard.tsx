import { useEffect, useState } from "react";
import type { FoodEntry } from "../types";
import { getFoodEntries } from "../services/foodEntryService";

function AdminDashboard() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getFoodEntries();
        setEntries(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchEntries();
  }, []);

  const pendingEntries = entries.filter((entry) => entry.status === "pending");

  const approvedEntries = entries.filter(
    (entry) => entry.status === "approved",
  );

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <h2>KaonTa</h2>
        <p className="sidebar-label">ADMIN PANEL</p>

        <nav>
          <a href="#dashboard" className="active">
            Dashboard
          </a>
          <a href="#moderation">Approve Entries</a>
          <a href="#approved">Approved Entries</a>
        </nav>

        <a href="/" className="logout-link">
          Logout
        </a>
      </aside>

      <main className="admin-main" id="dashboard">
        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage and monitor food submissions.</p>
          </div>

          <span className="admin-badge">Administrator</span>
        </header>

        {loading && <p className="info-message">Loading dashboard data...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <>
            {/* SUMMARY CARDS */}

            <section className="summary-section">
              <div className="summary-card pending-card">
                <p>Pending Entries</p>
                <h2>{pendingEntries.length}</h2>
              </div>

              <div className="summary-card approved-card">
                <p>Recently Approved Entries</p>
                <h2>{approvedEntries.length}</h2>
              </div>
            </section>

            {/* MODERATION LIST */}

            <section className="dashboard-panel" id="moderation">
              <div className="panel-header">
                <div>
                  <h2>Entries to Approve</h2>
                  <p>Food submissions waiting for review.</p>
                </div>

                <span className="pending-badge">
                  {pendingEntries.length} Pending
                </span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Food Name</th>
                      <th>Cost</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Submitted By</th>
                      <th>Submission Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pendingEntries.length > 0 ? (
                      pendingEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td>{entry.food_name}</td>
                          <td>₱{entry.price}</td>
                          <td>{entry.food_category}</td>
                          <td>{entry.location_category}</td>
                          <td>{entry.username}</td>
                          <td>
                            {new Date(entry.created_at).toLocaleDateString()}
                          </td>
                          <td>
                            <span className="pending-badge">Pending</span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6}>No pending entries found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* APPROVED ENTRIES */}

            <section className="dashboard-panel" id="approved">
              <div className="panel-header">
                <div>
                  <h2>Recently Approved Entries</h2>
                  <p>Food entries approved by administrators.</p>
                </div>

                <span className="approved-badge">
                  {approvedEntries.length} Approved
                </span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Food Name</th>
                      <th>Cost</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Approved By</th>
                      <th>Approval Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {approvedEntries.length > 0 ? (
                      approvedEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td>{entry.food_name}</td>
                          <td>₱{entry.price}</td>
                          <td>{entry.food_category}</td>
                          <td>{entry.location_category}</td>
                          <td>{entry.reviewed_by ?? "N/A"}</td>
                          <td>
                            {entry.reviewed_at
                              ? new Date(entry.reviewed_at).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td>
                            <span className="approved-badge">Approved</span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6}>No approved entries found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer className="admin-footer">KaonTa Admin Dashboard</footer>
      </main>
    </div>
  );
}

export default AdminDashboard;