import React from 'react'
import {
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileText,
  Monitor,
  WifiOff,
} from 'lucide-react'
import { SITE_CONFIG } from '@/config/site'
import { FileDownloadLink } from './FileDownload'
import spriteJade from '@/assets/sprite-jade.png'
import { DeskPlantMark } from './BotanicalIllustrations'

export function DownloadSection() {
  return (
    <section
      id="download"
      aria-labelledby="download-heading"
      className="scroll-mt-20 border-t border-[#1E3F32]/10 bg-[#EFE8DA]/55 py-18 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C66547] uppercase">
            DOWNLOAD &amp; MANUAL · 获取应用与指南
          </p>
          <h2
            id="download-heading"
            className="font-editorial mt-2.5 text-2xl font-bold tracking-tight text-[#1A2B23] sm:text-3xl lg:text-[2.15rem]"
          >
            把 DeskPlant 带回你的 Windows 桌面
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#485B51] sm:text-base">
            免费下载桌面程序，也可先翻阅 9 页《园丁指南》，快速了解从第一次种植到桌面观赏的全部操作。
          </p>
        </div>

        {/* Two Side-by-Side Download Cards (stack vertically on mobile) */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">
          {/* Card 1: DeskPlant Windows 版 */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#1E3F32]/15 bg-[#FCF9F2] p-6 shadow-[0_18px_40px_-26px_rgba(26,43,35,0.25)] sm:p-8">
            {/* Subtle Pine Top Accent */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#1E3F32] via-[#3B6D57] to-[#C66547]"
            />

            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4ECE6] px-3 py-1 text-xs font-semibold text-[#1E3F32]">
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>支持 {SITE_CONFIG.supportedOs}</span>
                  </span>
                  <h3 className="font-editorial mt-4 text-2xl font-bold text-[#1A2B23]">
                    DeskPlant Windows 版
                  </h3>
                </div>

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#1E3F32]/10 bg-[#F7F3EA] p-2">
                  <img
                    src={spriteJade}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-auto object-contain"
                  />
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#485B51]">
                下载即用的独立桌面程序。把花园和果园留在 Windows 桌面角落，工作间隙随手浇水、采摘、换订单。
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-[#1E3F32]/10 pt-5 text-sm text-[#364A3F]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#1E3F32]" aria-hidden="true" />
                  <span>应用可离线使用，所有植物与图鉴数据保存在本地</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#1E3F32]" aria-hidden="true" />
                  <span>无需登录注册，没有弹窗打扰，随时移上或移回桌面</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <WifiOff className="h-4 w-4 shrink-0 text-[#C66547]" aria-hidden="true" />
                  <span>国内下载由腾讯云 CNB 提供，访客无需登录</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 pt-2">
              <FileDownloadLink
                kind="app"
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3F32] px-6 py-3.5 text-[15px] font-semibold text-[#FCF9F2] shadow-[0_10px_24px_-12px_rgba(30,63,50,0.6)] transition-colors hover:bg-[#295342]"
              >
                <Download className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>下载 DeskPlant.exe</span>
              </FileDownloadLink>
              <p className="mt-2.5 text-center text-xs text-[#54645B]">
                <FileDownloadLink kind="app" backup className="underline underline-offset-4">
                  Windows 版备用下载
                </FileDownloadLink>
              </p>
            </div>
          </div>

          {/* Card 2: 园丁指南 (Manual Booklet Card) */}
          <div
            id="guide-card"
            className="relative flex scroll-mt-24 flex-col justify-between overflow-hidden rounded-[24px] border border-[#1E3F32]/15 bg-[#FCF9F2] p-6 shadow-[0_18px_40px_-26px_rgba(26,43,35,0.25)] sm:p-8"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              {/* Tactile Booklet Cover Style Illustration */}
              <div
                aria-hidden="true"
                className="relative mx-auto w-36 shrink-0 select-none sm:mx-0 sm:w-40"
              >
                {/* Layered paper page edges on right */}
                <div className="absolute top-1.5 -right-1.5 bottom-1.5 w-3 rounded-r-md border border-[#1E3F32]/18 bg-[#EFE8DA]" />
                <div className="absolute top-2.5 -right-2.5 bottom-2.5 w-2 rounded-r-sm border border-[#1E3F32]/12 bg-[#F7F3EA]" />

                {/* Hardcover Booklet */}
                <div className="relative overflow-hidden rounded-l-md rounded-r-xl border border-[#142C22] bg-[#1E3F32] p-3.5 text-[#FCF9F2] shadow-[0_14px_28px_-14px_rgba(26,43,35,0.55)]">
                  {/* Book spine crease */}
                  <div className="absolute inset-y-0 left-2.5 w-px bg-white/15" />
                  {/* Terracotta ribbon marker */}
                  <div className="absolute top-0 right-4 h-7 w-2.5 rounded-b-xs bg-[#C66547]" />

                  <div className="pl-2">
                    <div className="flex items-center gap-1.5">
                      <DeskPlantMark className="h-4 w-4" />
                      <span className="font-tabular text-[9px] tracking-widest text-[#D8C9AE] uppercase">
                        MANUAL
                      </span>
                    </div>

                    <p className="font-editorial mt-2.5 text-base leading-snug font-bold text-[#FCF9F2]">
                      园丁指南
                    </p>
                    <p className="font-tabular mt-0.5 text-[10px] text-[#C5D5CA]">
                      9 页实机图解
                    </p>

                    {/* Inset Botanical Plate */}
                    <div className="mt-3 flex h-24 items-center justify-center rounded-lg bg-[#FCF9F2] p-2">
                      <img
                        src={spriteJade}
                        alt=""
                        className="h-full w-auto object-contain"
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-white/15 pt-2 text-[9px] text-[#C5D5CA]">
                      <span>DeskPlant</span>
                      <span className="font-tabular">PDF · 9P</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Guide Description */}
              <div className="flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6E5DD] px-3 py-1 text-xs font-semibold text-[#9F492E]">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>官方图解手册 · PDF</span>
                </span>

                <h3 className="font-editorial mt-3.5 text-2xl font-bold text-[#1A2B23]">
                  园丁指南
                </h3>

                <p className="mt-2.5 text-base font-medium leading-relaxed text-[#1E3F32]">
                  9 页实机图解，从第一次种植到桌面观赏
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#5A6D62]">
                  包含离线启动说明、84 种植物成长阶段、浇水产币节奏、桌面摆放技巧、果园订单与 1200 × 900 PNG 纪念卡导出步骤。
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium text-[#485B51]">
                  <span className="rounded-md bg-[#F7F3EA] px-2 py-1">初识安装</span>
                  <span className="rounded-md bg-[#F7F3EA] px-2 py-1">浇水与产币</span>
                  <span className="rounded-md bg-[#F7F3EA] px-2 py-1">果园订单</span>
                  <span className="rounded-md bg-[#F7F3EA] px-2 py-1">图鉴纪念卡</span>
                </div>
              </div>
            </div>

            {/* Dual Guide Actions */}
            <div className="mt-7 pt-2">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={SITE_CONFIG.guidePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[#1E3F32] bg-[#FCF9F2] px-5 py-3 text-[15px] font-semibold text-[#1E3F32] transition-colors hover:bg-[#E4ECE6]/75"
                >
                  <BookOpen className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>在线阅读</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                </a>

                <FileDownloadLink
                  kind="guide"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#C66547] px-5 py-3 text-[15px] font-semibold text-[#FCF9F2] shadow-[0_8px_20px_-10px_rgba(198,101,71,0.55)] transition-colors hover:bg-[#AD5236]"
                >
                  <Download className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>下载 PDF</span>
                </FileDownloadLink>
              </div>
              <p className="font-tabular mt-2.5 text-center text-xs text-[#6C7C73]">
                PDF 约 1.7 MB ·{' '}
                <FileDownloadLink kind="guide" backup className="underline underline-offset-4">
                  园丁指南备用下载
                </FileDownloadLink>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
