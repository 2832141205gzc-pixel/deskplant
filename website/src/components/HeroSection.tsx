import React from 'react'
import {
  BookOpen,
  Coins,
  Download,
  Droplets,
  Monitor,
  Play,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import { SITE_CONFIG } from '@/config/site'
import { FileDownloadLink } from './FileDownload'
import heroWindowDesk from '@/assets/hero-window-desk.webp'
import spriteJade from '@/assets/sprite-jade.png'
import spriteBlueberry from '@/assets/sprite-blueberry.png'
import { BotanicalLineSprig, DeskPlantMark } from './BotanicalIllustrations'

export function HeroSection({
  onScrollTo,
}: {
  onScrollTo: (sectionId: string) => void
}) {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-11 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy & Entry Actions */}
          <div className="lg:col-span-6">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1E3F32]/15 bg-[#FCF9F2] px-3.5 py-1.5 text-xs font-medium text-[#1E3F32] shadow-[0_1px_2px_rgba(30,63,50,0.04)]">
              <span className="h-2 w-2 rounded-full bg-[#C66547]" aria-hidden="true" />
              <span>Windows 桌面盆栽应用 · 免费离线体验</span>
            </div>

            <h1 className="font-editorial text-[2.15rem] leading-[1.2] font-bold tracking-tight text-[#1A2B23] sm:text-5xl sm:leading-[1.16] lg:text-[3.3rem] lg:leading-[1.15]">
              把一小片花园
              <br />
              <span className="relative inline-block text-[#1E3F32]">
                搬到桌面。
                <span
                  aria-hidden="true"
                  className="absolute right-3 -bottom-1 left-0 h-2.5 rounded-full bg-[#C66547]/20"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-[1.8] text-[#485B51] sm:text-lg sm:leading-[1.85]">
              浇一壶水，摘几颗蓝莓。想种，就从幼苗开始；想看，就把养成的植物搬到桌面。
            </p>

            {/* Three Entry Actions */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <FileDownloadLink
                kind="app"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#1E3F32] px-6 py-3 text-[15px] font-semibold text-[#FCF9F2] shadow-[0_8px_20px_-8px_rgba(30,63,50,0.45)] transition-colors hover:bg-[#295342]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>下载 Windows 版</span>
              </FileDownloadLink>

              <button
                type="button"
                onClick={() => onScrollTo('playground')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#C66547]/45 bg-[#FCF9F2] px-5 py-3 text-[15px] font-semibold text-[#9F492E] transition-colors hover:border-[#C66547] hover:bg-[#F6E5DD]/70"
              >
                <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                <span>先试玩</span>
              </button>

              <button
                type="button"
                onClick={() => onScrollTo('guide-card')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#1E3F32]/16 bg-transparent px-4.5 py-3 text-[15px] font-medium text-[#1E3F32] transition-colors hover:border-[#1E3F32]/35 hover:bg-[#EFE8DA]/70"
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>园丁指南</span>
              </button>
            </div>

            {/* System & Offline Assurance Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#1E3F32]/10 pt-5 text-xs font-medium text-[#5A6D62] sm:text-[13px]">
              <span className="inline-flex items-center gap-1.5">
                <Monitor className="h-3.5 w-3.5 text-[#1E3F32]" aria-hidden="true" />
                <span>支持 {SITE_CONFIG.supportedOs}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-3.5 w-3.5 text-[#1E3F32]" aria-hidden="true" />
                <span>应用可离线使用</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#C66547]" aria-hidden="true" />
                <span>无需登录，打开即种</span>
              </span>
            </div>
          </div>

          {/* Right Showcase: Real DeskPlant Potted Desktop Vignette + Window Light + Oak Desk + Botanical Sprig */}
          <div className="relative lg:col-span-6">
            <BotanicalLineSprig className="pointer-events-none absolute -top-9 -right-6 hidden h-32 w-28 text-[#1E3F32]/20 sm:block" />

            <div className="relative rounded-[26px] border border-[#1E3F32]/14 bg-[#FCF9F2] p-2.5 shadow-[0_24px_56px_-26px_rgba(26,43,35,0.28)] sm:p-3">
              {/* Sunlit Window & Oak Desk Stage */}
              <div className="relative aspect-[5/4] overflow-hidden rounded-[20px] bg-[#E8D8BE]">
                <img
                  src={heroWindowDesk}
                  alt="晨间窗光照亮的浅橡木书桌场景，作为 DeskPlant 桌面盆栽展示背景"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1A2B23]/48 via-[#1A2B23]/6 to-transparent"
                />

                {/* Realistic DeskPlant Greenhouse App Mini-Window */}
                <div className="absolute top-3 left-3 z-10 w-[56%] max-w-[260px] rounded-xl border border-white/55 bg-[#FCF9F2]/92 p-2.5 shadow-[0_12px_28px_-10px_rgba(26,43,35,0.32)] backdrop-blur-md sm:top-4 sm:left-4 sm:p-3">
                  <div className="flex items-center justify-between border-b border-[#1E3F32]/10 pb-2">
                    <div className="flex items-center gap-1.5">
                      <DeskPlantMark className="h-4 w-4" />
                      <span className="text-[11px] font-semibold text-[#1E3F32]">
                        DeskPlant · 窗台温室
                      </span>
                    </div>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F32]/25" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C66547]/65" />
                    </div>
                  </div>

                  <div className="mt-2 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between rounded-lg bg-[#E4ECE6]/75 px-2 py-1.5">
                      <span className="font-medium text-[#1E3F32]">花园 · 玉树</span>
                      <span className="rounded-full bg-[#1E3F32] px-1.5 py-0.5 text-[10px] font-medium text-[#FCF9F2]">
                        桌面展示中
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-[#F7F3EA] px-2 py-1.5">
                      <span className="font-medium text-[#485B51]">果园 · 蓝莓</span>
                      <span className="font-tabular text-[10px] font-semibold text-[#C66547]">
                        2 颗熟果
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#5A6D62]">
                    <span className="inline-flex items-center gap-1">
                      <Droplets className="h-3 w-3 text-[#3F93B8]" aria-hidden="true" />
                      <span>水分 88%</span>
                    </span>
                    <span className="font-tabular inline-flex items-center gap-1 font-semibold text-[#9C6C1B]">
                      <Coins className="h-3 w-3 text-[#D49B38]" aria-hidden="true" />
                      <span>165 金币</span>
                    </span>
                  </div>
                </div>

                {/* Floating DeskPlant Care Pill (top-right) */}
                <div className="absolute top-3 right-3 z-10 hidden items-center gap-1.5 rounded-full border border-white/60 bg-[#FCF9F2]/90 px-3 py-1 text-[11px] font-medium text-[#1E3F32] shadow-sm backdrop-blur-md sm:top-4 sm:right-4 sm:inline-flex">
                  <span className="h-2 w-2 rounded-full bg-[#3B6D57]" aria-hidden="true" />
                  <span>透明悬浮 · 离线生长</span>
                </div>

                {/* Transparent Potted DeskPlant Widgets Standing on the Wooden Desk */}
                <div className="pointer-events-none absolute inset-x-3 bottom-10 z-20 flex items-end justify-end gap-1 sm:inset-x-5 sm:bottom-11 sm:gap-3">
                  {/* Jade Plant Desktop Widget */}
                  <div className="relative flex flex-col items-center">
                    <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-[#D49B38]/40 bg-[#FCF9F2]/95 px-2 py-0.5 text-[10px] font-semibold text-[#8E6114] shadow-sm">
                      <Coins className="h-2.5 w-2.5 text-[#D49B38]" aria-hidden="true" />
                      <span className="font-tabular">+15 金币就绪</span>
                    </div>
                    <img
                      src={spriteJade}
                      alt="DeskPlant 桌面玉树盆栽透明素材"
                      className="h-32 w-auto object-contain drop-shadow-[0_12px_14px_rgba(26,43,35,0.34)] sm:h-44 lg:h-48"
                    />
                  </div>

                  {/* Blueberry Plant Desktop Widget */}
                  <div className="relative flex flex-col items-center">
                    <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-[#1E3F32]/15 bg-[#FCF9F2]/95 px-2 py-0.5 text-[10px] font-medium text-[#1E3F32] shadow-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#445F97]" aria-hidden="true" />
                      <span>蓝莓 · 可采摘</span>
                    </div>
                    <img
                      src={spriteBlueberry}
                      alt="DeskPlant 桌面蓝莓盆栽透明素材"
                      className="h-36 w-auto object-contain drop-shadow-[0_12px_14px_rgba(26,43,35,0.34)] sm:h-48 lg:h-52"
                    />
                  </div>
                </div>

                {/* Subtle Windows 11 Frosted Taskbar Strip */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 z-30 flex h-9 items-center justify-between border-t border-white/25 bg-[#192822]/78 px-3.5 text-[11px] text-[#ECF2ED] backdrop-blur-md"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid h-4 w-4 grid-cols-2 gap-[1.5px] opacity-85">
                      <span className="rounded-[1px] bg-[#9EC6D8]" />
                      <span className="rounded-[1px] bg-[#9EC6D8]" />
                      <span className="rounded-[1px] bg-[#9EC6D8]" />
                      <span className="rounded-[1px] bg-[#9EC6D8]" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-white/14 px-2 py-0.5 text-[10px] font-medium text-[#FCF9F2]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7ED09A]" />
                      DeskPlant 运行中
                    </span>
                  </div>
                  <div className="font-tabular flex items-center gap-2.5 text-[10px] text-[#DCE6DF]">
                    <span>离线模式</span>
                    <span>10:24</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
