import { useEffect, useState } from "react";
import api from "../api";

const initialForm = {
  fromBase: "",
  toBase: "",
  equipmentType: "",
  quantity: 1,
  transferredAt: "",
  reason: ""
};

function Transfers({ filters, session }) {
  const [form, setForm] = useState(initialForm);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const fetchTransfers = async () => {
    try {
      const response = await api.get("/transfers", {
        params: {
          base: filters.base || undefined,
          equipmentType: filters.equipmentType || undefined,
          dateFrom: filters.dateFrom || undefined,
          dateTo: filters.dateTo || undefined
        }
      });
      setItems(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch transfers");
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [filters.base, filters.dateFrom, filters.dateTo, filters.equipmentType]);

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/transfers", { ...form, transferredAt: form.transferredAt || undefined });
      setForm(initialForm);
      setError("");
      fetchTransfers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create transfer");
    }
  };

  return (
    <section className="card">
      <h3>Transfers</h3>
      {(session.role === "ADMIN" || session.role === "LOGISTICS_OFFICER" || session.role === "BASE_COMMANDER") && (
        <form className="form-grid" onSubmit={onSubmit}>
          <input
            placeholder="From Base"
            value={form.fromBase}
            onChange={(e) => setForm((prev) => ({ ...prev, fromBase: e.target.value }))}
            required
          />
          <input
            placeholder="To Base"
            value={form.toBase}
            onChange={(e) => setForm((prev) => ({ ...prev, toBase: e.target.value }))}
            required
          />
          <input
            placeholder="Equipment Type"
            value={form.equipmentType}
            onChange={(e) => setForm((prev) => ({ ...prev, equipmentType: e.target.value }))}
            required
          />
          <input
            type="number"
            min={1}
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))}
            required
          />
          <input
            type="datetime-local"
            value={form.transferredAt}
            onChange={(e) => setForm((prev) => ({ ...prev, transferredAt: e.target.value }))}
          />
          <input
            placeholder="Reason"
            value={form.reason}
            onChange={(e) => setForm((prev) => ({ ...prev, reason: e.target.value }))}
          />
          <button type="submit">Record Transfer</button>
        </form>
      )}

      {error && <p className="error-text">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>From</th>
            <th>To</th>
            <th>Equipment</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td>{new Date(item.transferredAt).toLocaleString()}</td>
              <td>{item.fromBase}</td>
              <td>{item.toBase}</td>
              <td>{item.equipmentType}</td>
              <td>{item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default Transfers;
