import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/register.css"; // ⬅ CSS added separately below

export default function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState("family");
  const [lat, setLat] = useState(null);
  const [long, setLong] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    mobileNumber: "",
    address: "",
    email: "",
    password: "",
    relation: "",
    designation: "",
    serviceId: "",
    officerName: "",
    officerId: ""
  });

  // ✅ Get current location on component mount
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLong(position.coords.longitude);
        console.log("Current location:", position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        console.warn("Location not available:", error);
      },
      { enableHighAccuracy: true }
    );
  }, []);

  const update = (field, value) => setForm({ ...form, [field]: value });

  const handleRegister = async (e) => {
    e.preventDefault();

    const payload = { role, lat, long };
    payload.fullName = form.fullName;
    payload.mobileNumber = form.mobileNumber;
    payload.address = form.address;
    payload.email = form.email;
    payload.password = form.password;

    if (role === "family") {
      payload.relation = form.relation;
      if (form.officerName) payload.officerName = form.officerName;
      if (form.officerId) payload.officerId = form.officerId;
    }

    if (role === "analyst") {
      payload.designation = form.designation;
    }

    if (role === "officer") {
      payload.designation = form.designation;
      payload.serviceId = form.serviceId;
    }

    try {
      const res = await axios.post("http://localhost:5000/auth/register", payload);
      if (res.data.status === "success") {
        alert("✔ Registration completed successfully!");
        navigate("/");
      } else {
        alert("⚠ Registration failed: " + res.data.status);
      }
    } catch (err) {
      alert("🚨 Server error, try again later");
      console.error(err);
    }
  };

  return (
    <div className="register-bg">
      <div className="register-card">
        <h2 className="heading">🪖 Defence Personnel Registration</h2>

        <form onSubmit={handleRegister}>
          <label className="label">Select Role</label>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="family">Family Member</option>
            <option value="analyst">Cyber Analyst</option>
            <option value="officer">Officer</option>
          </select>

          <input className="input" placeholder="Full Name" required onChange={e => update("fullName", e.target.value)} />
          <input className="input" placeholder="Mobile Number" required onChange={e => update("mobileNumber", e.target.value)} />
          <input className="input" placeholder="Address" required onChange={e => update("address", e.target.value)} />
          <input className="input" type="email" placeholder="Email" required onChange={e => update("email", e.target.value)} />
          <input className="input" type="password" placeholder="Password" required onChange={e => update("password", e.target.value)} />

          {role === "family" && (
            <>
              <input className="input" placeholder="Relation with Officer (e.g. Husband, Daughter)" required onChange={e => update("relation", e.target.value)} />
              <p className="text-note">Enter Officer Name or Officer ID (optional but recommended)</p>
              <input className="input" placeholder="Officer Name" onChange={e => update("officerName", e.target.value)} />
              <input className="input" placeholder="Officer ID" onChange={e => update("officerId", e.target.value)} />
            </>
          )}

          {(role === "analyst" || role === "officer") && (
            <input className="input" placeholder="Designation" required onChange={e => update("designation", e.target.value)} />
          )}

          {role === "officer" && (
            <input className="input" placeholder="Service ID (Indian Army / Defence)" required onChange={e => update("serviceId", e.target.value)} />
          )}

          <button className="btn-register">Register</button>
        </form>

        <p className="login-text">
          Already registered?{" "}
          <span className="login-click" onClick={() => navigate("/")}>Login</span>
        </p>
      </div>
    </div>
  );
}
