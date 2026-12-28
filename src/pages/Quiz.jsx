import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "../css/Quiz.css";

export default function Quiz() {
    const [quiz, setQuiz] = useState(null);
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [selected, setSelected] = useState(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        let active = true;

        api("/quiz/start")
            .then(data => {
                if (active) setQuiz(data);
            })
            .catch(err => {
                if (active) setError(err.message);
            });

        return () => { active = false; };
    }, []);

    async function nextQuestion() {
        if (selected === null || busy) return;

        const updatedAnswers = [...answers, selected];

        if (current === quiz.questions.length - 1) {
            setBusy(true);
            setError("");

            try {
                const result = await api("/quiz/submit", "POST", {
                    attempt_id: quiz.attempt_id,
                    answers: updatedAnswers
                });

                navigate("/results", { state: result });
            } catch (err) {
                setError(err.message);
            } finally {
                setBusy(false);
            }
        } else {
            setAnswers(updatedAnswers);
            setCurrent(current + 1);
            setSelected(null);
        }
    }

    if (!quiz) {
        return (
            <main className="quiz" dir="rtl">
                <h2>{error || "جاري تحميل الأسئلة..."}</h2>
            </main>
        );
    }

    const question = quiz.questions[current];

    return (
        <main className="quiz" dir="rtl">
            <h1>اختبار رخصة قيادة السيارة</h1>

            <p>السؤال {current + 1} من {quiz.questions.length}</p>

            <div className="progress">
                <div className="progress-bar" style={{
                    width: `${(current + 1) / quiz.questions.length * 100}%`
                }} />
            </div>

            <h2>{question.question}</h2>

            {question.image && (
                <img src={`${import.meta.env.BASE_URL}${question.image}`}
                    alt="إشارة مرور" />
            )}

            {question.options.map((option, index) => (
                <label key={index}
                    className={`option ${selected === index ? "selected" : ""}`}>
                    <input type="radio" name="answer"
                        checked={selected === index}
                        disabled={busy}
                        onChange={() => setSelected(index)} />
                    {" "}{option}
                </label>
            ))}

            {error && <div className="error-message">{error}</div>}

            <button className="next-btn" onClick={nextQuestion}
                disabled={selected === null || busy}>
                {busy ? "جاري حفظ النتيجة..." :
                    current === quiz.questions.length - 1
                    ? "عرض النتيجة" : "السؤال التالي"}
            </button>
        </main>
    );
}
