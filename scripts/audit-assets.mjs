import { readdir, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const manifest = {}
for (const folder of ['backgrounds', 'characters', 'icons', 'audio']) {
  const path = resolve('public/assets', folder)
  await mkdir(path, { recursive: true })
  const entries = await readdir(path, { withFileTypes: true })
  manifest[folder] = entries.filter(entry => entry.isFile()).map(entry => `/assets/${folder}/${entry.name}`).sort()
}
await mkdir(resolve('src/data'), { recursive: true })
await writeFile(resolve('src/data/assets.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log(`Asset audit: ${Object.values(manifest).flat().length} files, ${manifest.audio.length} audio files.`)
