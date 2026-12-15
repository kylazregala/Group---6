import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import type { FoodEntry } from "../../types";
import { getFoodEntries } from "../../services/foodEntryService";
import TextTableList from "../../components/TextTableList";

function AdminDashboard() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    if (!location.hash) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      return;
    }

    const sectionId = location.hash.substring(1);

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [location.hash, loading]);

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

  const pendingEntries = entries
    .filter((entry) => entry.status === "pending")
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );

  const approvedEntries = entries
    .filter((entry) => entry.status === "approved")
    .sort(
      (a, b) =>
        (b.reviewed_at ? new Date(b.reviewed_at).getTime() : 0) -
        (a.reviewed_at ? new Date(a.reviewed_at).getTime() : 0),
    );

  return (
    <div className="admin-container">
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
                <TextTableList
                  headers={[
                    "Food Name",
                    "Cost",
                    "Category",
                    "Location",
                    "Submitted By",
                    "Submission Date/Time",
                    "Status",
                  ]}
                  emptyMessage="No pending entries found."
                  rowsPerPage={6}
                  resetKey="pending"
                >
                  {pendingEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td>{entry.food_name}</td>
                      <td>₱{entry.price}</td>
                      <td>{entry.food_category}</td>
                      <td>{entry.location_category}</td>
                      <td>{entry.username}</td>
                      <td>{new Date(entry.updated_at).toLocaleString()}</td>
                      <td>
                        <span className="pending-badge">Pending</span>
                      </td>
                    </tr>
                  ))}
                </TextTableList>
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
                <TextTableList
                  headers={[
                    "Food Name",
                    "Cost",
                    "Category",
                    "Location",
                    "Approved By",
                    "Approval Date/Time",
                    "Status",
                  ]}
                  emptyMessage="No approved entries found."
                  rowsPerPage={6}
                  resetKey="approved"
                >
                  {approvedEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td>{entry.food_name}</td>
                      <td>₱{entry.price}</td>
                      <td>{entry.food_category}</td>
                      <td>{entry.location_category}</td>
                      <td>{entry.reviewed_by ?? "N/A"}</td>
                      <td>
                        {entry.reviewed_at
                          ? new Date(entry.reviewed_at).toLocaleString()
                          : "N/A"}
                      </td>
                      <td>
                        <span className="approved-badge">Approved</span>
                      </td>
                    </tr>
                  ))}
                </TextTableList>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
