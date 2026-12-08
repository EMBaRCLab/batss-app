import { describe, expect, test, vi } from 'vitest'

vi.mock('electron', () => ({
  BrowserWindow: { getFocusedWindow: vi.fn() },
  dialog: { showOpenDialog: vi.fn() },
  ipcMain: { handle: vi.fn(), on: vi.fn() }
}))
vi.mock('./trusted-ipc', () => ({ handle: vi.fn() }))
vi.mock('../services/settings.service', () => ({ settingsService: { get: vi.fn(), set: vi.fn() } }))
vi.mock('../services/filesystem/app-paths', () => ({ getWorkspacePath: vi.fn() }))

import { isNetworkPath } from './settings.ipc'

describe('isNetworkPath', () => {
  test.each([['\\\\server\\share'], ['//server/share'], ['\\/server/share'], ['/\\server\\share']])(
    'treats %s as a network path',
    (value) => {
      expect(isNetworkPath(value)).toBe(true)
    }
  )

  test.each([['C:\\Users\\x'], ['/home/x'], ['\\folder'], ['folder/x'], ['']])(
    'treats %s as a local path',
    (value) => {
      expect(isNetworkPath(value)).toBe(false)
    }
  )
})
