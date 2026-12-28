import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const { signup } = useAuth();
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setError("");

        if (password !== confirm) {
            setError("Passwords do not match");
            return;
        }

        setBusy(true);

        try {
            await signup(name, email, password);
            navigate("/dashboard");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-card">
            <div className="auth-icon">🚦</div>
            <h1>Create Account</h1>
            <p>Start preparing for your driving license</p>

            <form onSubmit={submit}>
                <label>Full Name</label>
                <input value={name} minLength={2} maxLength={100}
                    onChange={e => setName(e.target.value)} required />

                <label>Email Address</label>
                <input type="email" value={email}
                    onChange={e => setEmail(e.target.value)} required />

                <label>Password</label>
                <input type="password" minLength={8} value={password}
                    onChange={e => setPassword(e.target.value)} required />

                <label>Confirm Password</label>
                <input type="password" value={confirm}
                    onChange={e => setConfirm(e.target.value)} required />

                {error && <div className="error-message">{error}</div>}

                <button className="primary-btn" disabled={busy}>
                    {busy ? "Creating account..." : "Sign Up"}
                </button>
            </form>

            <p>Already registered? <Link to="/login">Login</Link></p>
        </main>
    );
}
