import { SITE_CONFIG } from '@/config/site'

type DownloadEvent = 'cnb-started' | 'backup-started' | 'backup-verified'

const statsEndpoint = (import.meta.env.VITE_DOWNLOAD_STATS_URL ?? SITE_CONFIG.downloadStatsUrl).replace(/\/+$/, '')

export function recordDownload(event: DownloadEvent) {
  if (!import.meta.env.PROD || !statsEndpoint) return

  void fetch(`${statsEndpoint}/events`, {
    method: 'POST',
    body: event,
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {})
}
