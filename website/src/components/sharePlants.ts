import catalog from '../config/plants.json'

type Species = (typeof catalog)[number]
const speciesById = new Map(catalog.map(plant => [plant.id, plant]))

export type CardPlant = {
  key: string
  species: Species
  nickname: string
  note: string
  matured: string
}

export const examples: CardPlant[] = [
  { key: 'example-jade', species: speciesById.get('jade')!, nickname: '窗边的小树',
    note: '搬到窗边以后，每天开电脑，第一眼都想看看它。', matured: '' },
  { key: 'example-blueberry', species: speciesById.get('blueberry')!, nickname: '第一篮蓝莓',
    note: '从第一朵小白花，到枝头这一抹蓝，等它成熟的日子也很甜。', matured: '' },
]

function formatMaturity(ticks: string) {
  if (!/^\d{1,19}$/.test(ticks) || ticks === '0') return ''
  const count = BigInt(ticks)
  if (count > 3155378975999999999n) return ''
  const local = new Date(Number(count / 10000n) - 62135596800000)
  return [local.getFullYear(), local.getMonth() + 1, local.getDate()]
    .map(part => String(part).padStart(2, '0')).join('.')
}

// Mirrors the desktop album, including mature journal entries from older saves.
export function readAlbum(text: string): CardPlant[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  if (!/^[1-6]$/.test(lines[0]) || !lines[1]?.trim() ||
      !Number.isFinite(Number(lines[1])) || !/^\d{1,19}$/.test(lines[2] ?? '')) {
    throw new Error('请选择 DeskPlant 的 state.txt 存档。')
  }
  const plants = new Map<string, CardPlant>()
  const recorded = new Set<string>()
  const mature = new Set<Species>()
  for (const line of lines.slice(8)) {
    const boundary = line.indexOf('=')
    if (boundary < 0) continue
    const field = line.slice(0, boundary)
    const value = line.slice(boundary + 1)
    if (field === 'album') {
      const parts = value.split(',')
      const [id, speciesId, , ticks, encoded] = parts
      const species = speciesById.get(speciesId)
      if (!species || parts.length !== 5 || plants.has(id) ||
          (!/^[a-f0-9]{32}$/i.test(id) && id !== 'legacy-' + speciesId)) continue
      let nickname = ''
      try {
        nickname = new TextDecoder().decode(Uint8Array.from(atob(encoded), c => c.charCodeAt(0)))
      } catch { continue }
      plants.set(id, { key: id, species, nickname: Array.from(nickname.trim() || species.name).slice(0, 24).join(''),
        matured: formatMaturity(ticks), note: '' })
      recorded.add(speciesId)
      continue
    }
    const isJournal = field.startsWith('journal.')
    const id = field === 'plot' ? value.split(',')[0] : field.replace(/^(journal|fruit)\./, '')
    const species = speciesById.get(id)
    if (!species) continue
    if ((field === 'plot' && species.crop) || (/^\d+$/.test(value) &&
        (isJournal ? Number(value) >= species.stage : Number(value) > 0))) mature.add(species)
  }
  for (const species of mature) {
    if (!recorded.has(species.id)) {
      const key = 'legacy-' + species.id
      plants.set(key, { key, species, nickname: species.name, note: '', matured: '' })
    }
  }
  return [...plants.values()].sort((a, b) => b.matured.localeCompare(a.matured))
}
