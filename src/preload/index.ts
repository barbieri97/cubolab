import { contextBridge, ipcRenderer } from 'electron'
import type { Api, UpdateState } from '@core/types'

const call = (channel: string) => (...args: unknown[]): Promise<any> => ipcRenderer.invoke(channel, ...args)

const api: Api = {
  auth: {
    current: call('auth:current'), names: call('auth:names'), register: call('auth:register'),
    login: call('auth:login'), logout: call('auth:logout'), changePassword: call('auth:changePassword')
  },
  solves: {
    list: call('solves:list'), add: call('solves:add'), setPenalty: call('solves:setPenalty'),
    remove: call('solves:remove'), restore: call('solves:restore')
  },
  goals: { list: call('goals:list'), set: call('goals:set') },
  settings: { get: call('settings:get'), set: call('settings:set') },
  image: { save: call('image:save'), copy: call('image:copy') },
  updates: {
    version: call('updates:version'), state: call('updates:state'), check: call('updates:check'),
    download: call('updates:download'), install: call('updates:install'),
    onChange: (cb) => {
      const listener = (_e: unknown, s: UpdateState): void => cb(s)
      ipcRenderer.on('updates:change', listener)
      return () => ipcRenderer.off('updates:change', listener)
    }
  },
  openExternal: call('app:openExternal')
}
contextBridge.exposeInMainWorld('cubolab', api)
