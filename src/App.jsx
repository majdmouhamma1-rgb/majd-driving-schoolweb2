import { NavLink, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import Quiz from "./pages/Quiz";
import Results from "./pages/Results";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import ManageQuestions from "./pages/ManageQuestions";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import "./App.css";
import "./css/System.css";

export default function App() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function signOut() {
        logout();
        navigate("/");
    }

    return (
        <>
            <header className="navbar">
                <div className="navbar-content">
                    <NavLink to="/" className="brand">
                        <span>🚗</span>
                        <span>Majd Driving School</span>
                    </NavLink>

                    <nav className="nav-links">
                        <NavLink to="/" end>Home</NavLink>
                        <NavLink to="/quiz">Quiz</NavLink>
                        <NavLink to="/results">Results</NavLink>
                        <NavLink to="/about">About</NavLink>
                        <NavLink to="/contact">Contact</NavLink>

                        {user ? (
                            <>
                                <NavLink to="/dashboard">Dashboard</NavLink>

                                {user.role === "admin" && (
                                    <NavLink to="/admin">Admin</NavLink>
                                )}

                                <button className="logout-btn"
                                    onClick={signOut}>Logout</button>
                            </>
                        ) : (
                            <>
                                <NavLink to="/login">Login</NavLink>
                                <NavLink to="/signup">Sign Up</NavLink>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route path="/quiz" element={
                    <ProtectedRoute><Quiz /></ProtectedRoute>
                } />

                <Route path="/results" element={
                    <ProtectedRoute><Results /></ProtectedRoute>
                } />

                <Route path="/dashboard" element={
                    <ProtectedRoute><Dashboard /></ProtectedRoute>
                } />

                <Route path="/admin" element={
                    <ProtectedRoute admin><Admin /></ProtectedRoute>
                } />

                <Route path="/admin/questions" element={
                    <ProtectedRoute admin><ManageQuestions /></ProtectedRoute>
                } />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}
