import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./AdminDashboard.css";
import { motion, AnimatePresence } from "framer-motion";

function AdminDashboard() {
  const [view, setView] = useState("overview");

  const [users, setUsers] = useState([]);
  const [found, setFound] = useState([]);

  const [stats, setStats] = useState({ users: 0, found: 0, allotted: 0 });

  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  // search + filters
  const [userQuery, setUserQuery] = useState("");
  const [foundQuery, setFoundQuery] = useState("");
  const [allottedFilter, setAllottedFilter] = useState("all"); // all | yes | no

  // pagination (simple)
  const [pageUsers, setPageUsers] = useState(1);
  const [pageFound, setPageFound] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line
  }, []);

  const handleUnauthorized = () => {
    alert("Unauthorized Access. Please login again.");
    localStorage.removeItem("adminToken");
    window.location.href = "/admin/login";
  };

  const setError = (msg) => {
    setErrMsg(msg || "Something went wrong");
    setTimeout(() => setErrMsg(""), 2500);
  };

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/dashboard");
      setStats(res.data?.stats || { users: 0, found: 0, allotted: 0 });
    } catch (err) {
      if (err?.response?.status === 401) return handleUnauthorized();
      setError("Failed to load overview");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data || []);
      setPageUsers(1);
    } catch (err) {
      if (err?.response?.status === 401) return handleUnauthorized();
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const loadFound = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/found");
      setFound(res.data || []);
      setPageFound(1);
    } catch (err) {
      if (err?.response?.status === 401) return handleUnauthorized();
      setError("Failed to load found items");
    } finally {
      setLoading(false);
    }
  };

  const removeUser = async (id) => {
    if (!window.confirm("Remove this user?")) return;
    try {
      await API.delete(`/admin/user/${id}`);
      await loadUsers();
      await loadOverview();
    } catch (err) {
      if (err?.response?.status === 401) return handleUnauthorized();
      setError("Error removing user");
    }
  };

  const toggleAllotted = async (item) => {
    try {
      await API.patch(`/admin/found/${item._id}`, { allotted: !item.allotted });
      await loadFound();
      await loadOverview();
    } catch (err) {
      if (err?.response?.status === 401) return handleUnauthorized();
      setError("Error updating item");
    }
  };

  const removeFound = async (id) => {
    if (!window.confirm("Delete this found item?")) return;
    try {
      await API.delete(`/admin/found/${id}`);
      await loadFound();
      await loadOverview();
    } catch (err) {
      if (err?.response?.status === 401) return handleUnauthorized();
      setError("Error deleting item");
    }
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    window.location.href = "/admin/login";
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString();
  };

  // ✅ Redirect functions for Overview cards
  const goUsers = () => {
    setView("users");
    loadUsers();
  };

  const goFound = (filter = "all") => {
    setAllottedFilter(filter);
    setView("found");
    loadFound();
  };

  // ----- Derived lists (search/filter/pagination) -----
  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const name = (u.name || "").toLowerCase();
      const enroll = (u.enrollment || "").toLowerCase();
      const dept = (u.department || "").toLowerCase();
      const branch = (u.branch || "").toLowerCase();
      return (
        name.includes(q) ||
        enroll.includes(q) ||
        dept.includes(q) ||
        branch.includes(q)
      );
    });
  }, [users, userQuery]);

  const pagedUsers = useMemo(() => {
    const start = (pageUsers - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, pageUsers]);

  const usersTotalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));

  const filteredFound = useMemo(() => {
    const q = foundQuery.trim().toLowerCase();
    let list = found;

    if (allottedFilter !== "all") {
      const want = allottedFilter === "yes";
      list = list.filter((f) => !!f.allotted === want);
    }

    if (!q) return list;

    return list.filter((f) => {
      const itemName = (f.itemName || "").toLowerCase();
      const place = (f.placeFound || "").toLowerCase();
      const founderName = (f.founder?.name || "").toLowerCase();
      const founderEnroll = (f.founder?.enrollment || "").toLowerCase();
      return (
        itemName.includes(q) ||
        place.includes(q) ||
        founderName.includes(q) ||
        founderEnroll.includes(q)
      );
    });
  }, [found, foundQuery, allottedFilter]);

  const pagedFound = useMemo(() => {
    const start = (pageFound - 1) * pageSize;
    return filteredFound.slice(start, start + pageSize);
  }, [filteredFound, pageFound]);

  const foundTotalPages = Math.max(1, Math.ceil(filteredFound.length / pageSize));

  return (
    <motion.div
      className="admin-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="admin-header">
        <div className="title-wrap">
          <h1>Admin Panel</h1>
          <p className="subtitle">Manage users and found items</p>
        </div>

        <div className="header-actions">
          <button className="btn-ghost" onClick={() => window.location.reload()}>
            Refresh
          </button>
          <button className="btn-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {errMsg && <div className="toast">{errMsg}</div>}

      <div className="admin-content">
        <nav className="admin-nav">
          <button
            className={view === "overview" ? "active" : ""}
            onClick={() => {
              setView("overview");
              loadOverview();
            }}
          >
            Overview
          </button>

          <button
            className={view === "users" ? "active" : ""}
            onClick={() => {
              setView("users");
              loadUsers();
            }}
          >
            Users
          </button>

          <button
            className={view === "found" ? "active" : ""}
            onClick={() => {
              setView("found");
              loadFound();
            }}
          >
            Found/Allotted Items
          </button>
        </nav>

        <section className="admin-panel">
          {loading && (
            <div className="skeleton">
              <div className="sk-line" />
              <div className="sk-line" />
              <div className="sk-line" />
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {view === "overview" && (
                <div className="overview">
                  <div className="overview-cards">
                    <motion.div
                      className="card card-click"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={goUsers}
                      title="Open Users"
                    >
                      <h3>Total Users</h3>
                      <p>{stats.users}</p>
                    </motion.div>

                    <motion.div
                      className="card card-click"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.05 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => goFound("all")}
                      title="Open Found Items"
                    >
                      <h3>Found/Allotted Items</h3>
                      <p>{stats.found}</p>
                    </motion.div>

                    <motion.div
                      className="card card-click"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.1 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => goFound("yes")}
                      title="Show Allotted Items"
                    >
                      <h3>Allotted</h3>
                      <p>{stats.allotted}</p>
                    </motion.div>
                  </div>

                  <div className="hint">
                    Tip: Click cards to open details.
                  </div>
                </div>
              )}

              {view === "users" && (
                <div>
                  <div className="panel-top">
                    <h2>Users</h2>

                    <div className="tools">
                      <input
                        className="search"
                        placeholder="Search by name / enrollment / department / branch…"
                        value={userQuery}
                        onChange={(e) => setUserQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="empty">No users found.</div>
                  ) : (
                    <>
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Enrollment</th>
                            <th>Department</th>
                            <th>Branch</th>
                            <th className="right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedUsers.map((u) => (
                            <tr key={u._id}>
                              <td>{u.name}</td>
                              <td>{u.enrollment}</td>
                              <td>{u.department}</td>
                              <td>{u.branch}</td>
                              <td className="right">
                                <button
                                  className="btn-danger"
                                  onClick={() => removeUser(u._id)}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div className="pager">
                        <button
                          className="btn-ghost"
                          disabled={pageUsers === 1}
                          onClick={() => setPageUsers((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        <span>
                          Page <b>{pageUsers}</b> / {usersTotalPages}
                        </span>
                        <button
                          className="btn-ghost"
                          disabled={pageUsers === usersTotalPages}
                          onClick={() =>
                            setPageUsers((p) => Math.min(usersTotalPages, p + 1))
                          }
                        >
                          Next
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {view === "found" && (
                <div>
                  <div className="panel-top">
                    <h2>Found/Allotted Items</h2>

                    <div className="tools">
                      <select
                        className="select"
                        value={allottedFilter}
                        onChange={(e) => setAllottedFilter(e.target.value)}
                        title="Allotted Filter"
                      >
                        <option value="all">All</option>
                        <option value="yes">Allotted</option>
                        <option value="no">Unallotted</option>
                      </select>

                      <input
                        className="search"
                        placeholder="Search item / place / founder…"
                        value={foundQuery}
                        onChange={(e) => setFoundQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  {filteredFound.length === 0 ? (
                    <div className="empty">No found items.</div>
                  ) : (
                    <>
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Item</th>
                            <th>Founder</th>
                            <th>Place</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th className="right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedFound.map((f) => (
                            <tr key={f._id}>
                              <td>{f.itemName}</td>
                              <td>
                                {f.founder?.name}{" "}
                                <span className="muted">
                                  ({f.founder?.enrollment})
                                </span>
                              </td>
                              <td>{f.placeFound}</td>
                              <td>{formatDate(f.dateFound)}</td>
                              <td>
                                <span className={f.allotted ? "badge ok" : "badge warn"}>
                                  {f.allotted ? "Allotted" : "Unallotted"}
                                </span>
                              </td>
                              <td className="right">
                                <button className="btn" onClick={() => toggleAllotted(f)}>
                                  {f.allotted ? "Mark Unallotted" : "Mark Allotted"}
                                </button>
                                <button
                                  className="btn-danger"
                                  onClick={() => removeFound(f._id)}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div className="pager">
                        <button
                          className="btn-ghost"
                          disabled={pageFound === 1}
                          onClick={() => setPageFound((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        <span>
                          Page <b>{pageFound}</b> / {foundTotalPages}
                        </span>
                        <button
                          className="btn-ghost"
                          disabled={pageFound === foundTotalPages}
                          onClick={() =>
                            setPageFound((p) => Math.min(foundTotalPages, p + 1))
                          }
                        >
                          Next
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </motion.div>
  );
}

export default AdminDashboard;
