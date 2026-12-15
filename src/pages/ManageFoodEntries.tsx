import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { getFoodEntries, getMyFoodEntries } from "../services/foodEntryService";
import type { FoodEntry } from "../types";
import AdminFoodEntries from "../components/FoodEntries/AdminFoodEntries";
import StudentFoodEntries from "../components/FoodEntries/StudentFoodEntries";

function ManageFoodEntries() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleLoaded, setRoleLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const loadEntries = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("You must be logged in.");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      const admin = profile.role === "admin";
      setIsAdmin(admin);

      const data = admin ? await getFoodEntries() : await getMyFoodEntries();

      setEntries(data);
      setRoleLoaded(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to load food entries.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  return (
    <section className="page-container browse-page">
      {roleLoaded && (
        <div className="browse-header">
          <span className="eyebrow">
            {isAdmin ? "ADMINISTRATION" : "STUDENT SUBMISSIONS"}
          </span>

          <h1>Manage Food Entries</h1>

          <p>
            {isAdmin
              ? "Review pending food submissions and approve or reject them."
              : "View, edit, or delete the food entries you have submitted. Editing an entry sets its status back to pending review."}
          </p>
        </div>
      )}

      {statusMsg && (
        <div className="form-feedback success" style={{ marginBottom: "20px" }}>
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="form-feedback error" style={{ marginBottom: "20px" }}>
          {errorMsg}
        </div>
      )}

      {!roleLoaded ? (
        <p>Loading food entries...</p>
      ) : isAdmin ? (
        <AdminFoodEntries
          entries={entries}
          loading={loading}
          onRefresh={loadEntries}
          onError={setErrorMsg}
          onStatus={setStatusMsg}
        />
      ) : (
        <StudentFoodEntries
          entries={entries}
          loading={loading}
          onRefresh={loadEntries}
          onError={setErrorMsg}
          onStatus={setStatusMsg}
        />
      )}
    </section>
  );
}

export default ManageFoodEntries;
