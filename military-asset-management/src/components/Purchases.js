import { useEffect, useState } from "react";
import api from "../api";

const initialForm = {
  base: "",
  equipmentType: "",
  quantity: 1,
  unitCost: 0,
  purchasedAt: "",
  note: ""
};

function Purchases({ filters, session }) {
  const [form, setForm] = useState(initialForm);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const fetchPurchases = async () => {
    try {
      const response = await api.get("/purchases", {
        params: {
          base: filters.base || undefined,
          equipmentType: filters.equipmentType || undefined,
          dateFrom: filters.dateFrom || undefined,
          dateTo: filters.dateTo || undefined
        }
      });
      setItems(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch purchases");
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, [filters.base, filters.dateFrom, filters.dateTo, filters.equipmentType]);

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/purchases", {
        ...form,
        purchasedAt: form.purchasedAt || undefined,
        base: form.base || filters.base
      });
      setForm(initialForm);
      setError("");
      fetchPurchases();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create purchase");
    }
  };

  return (
    <section className="card">
      <h3>Purchases</h3>
      {(session.role === "ADMIN" || session.role === "LOGISTICS_OFFICER" || session.role === "BASE_COMMANDER") && (
        <form className="form-grid" onSubmit={onSubmit}>
          <input
            placeholder="Base"
            value={form.base}
            onChange={(e) => setForm((prev) => ({ ...prev, base: e.target.value }))}
            required={!filters.base}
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
            type="number"
            min={0}
            placeholder="Unit Cost"
            value={form.unitCost}
            onChange={(e) => setForm((prev) => ({ ...prev, unitCost: Number(e.target.value) }))}
          />
          <input
            type="datetime-local"
            value={form.purchasedAt}
            onChange={(e) => setForm((prev) => ({ ...prev, purchasedAt: e.target.value }))}
          />
          <input
            placeholder="Note"
            value={form.note}
            onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
          />
          <button type="submit">Record Purchase</button>
        </form>
      )}

      {error && <p className="error-text">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Base</th>
            <th>Equipment</th>
            <th>Qty</th>
            <th>Unit Cost</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td>{new Date(item.purchasedAt).toLocaleString()}</td>
              <td>{item.base}</td>
              <td>{item.equipmentType}</td>
              <td>{item.quantity}</td>
              <td>{item.unitCost}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default Purchases;
