import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/results/my-results").then(setData)
            .catch(err => setError(err.message));
    }, []);

    if (!data) return <p className="loading">{error || "Loading..."}</p>;

    const stats = [
        ["📝", "Completed Quizzes", data.total_quizzes],
        ["📊", "Average Score", `${data.average_score}%`],
        ["🏆", "Best Score", `${data.best_score}%`],
        ["✅", "Passed Quizzes", data.passed_quizzes],
        ["❌", "Failed Quizzes", data.failed_quizzes]
    ];

    return (
        <main className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Student Dashboard</h1>
                    <p>Welcome, {user.name}</p>
                </div>
                <Link className="primary-btn" to="/quiz">Start New Quiz</Link>
            </div>

            <div className="stats-grid">
                {stats.map(([icon, label, value]) => (
                    <div className="stat-card" key={label}>
                        <span className="stat-icon">{icon}</span>
                        <p>{label}</p>
                        <h2>{value}</h2>
                    </div>
                ))}
            </div>

            <section className="panel">
                <h2>Quiz History</h2>

                {data.history.length === 0 ? <p>No completed quizzes yet.</p> :
                    <div className="table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Score</th>
                                    <th>Percentage</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.history.map(r => (
                                    <tr key={r.id}>
                                        <td>{new Date(r.completed_at).toLocaleString()}</td>
                                        <td>{r.score}/{r.total_questions}</td>
                                        <td>{r.percentage}%</td>
                                        <td className={r.passed ? "pass" : "fail"}>
                                            {r.passed ? "Passed" : "Failed"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                }
            </section>
        </main>
    );
}
