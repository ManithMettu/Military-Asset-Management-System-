import { useEffect, useState } from "react";
import api from "../api";

const cards = [
  { key: "openingBalance", label: "Opening Balance" },
  { key: "closingBalance", label: "Closing Balance" },
  { key: "netMovement", label: "Net Movement", clickable: true },
  { key: "assigned", label: "Assigned" },
  { key: "expended", label: "Expended" }
];

function Dashboard({ filters }) {
  const [metrics, setMetrics] = useState(null);
  const [details, setDetails] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const params = {
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    base: filters.base || undefined,
    equipmentType: filters.equipmentType || undefined
  };

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await api.get("/dashboard", { params });
        setMetrics(response.data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      }
    };
    fetchMetrics();
  }, [filters.base, filters.dateFrom, filters.dateTo, filters.equipmentType]);

  const openNetMovementDetails = async () => {
    try {
      const response = await api.get("/dashboard/net-movement-details", { params });
      setDetails(response.data);
      setShowModal(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch movement details");
    }
  };

  return (
    <section className="card">
      <h3>Dashboard Metrics</h3>
      {error && <p className="error-text">{error}</p>}
      <div className="grid">
        {cards.map((item) => (
          <div
            key={item.key}
            className={`metric-card ${item.clickable ? "interactive" : ""}`}
            onClick={item.clickable ? openNetMovementDetails : undefined}
          >
            <span>{item.label}</span>
            <strong>{metrics ? metrics[item.key] : "..."}</strong>
          </div>
        ))}
      </div>

      {showModal && details && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h4>Net Movement Details</h4>
            <div className="detail-columns">
              <article>
                <h5>Purchases</h5>
                <ul>
                  {details.purchases.map((item) => (
                    <li key={item._id}>
                      {item.base} | {item.equipmentType} | Qty {item.quantity}
                    </li>
                  ))}
                </ul>
              </article>
              <article>
                <h5>Transfer In</h5>
                <ul>
                  {details.transferIn.map((item) => (
                    <li key={item._id}>
                      {item.fromBase} -&gt; {item.toBase} | {item.equipmentType} | Qty {item.quantity}
                    </li>
                  ))}
                </ul>
              </article>
              <article>
                <h5>Transfer Out</h5>
                <ul>
                  {details.transferOut.map((item) => (
                    <li key={item._id}>
                      {item.fromBase} -&gt; {item.toBase} | {item.equipmentType} | Qty {item.quantity}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
            <button onClick={() => setShowModal(false)}>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}

export default Dashboard;
