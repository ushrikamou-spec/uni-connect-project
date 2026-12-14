"use client";

import React, { useEffect, useState } from "react";

export default function ReviewApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [minMatch, setMinMatch] = useState(80);
  const [selectedApp, setSelectedApp] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");

  // Load applications from MongoDB
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/applications");
      const data = await res.json();
      setApplications(data.applications || []);
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Update single application status in MongoDB
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setApplications((prev) =>
          prev.map((app) =>
            app._id === id ? { ...app, status: newStatus } : app
          )
        );
        if (selectedApp && selectedApp._id === id) {
          setSelectedApp({ ...selectedApp, status: newStatus });
        }
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // Auto-Shortlist candidates meeting minimum skill match threshold
  const handleAutoShortlist = async () => {
    const eligible = applications.filter(
      (app) => app.status === "Pending" && (app.matchScore || 0) >= minMatch
    );

    if (eligible.length === 0) {
      alert(`No pending applicants found with match score >= ${minMatch}%.`);
      return;
    }

    for (const app of eligible) {
      await handleStatusChange(app._id, "Shortlisted");
    }
    alert(`Auto-shortlisted ${eligible.length} candidate(s) successfully!`);
  };

  const filteredApps =
    filterStatus === "All"
      ? applications
      : applications.filter((app) => app.status === filterStatus);

  return (
    <div style={{ padding: "24px", maxWidth: "1150px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: "700", color: "#0f172a", margin: 0 }}>
            Review Student Applications
          </h1>
          <p style={{ color: "#64748b", marginTop: "4px" }}>
            Inspect CVs, evaluate skill match, and shortlist candidates in real time.
          </p>
        </div>

        {/* Auto-Shortlist Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f1f5f9", padding: "10px 14px", borderRadius: "10px" }}>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>
            Min Match %:
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
            style={{ width: "65px", padding: "6px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          />
          <button
            onClick={handleAutoShortlist}
            style={{
              background: "#0d9488",
              color: "#fff",
              border: "none",
              padding: "8px 14px",
              borderRadius: "6px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            ⚡ Auto-Shortlist
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
        {["All", "Pending", "Shortlisted", "Rejected"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            style={{
              padding: "7px 14px",
              borderRadius: "20px",
              border: "1px solid #cbd5e1",
              background: filterStatus === tab ? "#0f172a" : "#fff",
              color: filterStatus === tab ? "#fff" : "#334155",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Applications Table */}
      {loading ? (
        <p>Loading applications from MongoDB...</p>
      ) : filteredApps.length === 0 ? (
        <div style={{ padding: "32px", textAlign: "center", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
          No applications found in this category.
        </div>
      ) : (
        <div style={{ overflowX: "auto", background: "#fff", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              <tr>
                <th style={{ padding: "12px 16px" }}>Student</th>
                <th style={{ padding: "12px 16px" }}>Project</th>
                <th style={{ padding: "12px 16px" }}>CGPA</th>
                <th style={{ padding: "12px 16px" }}>Skill Match</th>
                <th style={{ padding: "12px 16px" }}>Status</th>
                <th style={{ padding: "12px 16px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <tr key={app._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontWeight: "600", color: "#0f172a" }}>{app.studentName}</div>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>ID: {app.studentId}</div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: "14px" }}>{app.opportunityTitle}</td>
                  <td style={{ padding: "12px 16px", fontWeight: "600" }}>{app.cgpa}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ background: "#ccfbf1", color: "#0f766e", padding: "3px 8px", borderRadius: "6px", fontWeight: "600", fontSize: "13px" }}>
                      {app.matchScore || 85}%
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "700",
                        background:
                          app.status === "Shortlisted"
                            ? "#dcfce7"
                            : app.status === "Rejected"
                            ? "#fee2e2"
                            : "#fef3c7",
                        color:
                          app.status === "Shortlisted"
                            ? "#166534"
                            : app.status === "Rejected"
                            ? "#991b1b"
                            : "#92400e",
                      }}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button
                      onClick={() => setSelectedApp(app)}
                      style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontSize: "13px" }}
                    >
                      📄 View CV & SOP
                    </button>
                    <button
                      onClick={() => handleStatusChange(app._id, "Shortlisted")}
                      style={{ padding: "6px 10px", borderRadius: "6px", border: "none", background: "#16a34a", color: "#fff", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}
                    >
                      Shortlist
                    </button>
                    <button
                      onClick={() => handleStatusChange(app._id, "Rejected")}
                      style={{ padding: "6px 10px", borderRadius: "6px", border: "none", background: "#dc2626", color: "#fff", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for SOP & PDF CV Preview */}
      {selectedApp && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 50,
            padding: "20px",
          }}
        >
          <div style={{ background: "#fff", borderRadius: "12px", width: "100%", maxWidth: "750px", maxHeight: "90vh", overflowY: "auto", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "20px" }}>
                {selectedApp.studentName} ({selectedApp.studentId})
              </h2>
              <button
                onClick={() => setSelectedApp(null)}
                style={{ background: "#e2e8f0", border: "none", borderRadius: "6px", padding: "6px 12px", cursor: "pointer", fontWeight: "700" }}
              >
                ✕ Close
              </button>
            </div>

            <p style={{ margin: "6px 0", color: "#475569" }}>
              <strong>Applied For:</strong> {selectedApp.opportunityTitle} | <strong>CGPA:</strong> {selectedApp.cgpa}
            </p>
            <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", margin: "12px 0", border: "1px solid #e2e8f0" }}>
              <strong>Statement of Purpose (SOP):</strong>
              <p style={{ marginTop: "6px", color: "#334155", lineHeight: "1.5" }}>{selectedApp.sop}</p>
            </div>

            {selectedApp.cvDataUrl ? (
              <div>
                <strong>Uploaded PDF CV ({selectedApp.cvFileName || "CV.pdf"}):</strong>
                <iframe
                  src={selectedApp.cvDataUrl}
                  title="Student PDF CV"
                  style={{ width: "100%", height: "380px", border: "1px solid #cbd5e1", borderRadius: "8px", marginTop: "8px" }}
                />
              </div>
            ) : (
              <p style={{ color: "#94a3b8", fontStyle: "italic" }}>No PDF CV attached by this applicant.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}