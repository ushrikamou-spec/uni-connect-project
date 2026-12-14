"use client";

import React, { useEffect, useState } from "react";

export default function LostAndFoundPage() {
  const [items, setItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    type: "found",
    title: "",
    category: "ID Card",
    location: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
    reporterName: "",
    reporterId: "",
    contactInfo: "",
  });

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/lost-found");
      const data = await res.json();
      setItems(data.items || []);
      if (data.currentUser) {
        setCurrentUser(data.currentUser);
        setFormData((prev) => ({
          ...prev,
          reporterName: prev.reporterName || data.currentUser.name || "",
        }));
      }
    } catch (err) {
      console.error("Error loading lost & found items:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/lost-found", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to publish report.");
        return;
      }

      setItems((prev) => [data.item, ...prev]);
      setShowForm(false);
      setFormData((prev) => ({
        ...prev,
        title: "",
        location: "",
        description: "",
      }));
    } catch (err) {
      console.error("Failed to post item:", err);
    }
  };

  const handleStatusUpdate = async (item, newStatus) => {
    let officeLocation = "";
    if (newStatus === "Handed Over to NSU Office") {
      const chosen = window.prompt(
        "Which NSU office did you deposit the item at?",
        "NSU Main Gate Security / Lost & Found Desk"
      );
      if (!chosen) return;
      officeLocation = chosen;
    }

    try {
      const res = await fetch("/api/lost-found", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item._id,
          status: newStatus,
          officeLocation,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) => prev.map((it) => (it._id === item._id ? data.item : it)));
      } else {
        alert(data.error || "Unauthorized action.");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDeletePost = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );
    if (!confirmed) return;

    try {
      const res = await fetch("/api/lost-found", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item._id }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) => prev.filter((it) => it._id !== item._id));
      } else {
        alert(data.error || "Unauthorized action.");
      }
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesTab =
      filter === "all"
        ? true
        : filter === "office"
        ? item.status === "Handed Over to NSU Office"
        : item.type === filter;

    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.location && item.location.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.reporterName && item.reporterName.toLowerCase().includes(q));

    return matchesTab && matchesCategory && matchesSearch;
  });

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Handed Over to NSU Office":
        return { background: "#dbeafe", color: "#1e40af" };
      case "Claimed":
        return { background: "#fef3c7", color: "#92400e" };
      case "Resolved":
        return { background: "#dcfce7", color: "#166534" };
      default:
        return { background: "#f1f5f9", color: "#334155" };
    }
  };

  return (
    <div style={{ maxWidth: "1120px", margin: "0 auto", padding: "28px 20px", fontFamily: "sans-serif" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "22px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#0f172a", margin: 0 }}>
              NSU Lost & Found Hub
            </h1>
            {currentUser && (
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  background: currentUser.role === "faculty" ? "#e0e7ff" : "#dcfce7",
                  color: currentUser.role === "faculty" ? "#3730a3" : "#166534",
                }}
              >
                Logged in as {currentUser.name} ({currentUser.role})
              </span>
            )}
          </div>
          <p style={{ color: "#64748b", marginTop: "6px" }}>
            Search lost belongings, post found items, or track items handed over to the NSU Security Office.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: "#0d9488",
            color: "#fff",
            border: "none",
            padding: "11px 18px",
            borderRadius: "8px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          {showForm ? "✕ Close Form" : "+ Report Lost / Found Item"}
        </button>
      </div>

      {/* Report Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: "24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "14px",
          }}
        >
          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Report Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            >
              <option value="found">I Found Something</option>
              <option value="lost">I Lost Something</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Item Title</label>
            <input
              required
              placeholder="e.g., Ear Ring / NSU ID Card"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            >
              <option value="ID Card">ID Card</option>
              <option value="Electronics">Electronics</option>
              <option value="Wallet/Bag">Wallet/Bag</option>
              <option value="Books/Notes">Books/Notes</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Campus Location</label>
            <input
              required
              placeholder="e.g., SAC 304 / Library 4th Floor"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Date</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Your Name</label>
            <input
              required
              placeholder="e.g., Dr. Ayman"
              value={formData.reporterName}
              onChange={(e) => setFormData({ ...formData, reporterName: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>NSU ID / Faculty Initial</label>
            <input
              required
              placeholder="e.g., 2211456042"
              value={formData.reporterId}
              onChange={(e) => setFormData({ ...formData, reporterId: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Contact (Phone / NSU Email)</label>
            <input
              required
              placeholder="e.g., 017XXXXXXXX"
              value={formData.contactInfo}
              onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div style={{ gridColumn: "1 / -1" }}>
            <label style={{ fontSize: "13px", fontWeight: "600" }}>Description</label>
            <textarea
              required
              rows={2}
              placeholder="Add identifying details (color, brand, room number)..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", marginTop: "4px" }}
            />
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              style={{
                background: "#0f172a",
                color: "#fff",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Publish Report
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div
        style={{
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "14px",
          marginBottom: "18px",
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 Search by item name, room (e.g. SAC304), keyword..."
          style={{
            flex: "1 1 280px",
            padding: "10px 14px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "14px",
            background: "#fff",
          }}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "14px",
            background: "#fff",
            fontWeight: "600",
          }}
        >
          <option value="All">All Categories</option>
          <option value="ID Card">ID Card</option>
          <option value="Electronics">Electronics</option>
          <option value="Wallet/Bag">Wallet/Bag</option>
          <option value="Books/Notes">Books/Notes</option>
          <option value="Other">Other</option>
        </select>

        {(searchQuery || selectedCategory !== "All" || filter !== "all") && (
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setFilter("all");
            }}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              background: "#fff",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Filter Tabs + Result Counter */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {[
            { key: "all", label: "All Items" },
            { key: "found", label: "Found Items" },
            { key: "lost", label: "Lost Items" },
            { key: "office", label: "🏢 At NSU Office" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              style={{
                padding: "8px 16px",
                borderRadius: "20px",
                border: "1px solid #cbd5e1",
                background: filter === tab.key ? "#0f172a" : "#fff",
                color: filter === tab.key ? "#fff" : "#334155",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>
          Showing {filteredItems.length} of {items.length} report(s)
        </span>
      </div>

      {/* Items Grid */}
      {loading ? (
        <p>Loading Lost & Found items...</p>
      ) : filteredItems.length === 0 ? (
        <div style={{ padding: "36px", textAlign: "center", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", color: "#64748b" }}>
          No matching items found. Try a different keyword or reset filters.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "18px" }}>
          {filteredItems.map((item) => {
            const badge = getStatusBadgeStyle(item.status);

            return (
              <div
                key={item._id}
                style={{
                  background: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "18px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        textTransform: "uppercase",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        background: item.type === "found" ? "#ccfbf1" : "#fee2e2",
                        color: item.type === "found" ? "#0f766e" : "#991b1b",
                      }}
                    >
                      {item.type} · {item.category}
                    </span>

                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: "700",
                        padding: "3px 10px",
                        borderRadius: "12px",
                        background: badge.background,
                        color: badge.color,
                      }}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", margin: "0 0 6px 0" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 10px 0", lineHeight: "1.45" }}>
                    {item.description}
                  </p>

                  <div style={{ fontSize: "13px", color: "#334155", background: "#f8fafc", padding: "10px", borderRadius: "8px", marginBottom: "12px" }}>
                    <div><strong>Location:</strong> {item.location} ({item.date})</div>
                    <div><strong>Posted by:</strong> {item.reporterName} ({item.reporterId})</div>
                    <div><strong>Contact:</strong> {item.contactInfo}</div>
                    {item.status === "Handed Over to NSU Office" && (
                      <div style={{ marginTop: "6px", color: "#1e40af", fontWeight: "600" }}>
                        🏢 Deposited at: {item.officeLocation}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "12px" }}>
                  {item.isOwner ? (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {item.type === "found" && item.status !== "Resolved" && (
                        <>
                          {item.status === "Open" && (
                            <button
                              onClick={() =>
                                handleStatusUpdate(item, "Handed Over to NSU Office")
                              }
                              style={{
                                flex: 1,
                                background: "#2563eb",
                                color: "#fff",
                                border: "none",
                                padding: "7px 10px",
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: "600",
                                cursor: "pointer",
                              }}
                            >
                              🏢 Hand Over to NSU Office
                            </button>
                          )}

                          <button
                            onClick={() => handleStatusUpdate(item, "Resolved")}
                            style={{
                              background: "#16a34a",
                              color: "#fff",
                              border: "none",
                              padding: "7px 10px",
                              borderRadius: "6px",
                              fontSize: "12px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                          >
                            ✓ Resolved
                          </button>
                        </>
                      )}

                      {item.type === "lost" && item.status !== "Resolved" && (
                        <>
                          {item.status === "Open" && (
                            <button
                              onClick={() => handleStatusUpdate(item, "Claimed")}
                              style={{
                                background: "#f59e0b",
                                color: "#fff",
                                border: "none",
                                padding: "7px 10px",
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: "600",
                                cursor: "pointer",
                              }}
                            >
                              Mark Claimed
                            </button>
                          )}

                          <button
                            onClick={() => handleStatusUpdate(item, "Resolved")}
                            style={{
                              background: "#16a34a",
                              color: "#fff",
                              border: "none",
                              padding: "7px 10px",
                              borderRadius: "6px",
                              fontSize: "12px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                          >
                            ✓ Resolved
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => handleDeletePost(item)}
                        style={{
                          background: "#dc2626",
                          color: "#fff",
                          border: "none",
                          padding: "7px 10px",
                          borderRadius: "6px",
                          fontSize: "12px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  ) : (
                    <div style={{ fontSize: "12px", color: "#64748b", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>🔒 Only poster can update status</span>
                      <span style={{ fontWeight: "600", color: "#0d9488" }}>
                        {item.status === "Handed Over to NSU Office"
                          ? "Collect from Office"
                          : "Contact to Claim"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}