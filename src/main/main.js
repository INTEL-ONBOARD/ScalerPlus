const { app, BrowserWindow } = require('electron')
const path = require('path')
const { fileURLToPath } = require('url')

let backendProcess;

if (process.env.NODE_ENV === 'development') {
    try {
        const fs = require('fs')
        const electronReload = require('electron-reload')

        const candidates = [
            path.join(__dirname, '../../node_modules/electron/dist/Electron.app/Contents/MacOS/Electron'),
            path.join(__dirname, '../../node_modules/.bin/electron')
        ]

        let electronExecPath = null
        for (const c of candidates) {
            if (fs.existsSync(c)) {
                electronExecPath = c
                break
            }
        }

        const opts = { awaitWriteFinish: true }
        if (electronExecPath) opts.electron = electronExecPath

        electronReload(path.join(__dirname, '..'), opts)
    } catch (err) {
        console.warn('electron-reload failed to load:', err)
    }
}

function createWindow() {
    const win = new BrowserWindow({
        fullscreen: true,
        frame: false,
        width: 900,
        height: 700,
        autoHideMenuBar: true,
        icon: path.join(__dirname, 'assets', 'teacoop_logo.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
        }
    })

    if (!backendProcess) {
        const backendPath = path.join(__dirname, '../backend/server.js');

        backendProcess = spawn('node', [backendPath], {
            stdio: 'inherit', // show backend logs in console
            cwd: path.dirname(backendPath), // make sure backend's relative paths work
        });

        backendProcess.on('exit', () => {
            console.log('Backend exited');
            backendProcess = null;
        });

        backendProcess.on('error', (err) => {
            console.error('Failed to start backend:', err);
        });
    }

    win.webContents.setWindowOpenHandler(({ url }) => {
        return {
            action: 'allow',
            overrideBrowserWindowOptions: {
                fullscreen: false,       // open full screen
                frame: true,           // remove native title bar
                autoHideMenuBar: true,  // hide menu
                webPreferences: {
                    preload: path.join(__dirname, 'preload.js'),
                    contextIsolation: true,
                },
            },
        };
    });

    if (process.env.NODE_ENV === 'development') {
        win.loadURL('http://localhost:5173')
    } else {
        win.loadFile(path.join(__dirname, '../../dist/renderer/index.html'))
    }
}

app.whenReady().then(() => {
    createWindow()

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

app.on('window-all-closed', function () {
    if (backendProcess) {
        backendProcess.kill(); // stop backend when Electron closes
        backendProcess = null;
    }
    if (process.platform !== 'darwin') app.quit()
})
