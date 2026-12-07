import type { UpdateStatus } from '@shared/update-types'

// Shared between the About page and Settings page so both "Check for
// Updates" buttons behave identically instead of drifting apart.
// `manual` is UpdateState's: a macOS update is installed from Finder.
export function updateButtonLabel(
  status: UpdateStatus,
  progress: number | undefined,
  manual?: boolean
): string {
  switch (status) {
    case 'checking':
      return 'Checking for updates…'
    case 'available':
      return 'Download update'
    case 'downloading':
      return `Downloading update… ${Math.round(progress ?? 0)}%`
    case 'downloaded':
      return manual ? 'Open update in Finder' : 'Restart & install update'
    case 'error':
      return 'Try again'
    default:
      return 'Check for updates'
  }
}
