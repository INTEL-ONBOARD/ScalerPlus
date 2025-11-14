import React from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import IntroScreen from "./pages/IntroScreen";
import Login from "./pages/Login";
import CustomerScreen from "./pages/CustomerScreen";
import Station1 from "./pages/Station1";
import Station2 from "./pages/Station2";
import Settings from './pages/Settings';
import AdminScreen from './pages/AdminScreen';
import { SessionProvider } from './contexts/UserContext';

export default function App() {
    const handleClick = async () => {
        if (window.electron) {
            await window.electron.send('ping')
            alert('Ping sent to main process (no handler implemented)')
        } else {
            alert('Electron API not available')
        }
    }

    return (
        <SessionProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<IntroScreen />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/customer" element={<CustomerScreen />} />
                    <Route path="/station1" element={<Station1 />} />
                    <Route path="/station2" element={<Station2 />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/admin" element={<AdminScreen />} />
                </Routes>
            </BrowserRouter>
        </SessionProvider>
    )
}
