import React from 'react'
import {
  Award,
  Check,
  Coins,
  Image as ImageIcon,
  Leaf,
  Package,
  ReceiptText,
  Sparkles,
} from 'lucide-react'
import stageSeedling from '@/assets/stage-seedling.png'
import stageGrowing from '@/assets/stage-growing.png'
import stageMature from '@/assets/stage-mature.png'
import orchardHarvestBench from '@/assets/orchard-harvest-bench.webp'
import spriteJade from '@/assets/sprite-jade.png'
import spriteBlueberry from '@/assets/sprite-blueberry.png'
import { DeskPlantMark } from './BotanicalIllustrations'

const GROWTH_STAGES = [
  {
    step: '01',
    label: '幼苗',
    detail: '破土而出，两片嫩叶',
    image: stageSeedling,
    alt: 'DeskPlant 幼苗阶段陶盆插画，两片刚发芽的嫩绿小叶',
    imgClass: 'h-24 sm:h-28',
  },
  {
    step: '02',
    label: '成长中',
    detail: '枝叶抽长，株型初成',
    image: stageGrowing,
    alt: 'DeskPlant 成长中阶段陶盆插画，叶片逐渐饱满舒展',
    imgClass: 'h-30 sm:h-36',
  },
  {
    step: '03',
    label: '成熟',
    detail: '稳健丰茂，移至桌面观赏',
    image: stageMature,
    alt: 'DeskPlant 成熟阶段陶盆插画，枝繁叶茂的完整玉树盆栽',
    imgClass: 'h-36 sm:h-44',
  },
] as const

const SAMPLE_SPECIES = [
  '玉树',
  '蓝莓',
  '龟背竹',
  '迷迭香',
  '琴叶榕',
  '小金桔',
  '白鹤芋',
  '草莓',
  '虎尾兰',
  '薄荷',
]

export function GameplaySection() {
  return (
    <section
      id="gameplay"
      aria-labelledby="gameplay-heading"
      className="scroll-mt-20 py-18 sm:py-26"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Intro */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C66547] uppercase">
            HOW IT WORKS · 核心玩法
          </p>
          <h2
            id="gameplay-heading"
            className="font-editorial mt-2.5 text-2xl font-bold tracking-tight text-[#1A2B23] sm:text-3xl lg:text-[2.2rem]"
          >
            不赶进度，按你的桌面节奏慢慢种
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#485B51] sm:text-base">
            从一粒种子、一片嫩叶开始，收获果园熟果，再把养成的植物收进图鉴、留在屏幕角落里陪伴日常。
          </p>
        </div>

        {/* Three Editorial Stories */}
        <div className="mt-12 space-y-16 sm:mt-16 sm:space-y-24">
          {/* Story 01: 从一片嫩叶养起 */}
          <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Visual: 3 Growth Stages Showcase */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[24px] border border-[#1E3F32]/12 bg-[#FCF9F2] p-5 shadow-[0_18px_42px_-26px_rgba(26,43,35,0.22)] sm:p-7">
                <div className="flex items-center justify-between border-b border-[#1E3F32]/10 pb-3.5">
                  <div className="flex items-center gap-2">
                    <Leaf className="h-4 w-4 text-[#1E3F32]" aria-hidden="true" />
                    <span className="text-xs font-semibold text-[#1E3F32] sm:text-sm">
                      植物成长三阶段演示
                    </span>
                  </div>
                  <span className="font-tabular rounded-full bg-[#E4ECE6] px-2.5 py-0.5 text-xs font-semibold text-[#1E3F32]">
                    共 84 种可选植物
                  </span>
                </div>

                {/* 3-Stage Botanical Row */}
                <div className="mt-6 grid grid-cols-3 items-end gap-2 sm:gap-5">
                  {GROWTH_STAGES.map((stage, idx) => (
                    <div
                      key={stage.step}
                      className="relative flex flex-col items-center rounded-2xl border border-[#1E3F32]/8 bg-[#F7F3EA]/75 px-2 pt-4 pb-3.5 text-center sm:px-3 sm:pt-5 sm:pb-4"
                    >
                      <span className="font-tabular absolute top-2.5 left-2.5 text-[10px] font-semibold text-[#9A8B7A]">
                        {stage.step}
                      </span>

                      <div className="flex h-36 items-end justify-center sm:h-46">
                        <img
                          src={stage.image}
                          alt={stage.alt}
                          className={`${stage.imgClass} w-auto object-contain drop-shadow-[0_10px_10px_rgba(26,43,35,0.16)]`}
                        />
                      </div>

                      <div className="mt-3 border-t border-[#1E3F32]/10 pt-2.5 w-full">
                        <p className="text-xs font-bold text-[#1E3F32] sm:text-sm">
                          {stage.label}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-snug text-[#5A6D62] sm:text-xs">
                          {stage.detail}
                        </p>
                      </div>

                      {idx < 2 && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 -right-2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-[#1E3F32]/15 bg-[#FCF9F2] text-[10px] font-bold text-[#C66547] sm:flex"
                        >
                          →
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* 84 Species Preview Strip */}
                <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-[#1E3F32]/10 pt-4">
                  {SAMPLE_SPECIES.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-[#1E3F32]/10 bg-[#F7F3EA] px-2.5 py-1 text-[11px] font-medium text-[#485B51]"
                    >
                      {name}
                    </span>
                  ))}
                  <span className="font-tabular rounded-full bg-[#F6E5DD] px-2.5 py-1 text-[11px] font-semibold text-[#9F492E]">
                    +74 种，共 84 种
                  </span>
                </div>
              </div>
            </div>

            {/* Copy */}
            <div className="lg:col-span-5">
              <span className="font-tabular inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C66547]">
                01 · 种植与成长
              </span>
              <h3 className="font-editorial mt-2 text-2xl font-bold text-[#1A2B23] sm:text-[1.75rem]">
                从一片嫩叶养起
              </h3>
              <p className="mt-3.5 text-sm leading-[1.85] text-[#485B51] sm:text-[15px]">
                DeskPlant 内置 <strong className="font-semibold text-[#1E3F32]">84 种可选植物</strong>，涵盖观叶绿植、多肉盆景、香草小品与果园果树。每一盆都从「幼苗」起步，在浇水与光照陪伴下走过「成长中」，直到「成熟」绽放完整株型。
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#364A3F]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66547]" aria-hidden="true" />
                  <span>清晰可见的三阶段形态演变，每次打开桌面都能发现细微长势</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66547]" aria-hidden="true" />
                  <span>花园观赏与果园收获双线并行，可随时把心仪盆栽移到桌面</span>
                </li>
              </ul>
            </div>
          </article>

          {/* Story 02: 收一篮果实，交一份订单 */}
          <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Copy (Left on desktop, second on mobile so visual leads naturally) */}
            <div className="order-2 lg:order-1 lg:col-span-5">
              <span className="font-tabular inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C66547]">
                02 · 果园与订单
              </span>
              <h3 className="font-editorial mt-2 text-2xl font-bold text-[#1A2B23] sm:text-[1.75rem]">
                收一篮果实，交一份订单
              </h3>
              <p className="mt-3.5 text-sm leading-[1.85] text-[#485B51] sm:text-[15px]">
                把蓝莓、草莓或小金桔种在果园里，成熟后轻点枝头即可采摘并自动收入仓库。攒齐所需鲜果，就能在订单栏交付一份邻里订单，换取金币解锁更多种子与花盆。
              </p>

              {/* Crisp 3-Step Flow */}
              <div className="mt-6 grid grid-cols-3 gap-2.5">
                {[
                  { title: '枝头采摘', sub: '熟果落篮' },
                  { title: '自动入库', sub: '清点库存' },
                  { title: '交单换币', sub: '解锁新盆' },
                ].map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[#1E3F32]/10 bg-[#FCF9F2] p-3"
                  >
                    <span className="font-tabular text-[11px] font-bold text-[#C66547]">
                      0{idx + 1}
                    </span>
                    <p className="mt-1 text-xs font-bold text-[#1E3F32] sm:text-sm">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6C7C73]">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual: Orchard & Orders Screenshot Showcase */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="relative overflow-hidden rounded-[24px] border border-[#1E3F32]/12 bg-[#E9DEC9] p-3 shadow-[0_18px_42px_-26px_rgba(26,43,35,0.24)] sm:p-4">
                <img
                  src={orchardHarvestBench}
                  alt="温暖阳光下的木桌、新鲜蓝莓小篮子与黄铜浇水壶氛围图"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#FCF9F2]/65 via-[#F7F3EA]/45 to-[#1E3F32]/20"
                />

                {/* Authentic DeskPlant Orchard & Order App Window Mockup */}
                <div className="relative z-10 overflow-hidden rounded-2xl border border-[#1E3F32]/15 bg-[#FCF9F2]/96 shadow-[0_14px_34px_-16px_rgba(26,43,35,0.34)] backdrop-blur-md">
                  {/* Window Titlebar */}
                  <div className="flex items-center justify-between border-b border-[#1E3F32]/10 bg-[#F7F3EA] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <DeskPlantMark className="h-4.5 w-4.5" />
                      <span className="text-xs font-bold text-[#1E3F32]">
                        DeskPlant · 果园与订单
                      </span>
                    </div>
                    <div className="font-tabular flex items-center gap-2 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7E2] px-2.5 py-0.5 text-[#8E6114]">
                        <Coins className="h-3.5 w-3.5 text-[#D49B38]" aria-hidden="true" />
                        <span>340 金币</span>
                      </span>
                    </div>
                  </div>

                  {/* Window Content Grid */}
                  <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12 sm:p-5">
                    {/* Left: Orchard & Warehouse Stock */}
                    <div className="rounded-xl border border-[#1E3F32]/10 bg-[#F7F3EA]/80 p-3.5 sm:col-span-5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3F32]">
                          <Package className="h-3.5 w-3.5 text-[#445F97]" aria-hidden="true" />
                          <span>果园仓库</span>
                        </span>
                        <span className="text-[10px] font-medium text-[#6C7C73]">已入库</span>
                      </div>

                      <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#FCF9F2] p-2.5">
                        <img
                          src={spriteBlueberry}
                          alt="果园蓝莓盆栽缩略图"
                          className="h-16 w-auto shrink-0 object-contain"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#1A2B23]">蓝莓盆栽</p>
                          <p className="mt-0.5 text-[11px] text-[#5A6D62]">刚采收 2 颗熟果</p>
                          <span className="mt-1 inline-block rounded-full bg-[#E4ECE6] px-2 py-0.5 text-[10px] font-semibold text-[#1E3F32]">
                            库存 6 颗
                          </span>
                        </div>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                        <div className="flex items-center justify-between rounded-lg bg-[#FCF9F2] px-2.5 py-1.5">
                          <span className="text-[#485B51]">草莓</span>
                          <span className="font-tabular font-semibold text-[#1E3F32]">4 颗</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-[#FCF9F2] px-2.5 py-1.5">
                          <span className="text-[#485B51]">小金桔</span>
                          <span className="font-tabular font-semibold text-[#1E3F32]">3 颗</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Active Fruit Orders */}
                    <div className="flex flex-col gap-3 sm:col-span-7">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3F32]">
                          <ReceiptText className="h-3.5 w-3.5 text-[#C66547]" aria-hidden="true" />
                          <span>今日果篮订单</span>
                        </span>
                        <span className="text-[11px] text-[#6C7C73]">2 份进行中</span>
                      </div>

                      {/* Ready-to-Deliver Order */}
                      <div className="rounded-xl border border-[#1E3F32]/20 bg-[#E4ECE6]/55 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-[#1A2B23] sm:text-sm">
                              晨间蓝莓塔订单
                            </p>
                            <p className="font-tabular mt-1 text-[11px] text-[#485B51]">
                              需要：蓝莓 6 / 6 颗（已齐备）
                            </p>
                          </div>
                          <span className="font-tabular shrink-0 rounded-full bg-[#FFF7E2] px-2.5 py-0.5 text-xs font-bold text-[#8E6114]">
                            +180 金币
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3F32]">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>库存充足</span>
                          </span>
                          <span className="rounded-lg bg-[#1E3F32] px-3 py-1 text-[11px] font-semibold text-[#FCF9F2]">
                            交付订单换金币
                          </span>
                        </div>
                      </div>

                      {/* In-Progress Order */}
                      <div className="rounded-xl border border-[#1E3F32]/10 bg-[#F7F3EA]/70 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-[#1A2B23] sm:text-sm">
                              窗台果茶鲜果篮
                            </p>
                            <p className="font-tabular mt-1 text-[11px] text-[#5A6D62]">
                              需要：草莓 4 / 5 · 小金桔 3 / 3
                            </p>
                          </div>
                          <span className="font-tabular shrink-0 rounded-full bg-[#FCF9F2] px-2.5 py-0.5 text-xs font-semibold text-[#8E6114]">
                            +220 金币
                          </span>
                        </div>
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E3DDD0]">
                          <div className="h-full w-4/5 rounded-full bg-[#C66547]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Story 03: 记下亲手养大的那一株 */}
          <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Visual: Compendium + 1200 x 900 PNG Commemorative Card */}
            <div className="lg:col-span-7">
              <div className="relative rounded-[24px] border border-[#1E3F32]/12 bg-[#EFE8DA]/80 p-4 shadow-[0_18px_42px_-26px_rgba(26,43,35,0.22)] sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                  {/* Compendium & Titles Panel */}
                  <div className="rounded-2xl border border-[#1E3F32]/12 bg-[#FCF9F2] p-4 shadow-xs sm:col-span-5">
                    <div className="flex items-center justify-between border-b border-[#1E3F32]/10 pb-2.5">
                      <span className="text-xs font-bold text-[#1E3F32]">植物图鉴</span>
                      <span className="font-tabular text-xs font-semibold text-[#C66547]">
                        18 / 84
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {[
                        { name: '玉树', unlocked: true },
                        { name: '蓝莓', unlocked: true },
                        { name: '龟背竹', unlocked: true },
                        { name: '迷迭香', unlocked: true },
                        { name: '草莓', unlocked: true },
                        { name: '待发现', unlocked: false },
                      ].map((entry) => (
                        <div
                          key={entry.name}
                          className={`rounded-lg px-1.5 py-2 text-center text-[10px] font-semibold ${
                            entry.unlocked
                              ? 'border border-[#1E3F32]/12 bg-[#E4ECE6]/75 text-[#1E3F32]'
                              : 'border border-dashed border-[#1E3F32]/20 bg-[#F7F3EA] text-[#8B9890]'
                          }`}
                        >
                          {entry.name}
                        </div>
                      ))}
                    </div>

                    {/* Unlocked Gardener Titles */}
                    <div className="mt-4 border-t border-[#1E3F32]/10 pt-3">
                      <p className="text-[11px] font-semibold text-[#5A6D62]">已领取园丁称号</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1E3F32] px-2.5 py-1 text-[10px] font-medium text-[#FCF9F2]">
                          <Award className="h-3 w-3 text-[#E5B85B]" aria-hidden="true" />
                          <span>窗台守望者</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F6E5DD] px-2.5 py-1 text-[10px] font-semibold text-[#9F492E]">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>初夏小果农</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Exportable 1200 x 900 PNG Commemorative Specimen Card */}
                  <div className="sm:col-span-7">
                    <div className="relative overflow-hidden rounded-2xl border-2 border-[#1E3F32] bg-[#FCF9F2] p-4 shadow-[0_16px_32px_-16px_rgba(30,63,50,0.35)]">
                      {/* Export Dimension Badge */}
                      <div className="flex items-center justify-between gap-2 border-b border-[#1E3F32]/12 pb-2.5">
                        <span className="text-[10px] font-semibold tracking-wider text-[#C66547] uppercase">
                          DESKPLANT 育成纪念卡
                        </span>
                        <span className="font-tabular inline-flex items-center gap-1 rounded-md bg-[#1E3F32] px-2 py-0.5 text-[10px] font-semibold text-[#FCF9F2]">
                          <ImageIcon className="h-3 w-3" aria-hidden="true" />
                          <span>1200 × 900 PNG</span>
                        </span>
                      </div>

                      {/* Specimen Content (4:3 visual proportion) */}
                      <div className="mt-3.5 grid grid-cols-12 items-center gap-3">
                        <div className="col-span-5 flex items-center justify-center rounded-xl bg-[#F7F3EA] p-2.5">
                          <img
                            src={spriteJade}
                            alt="玉树育成纪念卡植物标本图"
                            className="h-28 w-auto object-contain sm:h-32"
                          />
                        </div>

                        <div className="col-span-7">
                          <p className="font-tabular text-[10px] font-semibold text-[#6C7C73]">
                            No.014 · Crassula ovata
                          </p>
                          <h4 className="font-editorial mt-0.5 text-lg font-bold text-[#1E3F32]">
                            玉树 · 成熟育成
                          </h4>
                          <div className="mt-2.5 space-y-1 text-[11px] text-[#485B51]">
                            <p className="font-tabular">育成日期：2025.04.12</p>
                            <p className="font-tabular">累计浇水：28 次 · 陪伴 14 天</p>
                          </div>

                          {/* Terracotta Seal */}
                          <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#C66547]/40 bg-[#F6E5DD]/80 px-2.5 py-1 text-[10px] font-semibold text-[#9F492E]">
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>称号印章 · 窗台守望者</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-[#1E3F32]/10 pt-2.5 text-[11px] text-[#5A6D62]">
                        <span>本地一键导出高清纪念图</span>
                        <span className="font-semibold text-[#1E3F32]">无水印保存</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Copy */}
            <div className="lg:col-span-5">
              <span className="font-tabular inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C66547]">
                03 · 图鉴与纪念卡
              </span>
              <h3 className="font-editorial mt-2 text-2xl font-bold text-[#1A2B23] sm:text-[1.75rem]">
                记下亲手养大的那一株
              </h3>
              <p className="mt-3.5 text-sm leading-[1.85] text-[#485B51] sm:text-[15px]">
                每一株从嫩叶养到成熟的植物，都会点亮专属图鉴档案并记下陪伴天数。达成收集或收获里程碑后可领取园丁称号，也能一键导出 <strong className="font-tabular font-semibold text-[#1E3F32]">1200 × 900 PNG</strong> 纪念卡留作收藏。
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#364A3F]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66547]" aria-hidden="true" />
                  <span>点亮 84 种植物图鉴，记录每一盆的育成日期与浇水历程</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66547]" aria-hidden="true" />
                  <span>领取专属园丁称号，直接导出 1200 × 900 PNG 高清纪念卡</span>
                </li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
