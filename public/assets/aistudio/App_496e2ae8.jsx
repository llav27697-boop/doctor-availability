
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8001";

function App() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    name: "",
    specialization: "",
    available_days: "",
    available_time: ""
  });
  const [editingId, setEditingId] = useState(null);

  async function loadDoctors() {
    try {
      const response = await fetch(`${API}/doctors`);
      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      alert("Backend is not running!");
    }
  }

  useEffect(() => {
    loadDoctors();
  }, []);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function saveDoctor(e) {
    e.preventDefault();

    const url = editingId
      ? `${API}/doctors/${editingId}`
      : `${API}/doctors`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) throw new Error("Save failed");

      alert(editingId ? "Doctor Updated!" : "Doctor Added!");

      setForm({
        name: "",
        specialization: "",
        available_days: "",
        available_time: ""
      });

      setEditingId(null);
      await loadDoctors();
    } catch (error) {
      alert("Unable to save doctor. Check backend.");
    }
  }

  function editDoctor(doctor) {
    setForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      available_days: doctor.available_days || "",
      available_time: doctor.available_time || ""
    });

    setEditingId(doctor._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function deleteDoctor(id) {
    if (!window.confirm("Delete this doctor?")) return;

    try {
      await fetch(`${API}/doctors/${id}`, {
        method: "DELETE"
      });
      await loadDoctors();
    } catch (error) {
      alert("Delete failed!");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({
      name: "",
      specialization: "",
      available_days: "",
      available_time: ""
    });
  }

  return (
    <div className="container">
      <h1>Doctor Availability Management System</h1>

      <h2>{editingId ? "Edit Doctor Details" : "Add New Doctor"}</h2>

      <form onSubmit={saveDoctor}>
        <input
          type="text"
          name="name"
          placeholder="Doctor Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="specialization"
          placeholder="Specialization"
          value={form.specialization}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="available_days"
          placeholder="Available Days"
          value={form.available_days}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="available_time"
          placeholder="Available Time"
          value={form.available_time}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editingId ? "Update Doctor" : "Add Doctor"}
        </button>

        {editingId && (
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      <h2>Doctor List</h2>

      {doctors.length === 0 && <p>No doctors added yet.</p>}

      {doctors.map((doctor) => (
        <div className="doctor" key={doctor._id}>
          <div>
            <h3>{doctor.name}</h3>
            <p>Specialization: {doctor.specialization}</p>
            <p>Days: {doctor.available_days}</p>
            <p>Time: {doctor.available_time}</p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => editDoctor(doctor)}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => deleteDoctor(doctor._id)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
