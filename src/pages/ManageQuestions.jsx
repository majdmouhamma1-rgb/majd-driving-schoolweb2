import { useEffect, useState } from "react";
import { api } from "../services/api";

const empty = {
    question: "",
    image: "signs/sign-001.png",
    options: ["", "", "", ""],
    correct_answer: 0
};

const signs = Object.keys(
    import.meta.glob("/public/signs/*.png")
).map(path => path.replace("/public/", "")).sort();

export default function ManageQuestions() {
    const [questions, setQuestions] = useState([]);
    const [form, setForm] = useState(empty);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    async function load() {
        try {
            const data = await api("/questions");
            setQuestions(data.map(q => ({
                ...q,
                options: typeof q.options === "string"
                    ? JSON.parse(q.options) : q.options
            })));
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => { load(); }, []);

    function edit(q) {
        setEditing(q.id);
        setForm({
            question: q.question,
            image: q.image,
            options: [...q.options],
            correct_answer: q.correct_answer
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function reset() {
        setEditing(null);
        setForm(empty);
    }

    async function save(e) {
        e.preventDefault();
        setError("");
        setMessage("");
        setBusy(true);

        try {
            const result = await api(
                editing ? `/questions/${editing}` : "/questions",
                editing ? "PUT" : "POST",
                form
            );

            setMessage(result.message);
            reset();
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function remove(id) {
        if (!window.confirm("Delete this question permanently?")) return;

        setError("");
        setMessage("");
        setBusy(true);

        try {
            const result = await api(`/questions/${id}`, "DELETE");
            setMessage(result.message);
            if (editing === id) reset();
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="dashboard">
            <h1>Manage Driving Questions</h1>

            <section className="panel">
                <h2>{editing ? "Edit Question" : "Add New Question"}</h2>

                {error && <div className="error-message">{error}</div>}
                {message && <div className="success-message">{message}</div>}

                <form className="management-form" onSubmit={save}>
                    <label>Question</label>
                    <textarea dir="auto" required value={form.question}
                        onChange={e => setForm({
                            ...form, question: e.target.value
                        })} />

                    <label>Traffic Sign Image</label>
                    <select value={form.image}
                        onChange={e => setForm({
                            ...form, image: e.target.value
                        })}>
                        {signs.map(sign => (
                            <option key={sign} value={sign}>{sign}</option>
                        ))}
                    </select>

                    {form.image && (
                        <img className="sign-preview"
                            src={`${import.meta.env.BASE_URL}${form.image}`}
                            alt="Traffic sign" />
                    )}

                    {form.options.map((option, index) => (
                        <div key={index}>
                            <label>Option {index + 1}</label>
                            <input required dir="auto" value={option}
                                onChange={e => setForm({
                                    ...form,
                                    options: form.options.map((o, i) =>
                                        i === index ? e.target.value : o)
                                })} />
                        </div>
                    ))}

                    <label>Correct Answer</label>
                    <select value={form.correct_answer}
                        onChange={e => setForm({
                            ...form, correct_answer: Number(e.target.value)
                        })}>
                        {[0,1,2,3].map(i => (
                            <option key={i} value={i}>Option {i + 1}</option>
                        ))}
                    </select>

                    <button className="primary-btn" disabled={busy}>
                        {editing ? "Update Question" : "Add Question"}
                    </button>

                    {editing && (
                        <button type="button" className="secondary-btn"
                            onClick={reset}>Cancel</button>
                    )}
                </form>
            </section>

            <section className="panel">
                <h2>All Questions ({questions.length})</h2>

                <input className="search-input" placeholder="Search questions..."
                    value={search}
                    onChange={e => setSearch(e.target.value)} />

                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Sign</th>
                                <th>Question</th>
                                <th>Correct Answer</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {questions.filter(q =>
                                q.question.toLowerCase().includes(search.toLowerCase())
                            ).map(q => (
                                <tr key={q.id}>
                                    <td>{q.id}</td>
                                    <td>
                                        <img className="table-sign"
                                            src={`${import.meta.env.BASE_URL}${q.image}`}
                                            alt="Traffic sign" />
                                    </td>
                                    <td dir="auto">{q.question}</td>
                                    <td dir="auto">{q.options[q.correct_answer]}</td>
                                    <td>
                                        <button className="edit-btn" disabled={busy}
                                            onClick={() => edit(q)}>Edit</button>
                                        <button className="delete-btn" disabled={busy}
                                            onClick={() => remove(q.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}
