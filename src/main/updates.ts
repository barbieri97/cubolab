import { app, shell, type BrowserWindow } from 'electron'
import electronUpdater from 'electron-updater'
import type { UpdateState } from '@core/types'

const RELEASES = 'https://github.com/barbieri97/cubolab/releases/latest'
const FOUR_HOURS = 4 * 60 * 60 * 1000
const { autoUpdater } = electronUpdater
// Sem certificado da Apple o macOS recusa a instalação automática; lá o app só avisa e abre o download.
const manual = process.platform === 'darwin'

let state: UpdateState = { status: 'idle' }
let version = ''

export function setupUpdates(win: () => BrowserWindow | null): {
  state: () => UpdateState; check: () => Promise<void>; download: () => Promise<void>; install: () => void
} {
  const set = (next: UpdateState): void => {
    state = next
    win()?.webContents.send('updates:change', state)
  }
  const enabled = app.isPackaged
  if (!enabled) state = { status: 'dev' }

  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = !manual
  autoUpdater.logger = null
  autoUpdater.on('checking-for-update', () => set({ status: 'checking' }))
  autoUpdater.on('update-not-available', () => set({ status: 'current' }))
  autoUpdater.on('update-available', (i) => { version = i.version; set({ status: 'available', version, manual }) })
  autoUpdater.on('download-progress', (p) => set({ status: 'downloading', version, percent: Math.round(p.percent) }))
  autoUpdater.on('update-downloaded', () => set({ status: 'ready', version }))
  autoUpdater.on('error', () => set({
    status: 'error',
    message: state.status === 'downloading'
      ? 'O download da atualização falhou. Verifique a internet e tente de novo.'
      : 'Não foi possível verificar atualizações. Confira sua conexão.'
  }))

  const check = async (): Promise<void> => {
    if (!enabled || state.status === 'downloading' || state.status === 'ready') return
    await autoUpdater.checkForUpdates().catch(() => undefined)
  }
  if (enabled) {
    setTimeout(check, 4000)
    setInterval(check, FOUR_HOURS)
  }
  return {
    state: () => state,
    check,
    download: async () => {
      if (state.status !== 'available') return
      if (manual) return shell.openExternal(RELEASES)
      set({ status: 'downloading', version, percent: 0 })
      await autoUpdater.downloadUpdate().catch(() => undefined)
    },
    install: () => { if (state.status === 'ready') autoUpdater.quitAndInstall() }
  }
}
