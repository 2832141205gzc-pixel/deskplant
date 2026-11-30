import React, { useState } from 'react'
import { ArrowUp, BookOpen, Check, Copy, Download, Mail } from 'lucide-react'
import { SITE_CONFIG } from '@/config/site'
import { DeskPlantMark } from './BotanicalIllustrations'

export function Footer({
  onScrollTo,
}: {
  onScrollTo: (sectionId: string) => void
}) {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <footer className="bg-[#1E3F32] text-[#F7F3EA]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-2.5">
              <DeskPlantMark className="h-7 w-7" />
              <span className="font-editorial text-lg font-bold tracking-tight text-[#FCF9F2]">
                DeskPlant
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#CAD9CF]">
              把一小片花园搬到桌面。支持 {SITE_CONFIG.supportedOs}，离线可用，无需登录。
            </p>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-5">
            <p className="text-sm font-semibold text-[#FCF9F2]">
              有建议，或遇到问题？欢迎来信。
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <a
                href={SITE_CONFIG.contactMailto}
                className="font-tabular inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/18 bg-white/8 px-3.5 py-2 text-sm font-medium text-[#FCF9F2] transition-colors hover:border-[#E5B85B]/60 hover:bg-white/14"
              >
                <Mail className="h-4 w-4 text-[#E4A087]" aria-hidden="true" />
                <span>{SITE_CONFIG.contactEmail}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="复制联系邮箱"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#D5E2D9] transition-colors hover:bg-white/10 hover:text-[#FCF9F2]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#8AD5A3]" aria-hidden="true" />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>复制邮箱</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Reused Centralized Download Links */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-[#B6C8BC] uppercase">
              快捷入口
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a
                  href={SITE_CONFIG.appDownloadUrl}
                  download={SITE_CONFIG.appFileName}
                  className="inline-flex items-center gap-2 text-[#EBF2EC] transition-colors hover:text-[#F4B9A3]"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>下载 DeskPlant.exe</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.guidePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#EBF2EC] transition-colors hover:text-[#F4B9A3]"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>在线阅读园丁指南（PDF）</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.guidePdfUrl}
                  download={SITE_CONFIG.guideFileName}
                  className="inline-flex items-center gap-2 text-[#CAD9CF] transition-colors hover:text-[#FCF9F2]"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>下载园丁指南.pdf</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#A8BCB0] sm:flex-row sm:items-center">
          <p>
            DeskPlant · Windows 桌面盆栽应用 · 公开体验页（无需登录）
          </p>
          <button
            type="button"
            onClick={() => onScrollTo('top')}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#D5E2D9] transition-colors hover:bg-white/10 hover:text-[#FCF9F2]"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>回到顶部</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
