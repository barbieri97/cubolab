import { writeFile } from 'node:fs/promises'
import { join, normalize, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { app, BrowserWindow, clipboard, ClipboardItem, dialog, ipcMain, Menu, net, protocol, session, shell } from 'electron'
import { PUZZLES, type NewSolve, type Penalty, type Settings } from '@core/types'
import { Auth } from './auth'
import { Store } from './db'
import { setupUpdates } from './updates'

const ORIGIN = 'app://cubolab'
const RENDERER = join(import.meta.dirname, '../renderer')
const devUrl = app.isPackaged ? undefined : process.env.ELECTRON_RENDERER_URL

// Protocolo próprio em vez de file://, para que módulos ES, Workers e WASM funcionem na mesma origem.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }])

if (!app.isPackaged && process.env.CUBOLAB_DATA) app.setPath('userData', process.env.CUBOLAB_DATA)

let win: BrowserWindow | null = null
if (!app.requestSingleInstanceLock()) app.quit()
app.on('second-instance', () => {
  if (win?.isMinimized()) win.restore()
  win?.focus()
})

function createWindow(): void {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 940, minHeight: 640, show: false, backgroundColor: '#15171c', title: 'CuboLab',
    icon: process.platform === 'linux' ? join(RENDERER, 'icon.png') : undefined,
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  })
  win.once('ready-to-show', () => win?.show())
  win.on('closed', () => { win = null })
  win.webContents.setWindowOpenHandler(({ url }) => { openSafe(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(devUrl ?? ORIGIN)) e.preventDefault() })
  void win.loadURL(devUrl ?? `${ORIGIN}/index.html`)
}

const openSafe = async (url: unknown): Promise<void> => {
  if (typeof url === 'string' && url.startsWith('https://')) await shell.openExternal(url)
}

const isPuzzle = (v: unknown): boolean => PUZZLES.some((p) => p.id === v)
const isPenalty = (v: unknown): v is Penalty => v === 'none' || v === 'plus2' || v === 'dnf'
const isIds = (v: unknown): v is number[] => Array.isArray(v) && v.every(Number.isInteger)
const check = (ok: boolean): void => { if (!ok) throw new Error('Dados inválidos.') }

function registerIpc(store: Store, auth: Auth): void {
  const handle = (channel: string, fn: (...args: any[]) => unknown): void => {
    ipcMain.handle(channel, (event, ...args) => {
      if (event.senderFrame !== win?.webContents.mainFrame) throw new Error('Origem não autorizada.')
      return fn(...args)
    })
  }
  const text = (...v: unknown[]): void => check(v.every((x) => typeof x === 'string'))

  handle('auth:current', () => auth.current())
  handle('auth:names', () => store.userNames())
  handle('auth:register', (n, p) => { text(n, p); return auth.register(n, p) })
  handle('auth:login', (n, p) => { text(n, p); return auth.login(n, p) })
  handle('auth:logout', () => auth.logout())
  handle('auth:changePassword', (a, b) => { text(a, b); return auth.changePassword(a, b) })

  handle('solves:list', () => store.solves(auth.userId))
  handle('solves:add', (s: NewSolve) => {
    check(isPuzzle(s?.puzzle) && isPenalty(s.penalty) && (s.mode === 'physical' || s.mode === 'virtual') &&
      Number.isFinite(s.timeMs) && s.timeMs > 0 && typeof s.scramble === 'string' && s.scramble.length < 2000)
    return store.addSolve(auth.userId, s)
  })
  handle('solves:setPenalty', (id, p) => { check(Number.isInteger(id) && isPenalty(p)); store.setPenalty(auth.userId, id, p) })
  handle('solves:remove', (ids) => { check(isIds(ids)); store.setDeleted(auth.userId, ids, true) })
  handle('solves:restore', (ids) => { check(isIds(ids)); store.setDeleted(auth.userId, ids, false) })

  handle('goals:list', () => store.goals(auth.userId))
  handle('goals:set', (id, done) => { check(typeof id === 'string' && id.length < 80 && typeof done === 'boolean'); store.setGoal(auth.userId, id, done) })
  handle('settings:get', () => store.settings(auth.userId))
  handle('settings:set', (s: Settings) => {
    check((s?.theme === 'dark' || s?.theme === 'light') && (s.decimals === 2 || s.decimals === 3))
    store.setSettings(auth.userId, { theme: s.theme, decimals: s.decimals, inspection: !!s.inspection, hideTime: !!s.hideTime })
  })

  handle('image:save', async (png: Uint8Array, name: string) => {
    check(png instanceof Uint8Array && typeof name === 'string')
    const r = await dialog.showSaveDialog(win!, {
      defaultPath: join(app.getPath('pictures'), name.replace(/[^\w.-]/g, '_')), filters: [{ name: 'Imagem PNG', extensions: ['png'] }]
    })
    if (r.canceled || !r.filePath) return null
    await writeFile(r.filePath, png)
    return r.filePath
  })
  handle('image:copy', (png: Uint8Array) => { check(png instanceof Uint8Array); return clipboard.write([new ClipboardItem({ 'image/png': new Blob([new Uint8Array(png)], { type: 'image/png' }) })]) })
  handle('app:openExternal', openSafe)

  const updates = setupUpdates(() => win)
  handle('updates:version', () => app.getVersion())
  handle('updates:state', updates.state)
  handle('updates:check', updates.check)
  handle('updates:download', updates.download)
  handle('updates:install', updates.install)
}

void app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const path = normalize(join(RENDERER, decodeURIComponent(new URL(req.url).pathname)))
    if (!path.startsWith(RENDERER + sep)) return new Response(null, { status: 403 })
    return net.fetch(pathToFileURL(path).toString())
  })
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, cb) => cb(false))
  if (app.isPackaged && process.platform !== 'darwin') Menu.setApplicationMenu(null)

  const store = new Store(join(app.getPath('userData'), 'cubolab.db'))
  registerIpc(store, new Auth(store))
  createWindow()
  app.on('activate', () => { if (!win) createWindow() })
  app.on('will-quit', () => store.close())
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
