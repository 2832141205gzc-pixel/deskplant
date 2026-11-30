import React from 'react'
import { Download } from 'lucide-react'
import { SITE_CONFIG } from '@/config/site'
import { DeskPlantMark } from './BotanicalIllustrations'

export function Navbar({
  onScrollTo,
}: {
  onScrollTo: (sectionId: string) => void
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1E3F32]/10 bg-[#F7F3EA]/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#1E3F32] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#FCF9F2]"
      >
        跳到主要内容
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-85"
          aria-label="DeskPlant 返回顶部"
        >
          <DeskPlantMark className="h-7 w-7 shrink-0" />
          <div className="flex items-baseline gap-2">
            <span className="font-editorial text-lg font-bold tracking-tight text-[#1E3F32]">
              DeskPlant
            </span>
            <span className="hidden text-xs font-medium text-[#6C7C73] sm:inline">
              Windows 桌面盆栽
            </span>
          </div>
        </a>

        <nav aria-label="页面导航" className="hidden items-center gap-7 md:flex">
          <button
            type="button"
            onClick={() => onScrollTo('playground')}
            className="text-sm font-medium text-[#485B51] transition-colors hover:text-[#1E3F32]"
          >
            互动试玩
          </button>
          <button
            type="button"
            onClick={() => onScrollTo('gameplay')}
            className="text-sm font-medium text-[#485B51] transition-colors hover:text-[#1E3F32]"
          >
            玩法介绍
          </button>
          <button
            type="button"
            onClick={() => onScrollTo('guide-card')}
            className="text-sm font-medium text-[#485B51] transition-colors hover:text-[#1E3F32]"
          >
            园丁指南
          </button>
          <button
            type="button"
            onClick={() => onScrollTo('download')}
            className="text-sm font-medium text-[#485B51] transition-colors hover:text-[#1E3F32]"
          >
            免费下载
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <a href="#share-card" className="whitespace-nowrap rounded-lg px-1.5 py-2 text-sm font-semibold text-[#1E3F32] hover:underline">分享卡</a>
          <button
            type="button"
            onClick={() => onScrollTo('playground')}
            className="inline-flex min-h-[38px] items-center rounded-full border border-[#1E3F32]/20 bg-[#FCF9F2] px-3.5 py-1.5 text-xs font-medium text-[#1E3F32] transition-colors hover:border-[#1E3F32]/40 hover:bg-[#EFE8DA] md:hidden"
          >
            先试玩
          </button>
          <a
            href={SITE_CONFIG.appDownloadUrl}
            download={SITE_CONFIG.appFileName}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1E3F32] px-4 py-2 text-xs font-medium text-[#FCF9F2] shadow-sm transition-colors hover:bg-[#295342] sm:px-4.5 sm:text-sm"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              <span className="hidden sm:inline">下载 Windows 版</span>
              <span className="sm:hidden">下载应用</span>
            </span>
          </a>
        </div>
      </div>
    </header>
  )
}
