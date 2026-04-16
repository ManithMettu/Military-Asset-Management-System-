import { useMemo, useState } from "react";
import api from "./api";
import Dashboard from "./components/Dashboard";
import Purchases from "./components/Purchases";
import Transfers from "./components/Transfers";
import Assignments from "./components/Assignments";

const defaultFilters = {
  dateFrom: "",
  dateTo: "",
  base: "",
  equipmentType: ""
};

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [filters, setFilters] = useState(defaultFilters);
  const [session, setSession] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const canAccessAssignments = session?.role === "ADMIN" || session?.role === "BASE_COMMANDER";
  const navigation = useMemo(
    () =>
      [
        { id: "dashboard", label: "Dashboard" },
        { id: "purchases", label: "Purchases" },
        { id: "transfers", label: "Transfers" },
        canAccessAssignments ? { id: "assignments", label: "Assignments & Expenditures" } : null
      ].filter(Boolean),
    [canAccessAssignments]
  );

  const handleLogin = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post("/auth/login", loginForm);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      setSession(response.data.user);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setSession(null);
    setActivePage("dashboard");
  };

  if (!session) {
    return (
      <div className="login-page">
        <form className="card login-card" onSubmit={handleLogin}>
          <h1>Military Asset Management</h1>
          <p>Sign in with your assigned credentials.</p>
          {error && <p className="error-text">{error}</p>}
          <input
            type="email"
            placeholder="Email"
            value={loginForm.email}
            onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={loginForm.password}
            onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
            required
          />
          <button type="submit">Login</button>
          <small>Default seeded admin: admin@military.local / Admin@123</small>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h2>Military Asset Management System</h2>
          <p>
            Role: <strong>{session.role}</strong>
            {session.assignedBase ? ` | Base: ${session.assignedBase}` : ""}
          </p>
        </div>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <section className="card filters">
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
        />
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Base (e.g. Alpha)"
          value={filters.base}
          onChange={(e) => setFilters((prev) => ({ ...prev, base: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Equipment Type (e.g. Rifles)"
          value={filters.equipmentType}
          onChange={(e) => setFilters((prev) => ({ ...prev, equipmentType: e.target.value }))}
        />
      </section>

      <nav className="nav-tabs">
        {navigation.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActivePage(tab.id)}
            className={activePage === tab.id ? "active" : ""}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activePage === "dashboard" && <Dashboard filters={filters} />}
      {activePage === "purchases" && <Purchases filters={filters} session={session} />}
      {activePage === "transfers" && <Transfers filters={filters} session={session} />}
      {activePage === "assignments" && canAccessAssignments && (
        <Assignments filters={filters} session={session} />
      )}
    </div>
  );
}

export default App;
