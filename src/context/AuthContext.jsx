import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!localStorage.getItem("drivesmart_token")) {
            setLoading(false);
            return;
        }

        api("/users/profile")
            .then(setUser)
            .catch(() => {
                localStorage.removeItem("drivesmart_token");
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    async function login(email, password) {
        const data = await api("/auth/login", "POST", { email, password });
        localStorage.setItem("drivesmart_token", data.token);
        setUser(data.user);
        return data.user;
    }

    async function signup(name, email, password) {
        await api("/auth/signup", "POST", { name, email, password });
        return login(email, password);
    }

    function logout() {
        localStorage.removeItem("drivesmart_token");
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
