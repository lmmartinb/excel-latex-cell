import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '..')
const version = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version as string

describe.each(['manifest.xml', 'manifest.dev.xml'])('%s', file => {
  const manifest = readFileSync(resolve(root, file), 'utf8')

  it('has the package version', () => {
    expect(manifest).toContain(`<Version>${version}.0</Version>`)
  })

  it('loads the task pane with the package version to bypass cached pages', () => {
    const urls = manifest.match(/taskpane\.html[^"]*/g) ?? []
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
      expect(url).toBe(`taskpane.html?v=${version}`)
    }
  })
})
