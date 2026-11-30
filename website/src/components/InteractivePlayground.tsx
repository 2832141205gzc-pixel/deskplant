import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowDownToLine,
  CheckCircle2,
  Coins,
  Droplets,
  FileText,
  Keyboard,
  Package,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react'
import heroWindowDesk from '@/assets/hero-window-desk.webp'
import spriteJade from '@/assets/sprite-jade.png'
import spriteBlueberry from '@/assets/sprite-blueberry.png'
import {
  BlueberryInteractivePot,
  WaterDropletsOverlay,
} from './BotanicalIllustrations'

type PlantId = 'jade' | 'blueberry'

const INITIAL_MOISTURE = 46
const INITIAL_COIN_PROGRESS = 22
const COIN_REWARD = 15
const INITIAL_RIPE_BERRIES = 2

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function InteractivePlayground({ onMakeCard }: { onMakeCard: (id: PlantId) => void }) {
  const [selectedPlant, setSelectedPlant] = useState<PlantId>('jade')
  const [onDesktop, setOnDesktop] = useState<Record<PlantId, boolean>>({
    jade: false,
    blueberry: false,
  })

  // Jade plant state
  const [jadeMoisture, setJadeMoisture] = useState(INITIAL_MOISTURE)
  const [isWatering, setIsWatering] = useState(false)
  const [coinProgress, setCoinProgress] = useState(INITIAL_COIN_PROGRESS)
  const [coinReady, setCoinReady] = useState(false)
  const [coins, setCoins] = useState(0)
  const [coinPopText, setCoinPopText] = useState<string | null>(null)

  // Blueberry plant state
  const [ripeBerries, setRipeBerries] = useState(INITIAL_RIPE_BERRIES)
  const [isHarvesting, setIsHarvesting] = useState(false)
  const [warehouseBlueberries, setWarehouseBlueberries] = useState(0)
  const [harvestToast, setHarvestToast] = useState<string | null>(null)

  // Accessible live region announcement
  const [liveMessage, setLiveMessage] = useState(
    '请选择「花园 · 玉树」或「果园 · 蓝莓」，然后点击「移到桌面」开始试玩。',
  )

  const radioRefs = useRef<Record<PlantId, HTMLButtonElement | null>>({
    jade: null,
    blueberry: null,
  })
  const waterTimerRef = useRef<number | null>(null)
  const coinPopTimerRef = useRef<number | null>(null)
  const harvestTimerRef = useRef<number | null>(null)

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current)
      if (coinPopTimerRef.current) window.clearTimeout(coinPopTimerRef.current)
      if (harvestTimerRef.current) window.clearTimeout(harvestTimerRef.current)
    }
  }, [])

  // Accelerated coin production loop while Jade is on the desktop
  useEffect(() => {
    if (!onDesktop.jade || coinReady) return

    const timer = window.setInterval(() => {
      setCoinProgress((prev) => {
        const step = jadeMoisture >= 70 ? 5.2 : 2.7
        const next = Math.min(100, prev + step)
        if (next >= 100) {
          setCoinReady(true)
          setLiveMessage('玉树金币已就绪，点击「领取金币」即可收入钱包。')
        }
        return next
      })
    }, 160)

    return () => window.clearInterval(timer)
  }, [onDesktop.jade, coinReady, jadeMoisture])

  const handleMoveToDesktop = (plantId: PlantId) => {
    if (onDesktop[plantId]) return
    setOnDesktop((prev) => ({ ...prev, [plantId]: true }))
    setLiveMessage(
      plantId === 'jade'
        ? '已将「花园 · 玉树」移到桌面预览。可以给玉树浇水并领取加速产出的金币。'
        : '已将「果园 · 蓝莓」移到桌面预览。枝头挂着 2 颗熟果，点击「采摘」即可入库。',
    )
  }

  const handleReturnPlant = (plantId: PlantId) => {
    if (!onDesktop[plantId]) return
    setOnDesktop((prev) => ({ ...prev, [plantId]: false }))
    setLiveMessage(
      plantId === 'jade'
        ? '已将「花园 · 玉树」移回花园原处。'
        : '已将「果园 · 蓝莓」移回果园原处。',
    )
  }

  const handleWaterJade = () => {
    if (!onDesktop.jade) return
    if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current)

    const nextMoisture = Math.min(100, jadeMoisture + 28)
    setJadeMoisture(nextMoisture)
    setIsWatering(true)

    // Watering also gives an immediate boost to accelerated coin generation
    if (!coinReady) {
      setCoinProgress((prev) => {
        const boosted = Math.min(100, prev + 26)
        if (boosted >= 100) {
          setCoinReady(true)
        }
        return boosted
      })
    }

    setLiveMessage(`已为玉树浇水，当前水分 ${nextMoisture}%，产币速度已加快。`)

    const animDuration = prefersReducedMotion() ? 180 : 720
    waterTimerRef.current = window.setTimeout(() => {
      setIsWatering(false)
    }, animDuration)
  }

  const handleClaimCoins = () => {
    if (!coinReady) return
    const nextCoins = coins + COIN_REWARD
    setCoins(nextCoins)
    setCoinReady(false)
    setCoinProgress(0)
    setJadeMoisture((prev) => Math.max(40, prev - 14))
    setCoinPopText(`+${COIN_REWARD} 金币`)
    setLiveMessage(`已领取 ${COIN_REWARD} 金币，当前共有 ${nextCoins} 金币。`)

    if (coinPopTimerRef.current) window.clearTimeout(coinPopTimerRef.current)
    coinPopTimerRef.current = window.setTimeout(() => {
      setCoinPopText(null)
    }, 950)
  }

  const handleHarvestBlueberry = () => {
    if (!onDesktop.blueberry || ripeBerries <= 0 || isHarvesting) return

    const finishHarvest = () => {
      setRipeBerries(0)
      setIsHarvesting(false)
      setWarehouseBlueberries((prev) => prev + 2)
      setHarvestToast('已入库 2 颗蓝莓')
      setLiveMessage('采摘成功：两颗熟果已从枝头采下，仓库计数增加 2，已入库 2 颗蓝莓。')
    }

    if (prefersReducedMotion()) {
      finishHarvest()
      return
    }

    setIsHarvesting(true)
    if (harvestTimerRef.current) window.clearTimeout(harvestTimerRef.current)
    harvestTimerRef.current = window.setTimeout(finishHarvest, 410)
  }

  const handleReset = () => {
    if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current)
    if (coinPopTimerRef.current) window.clearTimeout(coinPopTimerRef.current)
    if (harvestTimerRef.current) window.clearTimeout(harvestTimerRef.current)

    setSelectedPlant('jade')
    setOnDesktop({ jade: false, blueberry: false })
    setJadeMoisture(INITIAL_MOISTURE)
    setIsWatering(false)
    setCoinProgress(INITIAL_COIN_PROGRESS)
    setCoinReady(false)
    setCoins(0)
    setCoinPopText(null)
    setRipeBerries(INITIAL_RIPE_BERRIES)
    setIsHarvesting(false)
    setWarehouseBlueberries(0)
    setHarvestToast(null)
    setLiveMessage('已重置试玩状态，所有植物回到原处，水分与熟果已恢复初始状态。')
  }

  const handleRadioKeyDown = (e: React.KeyboardEvent, current: PlantId) => {
    if (
      e.key === 'ArrowRight' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp'
    ) {
      e.preventDefault()
      const next: PlantId = current === 'jade' ? 'blueberry' : 'jade'
      setSelectedPlant(next)
      radioRefs.current[next]?.focus()
    }
  }

  const hasAnyPlantOnDesktop = onDesktop.jade || onDesktop.blueberry
  const selectedIsOnDesktop = onDesktop[selectedPlant]

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="scroll-mt-20 border-y border-[#1E3F32]/10 bg-[#EFE8DA]/65 py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3F32] px-3 py-1 text-xs font-medium text-[#FCF9F2]">
                <Sparkles className="h-3.5 w-3.5 text-[#E5B85B]" aria-hidden="true" />
                <span>互动试玩</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C66547]/35 bg-[#F6E5DD] px-3 py-1 text-xs font-semibold text-[#9F492E]">
                网页模拟 · 时间已加速
              </span>
            </div>

            <h2
              id="playground-heading"
              className="font-editorial text-2xl font-bold tracking-tight text-[#1A2B23] sm:text-3xl lg:text-[2.15rem]"
            >
              选一盆植物，直接搬到桌面试试看
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#485B51] sm:text-base">
              先选「花园 · 玉树」或「果园 · 蓝莓」，再点「移到桌面」。可以给玉树浇水领金币，或采摘枝头的两颗熟蓝莓。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden items-center gap-1.5 text-xs text-[#6C7C73] sm:inline-flex">
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>支持方向键与 Tab / Enter 操作</span>
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1E3F32]/18 bg-[#FCF9F2] px-4 py-2 text-sm font-medium text-[#1E3F32] shadow-xs transition-colors hover:border-[#1E3F32]/35 hover:bg-[#E4ECE6]/60"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>重置试玩</span>
            </button>
            <a href="#share-card" onClick={() => onMakeCard(selectedPlant)}
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#1E3F32]/20 bg-[#FCF9F2] px-4 py-2 text-sm font-medium text-[#1E3F32] hover:bg-[#E4ECE6]">
              用这盆做分享卡
            </a>
          </div>
        </div>

        {/* Main Interactive Shell */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left Panel: Plant Selection & Warehouse Counters */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#1E3F32]/12 bg-[#FCF9F2] p-4 shadow-[0_12px_32px_-20px_rgba(26,43,35,0.22)] sm:p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1E3F32]">
                  1. 选择一株植物
                </h3>
                <span className="text-xs text-[#6C7C73]">点击或方向键切换</span>
              </div>

              {/* Two Selectable Plant Options */}
              <div
                role="radiogroup"
                aria-label="选择要移到桌面的植物"
                className="mt-3.5 grid grid-cols-2 gap-3 lg:grid-cols-1"
              >
                {/* Option 1: 花园 · 玉树 */}
                <button
                  ref={(el) => {
                    radioRefs.current.jade = el
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selectedPlant === 'jade'}
                  tabIndex={selectedPlant === 'jade' ? 0 : -1}
                  onClick={() => setSelectedPlant('jade')}
                  onKeyDown={(e) => handleRadioKeyDown(e, 'jade')}
                  className={`group relative flex flex-col items-center gap-2.5 rounded-xl border p-3 text-left transition-all sm:flex-row sm:items-center sm:gap-3.5 sm:p-3.5 ${
                    selectedPlant === 'jade'
                      ? 'border-[#1E3F32] bg-[#E4ECE6]/65 shadow-[0_6px_18px_-12px_rgba(30,63,50,0.45)] ring-1 ring-[#1E3F32]/20'
                      : 'border-[#1E3F32]/12 bg-[#F7F3EA]/70 hover:border-[#1E3F32]/30 hover:bg-[#F7F3EA]'
                  }`}
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#FCF9F2] p-1.5 shadow-xs">
                    <img
                      src={spriteJade}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-between">
                      <span className="text-sm font-bold text-[#1A2B23]">
                        花园 · 玉树
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          onDesktop.jade
                            ? 'bg-[#1E3F32] text-[#FCF9F2]'
                            : 'bg-[#E4ECE6] text-[#1E3F32]'
                        }`}
                      >
                        {onDesktop.jade ? '已在桌面' : '在花园中'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[#5A6D62]">
                      可浇水补湿，演示加速产币与领取金币
                    </p>
                  </div>
                </button>

                {/* Option 2: 果园 · 蓝莓 */}
                <button
                  ref={(el) => {
                    radioRefs.current.blueberry = el
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selectedPlant === 'blueberry'}
                  tabIndex={selectedPlant === 'blueberry' ? 0 : -1}
                  onClick={() => setSelectedPlant('blueberry')}
                  onKeyDown={(e) => handleRadioKeyDown(e, 'blueberry')}
                  className={`group relative flex flex-col items-center gap-2.5 rounded-xl border p-3 text-left transition-all sm:flex-row sm:items-center sm:gap-3.5 sm:p-3.5 ${
                    selectedPlant === 'blueberry'
                      ? 'border-[#1E3F32] bg-[#E4ECE6]/65 shadow-[0_6px_18px_-12px_rgba(30,63,50,0.45)] ring-1 ring-[#1E3F32]/20'
                      : 'border-[#1E3F32]/12 bg-[#F7F3EA]/70 hover:border-[#1E3F32]/30 hover:bg-[#F7F3EA]'
                  }`}
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#FCF9F2] p-1.5 shadow-xs">
                    <img
                      src={spriteBlueberry}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-between">
                      <span className="text-sm font-bold text-[#1A2B23]">
                        果园 · 蓝莓
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          onDesktop.blueberry
                            ? 'bg-[#1E3F32] text-[#FCF9F2]'
                            : 'bg-[#F6E5DD] text-[#9F492E]'
                        }`}
                      >
                        {onDesktop.blueberry
                          ? '已在桌面'
                          : ripeBerries > 0
                            ? `${ripeBerries} 颗熟果`
                            : '已采收'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[#5A6D62]">
                      枝头带两颗熟果，点击采摘直接收入仓库
                    </p>
                  </div>
                </button>
              </div>

              {/* Step 2: Primary Move to Desktop / Return Button */}
              <div className="mt-4">
                {!selectedIsOnDesktop ? (
                  <button
                    type="button"
                    onClick={() => handleMoveToDesktop(selectedPlant)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3F32] px-4 py-3 text-sm font-semibold text-[#FCF9F2] shadow-sm transition-colors hover:bg-[#295342]"
                  >
                    <ArrowDownToLine className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      移到桌面（{selectedPlant === 'jade' ? '花园 · 玉树' : '果园 · 蓝莓'}）
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleReturnPlant(selectedPlant)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#1E3F32]/25 bg-[#F7F3EA] px-4 py-3 text-sm font-semibold text-[#1E3F32] transition-colors hover:bg-[#E4ECE6]"
                  >
                    <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      移回原处（{selectedPlant === 'jade' ? '花园 · 玉树' : '果园 · 蓝莓'}）
                    </span>
                  </button>
                )}
                <p className="mt-2 text-center text-xs text-[#6C7C73]">
                  两盆植物可同时摆上桌面，也能分别移回原处
                </p>
              </div>
            </div>

            {/* Live Wallet & Warehouse Counters */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#1E3F32]/10 pt-4">
              <div className="rounded-xl border border-[#1E3F32]/10 bg-[#F7F3EA]/80 px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-xs text-[#5A6D62]">
                  <Coins className="h-3.5 w-3.5 text-[#D49B38]" aria-hidden="true" />
                  <span>已领金币</span>
                </div>
                <div className="font-tabular mt-1 text-xl font-bold text-[#1A2B23]">
                  {coins}
                </div>
              </div>

              <div className="rounded-xl border border-[#1E3F32]/10 bg-[#F7F3EA]/80 px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-xs text-[#5A6D62]">
                  <Package className="h-3.5 w-3.5 text-[#445F97]" aria-hidden="true" />
                  <span>仓库 · 蓝莓</span>
                </div>
                <div className="font-tabular mt-1 flex items-baseline gap-1 text-xl font-bold text-[#1A2B23]">
                  <span>{warehouseBlueberries}</span>
                  <span className="text-xs font-medium text-[#6C7C73]">颗</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive Windows Desktop Preview */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#1E3F32]/15 bg-[#FCF9F2] shadow-[0_18px_42px_-24px_rgba(26,43,35,0.28)] lg:col-span-8">
            {/* Desktop Preview Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3F32]/10 bg-[#FCF9F2] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3B6D57]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[#1E3F32]">
                  Windows 桌面预览
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#F6E5DD] px-2.5 py-0.5 font-medium text-[#9F492E]">
                  网页模拟 · 时间已加速
                </span>
              </div>
            </div>

            {/* Sunlit Windows Desktop Canvas */}
            <div className="relative flex min-h-[380px] flex-1 flex-col justify-between overflow-hidden bg-[#D8C5A6] sm:min-h-[430px]">
              <img
                src={heroWindowDesk}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-88"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FCF9F2]/35 via-transparent to-[#192822]/45"
              />

              {/* Subtle Desktop Icons on Top-Left (gives unmistakable Windows desktop context) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 hidden flex-col gap-3 sm:flex"
              >
                <div className="flex w-16 flex-col items-center gap-1 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/55 bg-[#FCF9F2]/80 text-[#1E3F32] shadow-xs backdrop-blur-sm">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="rounded bg-[#1A2B23]/60 px-1.5 py-0.5 text-[10px] text-[#FCF9F2]">
                    工作计划
                  </span>
                </div>
                <div className="flex w-16 flex-col items-center gap-1 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/55 bg-[#FCF9F2]/80 text-[#C66547] shadow-xs backdrop-blur-sm">
                    <Package className="h-5 w-5" />
                  </div>
                  <span className="rounded bg-[#1A2B23]/60 px-1.5 py-0.5 text-[10px] text-[#FCF9F2]">
                    灵感摘录
                  </span>
                </div>
              </div>

              {/* Harvest Confirmation Toast */}
              {harvestToast && (
                <div className="relative z-20 mx-auto mt-3.5 px-4">
                  <div className="animate-dp-enter inline-flex items-center gap-2 rounded-full border border-[#1E3F32]/20 bg-[#1E3F32] px-4 py-1.5 text-xs font-semibold text-[#FCF9F2] shadow-md sm:text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[#8AD5A3]" aria-hidden="true" />
                    <span>{harvestToast}</span>
                  </div>
                </div>
              )}

              {/* Active Plant Area on the Desk */}
              <div className="relative z-10 flex flex-1 flex-col items-center justify-end px-3 pt-6 pb-4 sm:px-6 sm:pb-5">
                {!hasAnyPlantOnDesktop ? (
                  <div className="my-auto w-full max-w-md rounded-2xl border border-dashed border-[#1E3F32]/35 bg-[#FCF9F2]/90 p-5 text-center shadow-sm backdrop-blur-md sm:p-6">
                    <p className="font-editorial text-base font-bold text-[#1E3F32] sm:text-lg">
                      桌面还是空的
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#485B51] sm:text-sm">
                      选中「花园 · 玉树」或「果园 · 蓝莓」，点击「移到桌面」，盆栽就会安静地摆到这里。
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlant('jade')
                          handleMoveToDesktop('jade')
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E3F32] px-3.5 py-2 text-xs font-semibold text-[#FCF9F2] transition-colors hover:bg-[#295342]"
                      >
                        移入「花园 · 玉树」
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlant('blueberry')
                          handleMoveToDesktop('blueberry')
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C66547]/45 bg-[#FCF9F2] px-3.5 py-2 text-xs font-semibold text-[#9F492E] transition-colors hover:bg-[#F6E5DD]"
                      >
                        移入「果园 · 蓝莓」
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`grid w-full items-end gap-4 ${
                      onDesktop.jade && onDesktop.blueberry
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'mx-auto max-w-sm grid-cols-1'
                    }`}
                  >
                    {/* Desktop Plant Card: 花园 · 玉树 */}
                    {onDesktop.jade && (
                      <div className="animate-dp-enter flex flex-col items-center">
                        {/* Floating Plant Stage */}
                        <div className="relative flex flex-col items-center">
                          {/* Coin Ready Floating Trigger */}
                          {coinReady && (
                            <button
                              type="button"
                              onClick={handleClaimCoins}
                              className="animate-dp-coin-float mb-1 inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#D49B38] bg-[#FFF8E6] px-3 py-1 text-xs font-bold text-[#8A5A0A] shadow-md transition-transform hover:scale-105"
                            >
                              <Coins className="h-3.5 w-3.5 text-[#D49B38]" aria-hidden="true" />
                              <span className="font-tabular">领取 +{COIN_REWARD} 金币</span>
                            </button>
                          )}

                          {/* Claimed Floating Pop Text */}
                          {coinPopText && (
                            <span
                              aria-hidden="true"
                              className="animate-dp-pop font-tabular pointer-events-none absolute -top-2 z-30 rounded-full bg-[#1E3F32] px-2.5 py-0.5 text-xs font-bold text-[#F5D37E] shadow"
                            >
                              {coinPopText}
                            </span>
                          )}

                          <WaterDropletsOverlay active={isWatering} />

                          <img
                            src={spriteJade}
                            alt="桌面上的花园玉树盆栽"
                            className="h-36 w-auto object-contain drop-shadow-[0_12px_14px_rgba(26,43,35,0.32)] sm:h-44"
                          />
                        </div>

                        {/* DeskPlant Floating Care Dock for Jade */}
                        <div className="mt-2 w-full rounded-xl border border-white/65 bg-[#FCF9F2]/94 p-3 shadow-md backdrop-blur-md">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1E3F32]">
                              花园 · 玉树
                            </span>
                            <button
                              type="button"
                              onClick={() => handleReturnPlant('jade')}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#5A6D62] transition-colors hover:bg-[#EFE8DA] hover:text-[#1E3F32]"
                            >
                              <Undo2 className="h-3 w-3" aria-hidden="true" />
                              <span>移回原处</span>
                            </button>
                          </div>

                          {/* Moisture Bar */}
                          <div className="mt-2.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="inline-flex items-center gap-1 font-medium text-[#485B51]">
                                <Droplets className="h-3 w-3 text-[#3F93B8]" aria-hidden="true" />
                                <span>水分</span>
                              </span>
                              <span className="font-tabular font-semibold text-[#1E3F32]">
                                {jadeMoisture}%
                              </span>
                            </div>
                            <div
                              role="progressbar"
                              aria-label="玉树水分"
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={jadeMoisture}
                              className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E4ECE6]"
                            >
                              <div
                                className="h-full rounded-full bg-[#3F93B8] transition-all duration-300"
                                style={{ width: `${jadeMoisture}%` }}
                              />
                            </div>
                          </div>

                          {/* Accelerated Coin Progress Bar */}
                          <div className="mt-2.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="inline-flex items-center gap-1 font-medium text-[#485B51]">
                                <Coins className="h-3 w-3 text-[#D49B38]" aria-hidden="true" />
                                <span>产币进度</span>
                              </span>
                              <span className="font-tabular font-semibold text-[#9C6C1B]">
                                {coinReady ? '金币就绪' : `${Math.round(coinProgress)}%`}
                              </span>
                            </div>
                            <div
                              role="progressbar"
                              aria-label="玉树产币进度"
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.round(coinProgress)}
                              className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#EFE8DA]"
                            >
                              <div
                                className="h-full rounded-full bg-[#D49B38] transition-all duration-150"
                                style={{ width: `${coinProgress}%` }}
                              />
                            </div>
                          </div>

                          {/* Jade Action Buttons */}
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleWaterJade}
                              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1E3F32] px-3 py-2 text-xs font-semibold text-[#FCF9F2] transition-colors hover:bg-[#295342]"
                            >
                              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>浇水</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleClaimCoins}
                              disabled={!coinReady}
                              className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                                coinReady
                                  ? 'bg-[#D49B38] text-[#1A2B23] shadow-xs hover:bg-[#C38C2A]'
                                  : 'cursor-not-allowed bg-[#EFE8DA] text-[#8B9890]'
                              }`}
                            >
                              <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{coinReady ? `领取 +${COIN_REWARD}` : '产币中...'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Desktop Plant Card: 果园 · 蓝莓 */}
                    {onDesktop.blueberry && (
                      <div className="animate-dp-enter flex flex-col items-center">
                        <div className="relative flex flex-col items-center">
                          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#1E3F32]/15 bg-[#FCF9F2]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3F32] shadow-xs">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                ripeBerries > 0 ? 'bg-[#445F97]' : 'bg-[#8FA095]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="font-tabular">
                              {ripeBerries > 0 ? `枝头熟果：${ripeBerries} 颗` : '熟果已采收'}
                            </span>
                          </div>

                          <BlueberryInteractivePot
                            hasRipeBerries={ripeBerries > 0}
                            isHarvesting={isHarvesting}
                            className="h-36 w-auto drop-shadow-[0_12px_14px_rgba(26,43,35,0.28)] sm:h-44"
                          />
                        </div>

                        {/* DeskPlant Floating Care Dock for Blueberry */}
                        <div className="mt-2 w-full rounded-xl border border-white/65 bg-[#FCF9F2]/94 p-3 shadow-md backdrop-blur-md">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1E3F32]">
                              果园 · 蓝莓
                            </span>
                            <button
                              type="button"
                              onClick={() => handleReturnPlant('blueberry')}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#5A6D62] transition-colors hover:bg-[#EFE8DA] hover:text-[#1E3F32]"
                            >
                              <Undo2 className="h-3 w-3" aria-hidden="true" />
                              <span>移回原处</span>
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between rounded-lg bg-[#F7F3EA] px-2.5 py-2 text-[11px]">
                            <span className="text-[#485B51]">
                              {ripeBerries > 0 ? '枝头有 2 颗成熟蓝莓' : '已入库 2 颗蓝莓'}
                            </span>
                            <span className="font-tabular font-semibold text-[#1E3F32]">
                              仓库 {warehouseBlueberries} 颗
                            </span>
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleHarvestBlueberry}
                              disabled={ripeBerries <= 0 || isHarvesting}
                              className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                                ripeBerries > 0 && !isHarvesting
                                  ? 'bg-[#C66547] text-[#FCF9F2] shadow-xs hover:bg-[#AD5236]'
                                  : 'cursor-not-allowed bg-[#EFE8DA] text-[#8B9890]'
                              }`}
                            >
                              <Package className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {ripeBerries > 0
                                  ? '采摘（2 颗熟果）'
                                  : '已采摘 · 可点重置再试'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Simulated Windows Taskbar */}
              <div
                aria-hidden="true"
                className="relative z-20 flex h-9 items-center justify-between border-t border-white/25 bg-[#192822]/82 px-3.5 text-[11px] text-[#E6EEE8] backdrop-blur-md"
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid h-3.5 w-3.5 grid-cols-2 gap-[1.5px]">
                    <span className="rounded-[1px] bg-[#A7CEE0]" />
                    <span className="rounded-[1px] bg-[#A7CEE0]" />
                    <span className="rounded-[1px] bg-[#A7CEE0]" />
                    <span className="rounded-[1px] bg-[#A7CEE0]" />
                  </span>
                  <span className="rounded bg-white/14 px-2 py-0.5 text-[10px] font-medium text-[#FCF9F2]">
                    DeskPlant 桌面模式
                  </span>
                </div>
                <div className="font-tabular flex items-center gap-3 text-[10px] text-[#D7E3DB]">
                  <span>金币 {coins}</span>
                  <span>蓝莓 {warehouseBlueberries}</span>
                </div>
              </div>
            </div>

            {/* Accessible Status Bar (also acts as aria-live region for screen readers & keyboard feedback) */}
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-3 border-t border-[#1E3F32]/10 bg-[#FCF9F2] px-4 py-2.5 text-xs text-[#485B51]"
            >
              <span>{liveMessage}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
