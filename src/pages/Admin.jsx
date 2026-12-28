import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function Admin() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/admin/dashboard").then(setData)
            .catch(err => setError(err.message));
    }, []);

    if (!data) return <p className="loading">{error || "Loading..."}</p>;

    const stats = [
        ["👥", "Registered Students", data.total_students],
        ["🚦", "Available Questions", data.total_questions],
        ["📝", "Completed Quizzes", data.total_quizzes],
        ["📊", "Average Score", `${data.average_score}%`],
        ["✅", "Passed Quizzes", data.passed_quizzes],
        ["❌", "Failed Quizzes", data.failed_quizzes]
    ];

    return (
        <main className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Administrator Dashboard</h1>
                    <p>DriveSmart Management System</p>
                </div>
                <Link className="primary-btn" to="/admin/questions">
                    Manage Questions
                </Link>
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
                <h2>Student Performance</h2>
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Quizzes</th>
                                <th>Average</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.students.map(s => (
                                <tr key={s.id}>
                                    <td>{s.id}</td>
                                    <td>{s.name}</td>
                                    <td>{s.email}</td>
                                    <td>{s.total_quizzes}</td>
                                    <td>{s.average_score}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}
