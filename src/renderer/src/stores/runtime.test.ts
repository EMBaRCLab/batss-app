import type { RuntimePackage } from '@shared/runtime-types'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { toast } from '@/components/ui/toast'

import { useRuntime } from './runtime'

vi.mock('@/components/ui/toast', () => ({ toast: { add: vi.fn() } }))

function pkg(name: string, overrides: Partial<RuntimePackage> = {}): RuntimePackage {
  return { name, installed: true, version: '1.0.0', updateAvailable: false, ...overrides }
}

/** Stands in for the preload bridge; `update` answers with whatever the test gives it. */
function bridge(
  update: (names: string[]) => Promise<{ ready: boolean; packages: RuntimePackage[] }>
): {
  update: ReturnType<typeof vi.fn>
} {
  const updateMock = vi.fn(update)
  const checkMock = vi.fn(async () => ({ ready: true, packages: [pkg('alpha')] }))
  vi.stubGlobal('window', {
    runtime: {
      update: updateMock,
      check: checkMock,
      onUpdate: () => () => undefined,
      onLog: () => () => undefined
    },
    // Used to record the error when the call itself fails
    app: { recordError: () => undefined }
  })
  return { update: updateMock }
}

beforeEach(() => {
  vi.mocked(toast.add).mockClear()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useRuntime.setState({
    status: 'idle',
    message: '',
    progress: 0,
    packages: [],
    logs: [],
    error: undefined
  })
})

test('a successful package update shows a success toast', async () => {
  const outdated = pkg('alpha', { updateAvailable: true })
  const main = bridge(async () => ({ ready: true, packages: [pkg('alpha', { version: '2.0.0' })] }))
  useRuntime.setState({ packages: [outdated, pkg('beta')] })

  await useRuntime.getState().updatePackages()

  expect(main.update).toHaveBeenCalledWith(['alpha'])
  expect(toast.add).toHaveBeenCalledTimes(1)
  expect(vi.mocked(toast.add).mock.calls[0][0]).toMatchObject({ type: 'success' })
  expect(useRuntime.getState().status).toBe('ready')
})

test('a failed package update (runtime not ready) shows no success toast', async () => {
  bridge(async () => ({ ready: false, packages: [pkg('alpha', { installed: false })] }))
  useRuntime.setState({ packages: [pkg('alpha', { updateAvailable: true })] })

  await useRuntime.getState().updatePackages()

  expect(toast.add).not.toHaveBeenCalled()
  expect(useRuntime.getState().status).toBe('error')
})

test('a package update that throws shows no success toast', async () => {
  bridge(async () => {
    throw new Error('IPC failed')
  })
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  useRuntime.setState({ packages: [pkg('alpha', { updateAvailable: true })] })

  await useRuntime.getState().updatePackages()

  expect(toast.add).not.toHaveBeenCalled()
  expect(useRuntime.getState().status).toBe('error')
})

test('with no updates available, nothing is updated and no toast is shown', async () => {
  const main = bridge(async () => ({ ready: true, packages: [] }))
  useRuntime.setState({ packages: [pkg('alpha'), pkg('beta')] })

  await useRuntime.getState().updatePackages()

  expect(main.update).not.toHaveBeenCalled()
  expect(toast.add).not.toHaveBeenCalled()
  expect(useRuntime.getState().status).toBe('idle')
})

test('a start-up runtime check that finds everything ready shows no toast', async () => {
  bridge(async () => ({ ready: true, packages: [] }))

  await useRuntime.getState().checkRuntime()

  expect(toast.add).not.toHaveBeenCalled()
  expect(useRuntime.getState().status).toBe('ready')
})
