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
            <h1>Test App</h1>
            <p>scaler app project</p>
        </div>
    )
}
