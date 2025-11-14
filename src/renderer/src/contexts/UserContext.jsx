import { createContext, useState, useEffect } from "react";

const SessionContext = createContext();

export function SessionProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        const savedToken = localStorage.getItem("token");

        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedToken) setToken(savedToken);
    }, []);

    useEffect(() => {
        if (user) {
            localStorage.setItem("user", JSON.stringify(user));
        }
        if (token) {
            localStorage.setItem("token", token);
        }
    }, [user, token]);

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <SessionContext.Provider value={{ user, setUser, token, setToken, logout }}>
            {children}
        </SessionContext.Provider>
    );
}

export default SessionContext;
