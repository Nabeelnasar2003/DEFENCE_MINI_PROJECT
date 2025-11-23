import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/register.css"; // using same style as Register

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log("Login response:", data);

      if (data.status !== "success") {
        if (data.status === "not_found") setErrorMsg("❌ Email not found");
        else if (data.status === "wrong_password") setErrorMsg("❌ Incorrect password");
        else setErrorMsg("❌ Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role.toLowerCase());
      localStorage.setItem("user", JSON.stringify({ ...data.user, role: data.user.role.toLowerCase() }));

      const role = data.user.role?.toLowerCase();
      if (role === "family") navigate("/dashboard/family");
      else if (role === "officer") navigate("/dashboard/officer");
      else if (role === "analyst") navigate("/dashboard/analyst");
      else navigate("/");
    } catch (err) {
      console.error(err);
      setErrorMsg("⚠ Server not responding");
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ borderTop: "4px solid #0ad47a" }}>
        <h2 className="title" style={{ color: "#0ad47a" }}>
          🔐 Defence Login Portal
        </h2>
        <p className="subtitle" style={{ marginBottom: 20 }}>
          Access your secure Defence account
        </p>

        {errorMsg && (
          <p className="error-text">
            {errorMsg}
          </p>
        )}

        <form className="form" onSubmit={handleLogin}>
          <label>Email</label>
          <input
            type="email"
            required
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            required
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn">
            Login
          </button>
        </form>

        <p className="small" style={{ marginTop: 14 }}>
          Don't have an account?{" "}
          <Link to="/register" className="link-green">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
