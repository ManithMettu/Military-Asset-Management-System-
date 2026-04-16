import { useEffect, useState } from "react";
import api from "../api";

const assignmentDefaults = {
  base: "",
  equipmentType: "",
  quantity: 1,
  assignedTo: "",
  assignedBy: "",
  assignedAt: "",
  note: ""
};

const expenditureDefaults = {
  base: "",
  equipmentType: "",
  quantity: 1,
  reason: "",
  expendedAt: ""
};

function Assignments({ filters }) {
  const [assignmentForm, setAssignmentForm] = useState(assignmentDefaults);
  const [expenditureForm, setExpenditureForm] = useState(expenditureDefaults);
  const [assignments, setAssignments] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const response = await api.get("/assignments", {
        params: { base: filters.base || undefined, equipmentType: filters.equipmentType || undefined }
      });
      setAssignments(response.data.assignments);
      setExpenditures(response.data.expenditures);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch assignments data");
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters.base, filters.equipmentType]);

  const submitAssignment = async (event) => {
    event.preventDefault();
    try {
      await api.post("/assignments/assign", {
        ...assignmentForm,
        base: assignmentForm.base || filters.base,
        assignedAt: assignmentForm.assignedAt || undefined
      });
      setAssignmentForm(assignmentDefaults);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record assignment");
    }
  };

  const submitExpenditure = async (event) => {
    event.preventDefault();
    try {
      await api.post("/assignments/expend", {
        ...expenditureForm,
        base: expenditureForm.base || filters.base,
        expendedAt: expenditureForm.expendedAt || undefined
      });
      setExpenditureForm(expenditureDefaults);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record expenditure");
    }
  };

  return (
    <section className="card">
      <h3>Assignments & Expenditures</h3>
      {error && <p className="error-text">{error}</p>}

      <div className="split">
        <form className="form-grid" onSubmit={submitAssignment}>
          <h4>Assign Asset</h4>
          <input
            placeholder="Base"
            value={assignmentForm.base}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, base: e.target.value }))}
            required={!filters.base}
          />
          <input
            placeholder="Equipment Type"
            value={assignmentForm.equipmentType}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, equipmentType: e.target.value }))}
            required
          />
          <input
            type="number"
            min={1}
            value={assignmentForm.quantity}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))}
            required
          />
          <input
            placeholder="Assigned To"
            value={assignmentForm.assignedTo}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, assignedTo: e.target.value }))}
            required
          />
          <input
            placeholder="Assigned By"
            value={assignmentForm.assignedBy}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, assignedBy: e.target.value }))}
          />
          <input
            type="datetime-local"
            value={assignmentForm.assignedAt}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, assignedAt: e.target.value }))}
          />
          <input
            placeholder="Note"
            value={assignmentForm.note}
            onChange={(e) => setAssignmentForm((prev) => ({ ...prev, note: e.target.value }))}
          />
          <button type="submit">Record Assignment</button>
        </form>

        <form className="form-grid" onSubmit={submitExpenditure}>
          <h4>Record Expenditure</h4>
          <input
            placeholder="Base"
            value={expenditureForm.base}
            onChange={(e) => setExpenditureForm((prev) => ({ ...prev, base: e.target.value }))}
            required={!filters.base}
          />
          <input
            placeholder="Equipment Type"
            value={expenditureForm.equipmentType}
            onChange={(e) => setExpenditureForm((prev) => ({ ...prev, equipmentType: e.target.value }))}
            required
          />
          <input
            type="number"
            min={1}
            value={expenditureForm.quantity}
            onChange={(e) => setExpenditureForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))}
            required
          />
          <input
            placeholder="Reason"
            value={expenditureForm.reason}
            onChange={(e) => setExpenditureForm((prev) => ({ ...prev, reason: e.target.value }))}
          />
          <input
            type="datetime-local"
            value={expenditureForm.expendedAt}
            onChange={(e) => setExpenditureForm((prev) => ({ ...prev, expendedAt: e.target.value }))}
          />
          <button type="submit">Record Expenditure</button>
        </form>
      </div>

      <h4>Assignment History</h4>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Base</th>
            <th>Equipment</th>
            <th>Qty</th>
            <th>Assigned To</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((item) => (
            <tr key={item._id}>
              <td>{new Date(item.assignedAt).toLocaleString()}</td>
              <td>{item.base}</td>
              <td>{item.equipmentType}</td>
              <td>{item.quantity}</td>
              <td>{item.assignedTo}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h4>Expenditure History</h4>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Base</th>
            <th>Equipment</th>
            <th>Qty</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          {expenditures.map((item) => (
            <tr key={item._id}>
              <td>{new Date(item.expendedAt).toLocaleString()}</td>
              <td>{item.base}</td>
              <td>{item.equipmentType}</td>
              <td>{item.quantity}</td>
              <td>{item.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default Assignments;
