import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setError("");
        setBusy(true);

        try {
            const user = await login(email, password);
            navigate(user.role === "admin" ? "/admin" : "/dashboard");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-card">
            <div className="auth-icon">🚗</div>
            <h1>Welcome Back</h1>
            <p>Login to your DriveSmart account</p>

            <form onSubmit={submit}>
                <label>Email Address</label>
                <input type="email" value={email}
                    onChange={e => setEmail(e.target.value)} required />

                <label>Password</label>
                <input type="password" value={password}
                    onChange={e => setPassword(e.target.value)} required />

                {error && <div className="error-message">{error}</div>}

                <button className="primary-btn" disabled={busy}>
                    {busy ? "Logging in..." : "Login"}
                </button>
            </form>

            <p>New student? <Link to="/signup">Create an account</Link></p>
        </main>
    );
}
