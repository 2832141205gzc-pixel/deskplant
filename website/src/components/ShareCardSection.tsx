import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Download, FolderOpen } from 'lucide-react'
import { examples, readAlbum, type CardPlant } from './sharePlants'
import { drawShareCard, themes, type Theme } from './drawShareCard'

const fieldClass = 'mt-2 w-full rounded-xl border border-[#b5b9a9] bg-[#fffcf5] px-3.5 py-2.5 text-base text-[#203e31]'
type Draft = { nickname: string; note: string }

export function ShareCardSection({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const [album, setAlbum] = useState<CardPlant[]>([])
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [theme, setTheme] = useState<Theme>('cream')
  const [picture, setPicture] = useState<{ id: string; image: HTMLImageElement }>()
  const [artError, setArtError] = useState('')
  const [fileMessage, setFileMessage] = useState('')
  const [exportMessage, setExportMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const readNumber = useRef(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const plant = examples.find(p => p.key === selected) ?? album.find(p => p.key === selected) ?? examples[0]
  const draft = drafts[plant.key] ?? plant
  const image = picture?.id === plant.species.id ? picture.image : undefined

  useEffect(() => {
    const id = plant.species.id
    const next = new Image()
    let active = true
    setArtError('')
    next.onload = () => { if (active) setPicture({ id, image: next }) }
    next.onerror = () => { if (active) setArtError('植物图片未能加载，请刷新页面后重试。') }
    next.src = import.meta.env.BASE_URL + 'share-plants/' + id + '.webp'
    return () => { active = false }
  }, [plant.species.id])

  useLayoutEffect(() => {
    setExportMessage('')
    if (!canvas.current || !image) return
    try { drawShareCard(canvas.current, image, plant, draft.nickname, draft.note, theme) }
    catch (error) { setArtError(error instanceof Error ? error.message : '卡片绘制失败，请重试。') }
  }, [image, plant, draft.nickname, draft.note, theme])

  async function importSave(file: File) {
    const number = ++readNumber.current
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('文件太大，请选择 DeskPlant 的 state.txt 存档。')
      const entries = readAlbum(await file.text())
      if (number !== readNumber.current) return
      if (!entries.length) throw new Error('这份存档里还没有成熟植物。养成一盆后再来，也可以先用示例制卡。')
      setAlbum(entries)
      setDrafts(prev => Object.fromEntries(Object.entries(prev).filter(([key]) => key.startsWith('example-'))))
      onSelect(entries[0].key)
      setFileMessage('已读入 ' + entries.length + ' 盆成熟植物，可在列表里切换。')
    } catch (error) {
      if (number === readNumber.current) setFileMessage(error instanceof Error ? error.message : '无法读取存档，请重新选择。')
    }
  }

  async function save() {
    if (!canvas.current || !image || artError || saving) return
    const name = (draft.nickname.trim() || plant.species.name).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    setSaving(true)
    try {
      const surface = canvas.current
      const png = await new Promise<Blob | null>(resolve => surface.toBlob(resolve, 'image/png'))
      if (!png) throw new Error()
      const url = URL.createObjectURL(png)
      const link = document.createElement('a')
      link.href = url
      link.download = 'DeskPlant-' + name + '.png'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
      setExportMessage('分享卡已生成，请在浏览器下载中查看。')
    } catch { setExportMessage('PNG 生成失败，请再试一次。') }
    finally { setSaving(false) }
  }

  function edit(change: Partial<Draft>) {
    setDrafts(prev => ({ ...prev, [plant.key]: { nickname: draft.nickname, note: draft.note, ...change } }))
  }

  return (
    <section id="share-card" aria-labelledby="share-heading" className="scroll-mt-16 border-y border-[#1e3f32]/15 bg-[#eee9dc] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="share-heading" className="font-editorial text-3xl font-bold tracking-tight text-[#1e3f32] sm:text-4xl">盆栽分享卡</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#485b51]">给养大的那一盆起个名字，写下想留住的瞬间。先试试示例，也可以从桌面版存档里选自己的植物。</p>
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10">
          <figure className="min-w-0 lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-sm border border-[#1e3f32]/20 bg-[#fbf4e4] shadow-[0_16px_34px_-18px_rgba(47,46,28,.38)]">
              <canvas ref={canvas} width={1200} height={900} role="img"
                aria-label={[themes[theme].name, plant.species.name, draft.nickname, draft.note].filter(Boolean).join('，')}
                className="block aspect-[4/3] w-full">盆栽分享卡预览</canvas>
              {(!image || artError) && <p role="status" className="absolute inset-0 grid place-items-center bg-[#fbf4e4] px-4 text-center">{artError || '正在绘制植物…'}</p>}
            </div>
            <figcaption className="mt-3 flex justify-between gap-3 text-sm text-[#536254]">
              <span>{plant.key.startsWith('example-') ? '示例卡' : '我的盆栽'} · 实时预览</span><span>1200 × 900 PNG</span>
            </figcaption>
          </figure>
          <div className="min-w-0 space-y-5 rounded-2xl border border-[#1e3f32]/15 bg-[#faf7ef] p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="share-plant" className="font-semibold">选择盆栽</label>
                <button type="button" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#48634e] underline underline-offset-4" onClick={() => fileInput.current?.click()}>
                  <FolderOpen size={17} aria-hidden="true" />导入我的存档
                </button>
              </div>
              <input ref={fileInput} type="file" accept=".txt,text/plain" hidden aria-label="选择 DeskPlant 存档" onChange={e => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void importSave(file)
              }} />
              <select id="share-plant" value={plant.key} onChange={e => onSelect(e.target.value)} className={fieldClass}>
                <optgroup label="示例盆栽">{examples.map(p => <option key={p.key} value={p.key}>{p.species.name} · 示例</option>)}</optgroup>
                {!!album.length && <optgroup label="我的成熟植物">{album.map((p, i) => <option key={p.key} value={p.key}>
                  {i + 1}. {p.nickname}{p.nickname !== p.species.name ? ' · ' + p.species.name : ''}{p.matured ? ' · ' + p.matured : ''}
                </option>)}</optgroup>}
              </select>
              <details className="mt-2 text-sm leading-relaxed text-[#536254]">
                <summary className="cursor-pointer">在哪里找到存档？</summary>
                <p className="mt-1">在 Windows 文件选择框粘贴 <code className="break-all">%LOCALAPPDATA%\DeskPlant\state.txt</code>，再点「打开」。存档只在当前浏览器读取。</p>
              </details>
              <p role="status" className="mt-1 text-sm text-[#6f4a32]">{fileMessage}</p>
            </div>
            <div><label htmlFor="share-name" className="font-semibold">盆栽昵称</label>
              <input id="share-name" maxLength={24} value={draft.nickname} placeholder={plant.species.name} onChange={e => edit({ nickname: e.target.value })} className={fieldClass} />
            </div>
            <div><label htmlFor="share-note" className="font-semibold">一句种植感想</label>
              <textarea id="share-note" rows={2} maxLength={60} value={draft.note} placeholder="今天发现，它又长出了一片新叶。" onChange={e => edit({ note: e.target.value })} className={fieldClass + ' resize-y'} />
            </div>
            <fieldset><legend className="mb-2 font-semibold">卡片样式</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(themes) as Theme[]).map(key => <label key={key} className="cursor-pointer">
                  <input className="peer sr-only" type="radio" name="card-theme" value={key} checked={theme === key} onChange={() => setTheme(key)} />
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#b5b9a9] px-4 py-2 text-sm peer-checked:border-[#254a37] peer-checked:bg-[#e3eadf] peer-checked:font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    <span aria-hidden="true" className="size-4 rounded-full border border-black/25" style={{ backgroundColor: themes[key].paper }} />{themes[key].name}
                  </span>
                </label>)}
              </div>
            </fieldset>
            <button type="button" onClick={save} disabled={!image || !!artError || saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1e3f32] px-5 py-3 font-semibold text-[#fcf9f2] hover:bg-[#295342] disabled:opacity-60">
              <Download size={18} aria-hidden="true" />{saving ? '正在生成…' : '下载分享卡 PNG'}
            </button>
            <p role="status" className="empty:hidden text-sm text-[#48634e]">{exportMessage}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
