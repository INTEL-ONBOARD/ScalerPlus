import React from 'react'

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
        <div style={{ padding: 20 }}>
            <h1>Test application </h1>
            <p>This is a starter app. Edit <code>src/renderer/src/App.jsx</code>.</p>
        </div>
    )
}
