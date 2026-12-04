import { createContext, useContext, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { SITE_CONFIG } from '@/config/site'
import { downloadFile, type FileMetadata } from '@/downloadFile'
import { recordDownload } from '@/downloadStats'

const files = {
  app: {
    href: SITE_CONFIG.appDownloadUrl,
    domesticHref: SITE_CONFIG.appDomesticDownloadUrl,
    name: SITE_CONFIG.appFileName,
    type: 'application/octet-stream',
  },
  guide: {
    href: SITE_CONFIG.guidePdfUrl,
    domesticHref: SITE_CONFIG.guideDomesticDownloadUrl,
    name: SITE_CONFIG.guideFileName,
    type: 'application/pdf',
  },
}
type FileKind = keyof typeof files
declare const __DESKPLANT_DOWNLOADS__: Partial<Record<string, FileMetadata>>

type DownloadStatus = {
  kind: FileKind
  loaded: number
  size: number
  phase: 'loading' | 'saved' | 'failed'
}
const StartDownload = createContext<((kind: FileKind, file: FileMetadata) => void) | null>(null)

export function FileDownloadProvider({ children }: { children: ReactNode }) {
  const active = useRef<AbortController | null>(null)
  const [status, setStatus] = useState<DownloadStatus | null>(null)

  async function start(kind: FileKind, metadata: FileMetadata) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    const file = files[kind]
    if (kind === 'app') recordDownload('backup-started')
    const initial = { kind, loaded: 0, size: metadata.size, phase: 'loading' } as const
    setStatus(initial)
    try {
      const bytes = await downloadFile(file.href, metadata, controller, loaded => {
        if (active.current === controller) setStatus({ ...initial, loaded })
      })
      if (active.current !== controller) return
      const url = URL.createObjectURL(new Blob([bytes], { type: file.type }))
      const link = document.createElement('a')
      link.href = url
      link.download = file.name
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
      if (kind === 'app') recordDownload('backup-verified')
      setStatus({ ...initial, loaded: metadata.size, phase: 'saved' })
    } catch {
      if (active.current === controller) setStatus({ ...initial, phase: 'failed' })
    } finally {
      if (active.current === controller) active.current = null
    }
  }

  function close() {
    active.current?.abort()
    active.current = null
    setStatus(null)
  }

  return (
    <StartDownload.Provider value={start}>
      {children}
      {status && (
        <aside
          aria-label="文件下载"
          className="fixed inset-x-4 bottom-4 z-[60] rounded-xl border border-[#1E3F32]/20 bg-[#FCF9F2] p-4 text-sm text-[#1A2B23] shadow-lg sm:right-6 sm:left-auto sm:w-80"
        >
          <div className="flex items-center justify-between gap-4">
            <strong>{files[status.kind].name}</strong>
            <button type="button" onClick={close} className="min-h-8 shrink-0 underline underline-offset-4">
              {status.phase === 'loading' ? '取消' : '关闭'}
            </button>
          </div>
          <p role="status" className="mt-1">
            {status.phase === 'saved' && '文件已校验，请在浏览器下载中查看。'}
            {status.phase === 'failed' && '下载中断。可以再次点击下载，或使用普通下载。'}
            {status.phase === 'loading' && (status.loaded === status.size ? '正在校验文件…' : '正在下载，请保持此页面打开。')}
          </p>
          {status.phase === 'loading' && (
            <progress aria-label="文件下载进度" value={status.loaded} max={status.size} className="mt-2 block w-full accent-[#1E3F32]" />
          )}
          {status.phase === 'failed' && (
            <a
              className="mt-2 inline-block underline underline-offset-4"
              href={files[status.kind].href}
              download={files[status.kind].name}
              onClick={() => { if (status.kind === 'app') recordDownload('backup-started') }}
              onAuxClick={event => { if (event.button === 1 && status.kind === 'app') recordDownload('backup-started') }}
            >
              普通下载
            </a>
          )}
        </aside>
      )}
    </StartDownload.Provider>
  )
}

export function FileDownloadLink({
  kind, backup = false, children, className,
}: { kind: FileKind; backup?: boolean; children: ReactNode; className: string }) {
  const start = useContext(StartDownload)
  const file = files[kind]

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button > 1) return
    const metadata = __DESKPLANT_DOWNLOADS__[file.name]
    const regularClick = event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
    const canVerifyDownload = crypto.subtle && typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function'
    if (backup && regularClick && start && metadata && canVerifyDownload) {
      event.preventDefault()
      start(kind, metadata)
      return
    }
    if (kind === 'app') recordDownload(backup ? 'backup-started' : 'cnb-started')
  }

  return (
    <a
      href={backup ? file.href : file.domesticHref}
      download={backup ? file.name : undefined}
      onClick={handleClick}
      onAuxClick={handleClick}
      className={className}
    >
      {children}
    </a>
  )
}
