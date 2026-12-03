/**
 * Registers the bundled melon-music skill (skills/melon-music/SKILL.md).
 *
 * DSH reads skill folders only from fixed places, so the plugin hands the
 * skill to the registry itself. The skill folder is passed as resourceBase,
 * which DSH shows the model as the base directory for scripts/ and tests/.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SKILL_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'melon-music')

/** Splits `---\nkey: value\n---\nbody` into the two fields DSH needs and the body. */
export function readSkill(dir = SKILL_DIR) {
  const path = join(dir, 'SKILL.md')
  const text = readFileSync(path, 'utf8')
  const match = /^---\n([^]*?)\n---\n+/.exec(text)
  if (match === null) throw new Error(`${path}: front matter is missing`)
  const field = (key) => {
    const line = new RegExp(`^${key}:\\s*(.*)$`, 'm').exec(match[1])?.[1]?.trim() ?? ''
    return line.replace(/^(["'])(.*)\1$/, '$2')
  }
  return { name: field('name'), description: field('description'), content: text.slice(match[0].length), path, dir }
}

export function registerSkill(ctx) {
  if (typeof ctx?.inject !== 'function') return
  ctx.inject(['skills'], (scope) => {
    if (typeof scope.skills?.register !== 'function') return
    let skill
    try {
      skill = readSkill()
    } catch (error) {
      ctx.logger?.warn?.(`melon: could not read the melon-music skill: ${error?.message ?? error}`)
      return
    }
    const dispose = scope.skills.register({
      name: skill.name,
      description: skill.description,
      content: skill.content,
      source: 'runtime',
      path: skill.path,
      resourceBase: { kind: 'directory', path: skill.dir },
      invocation: { modelInvocable: true, userInvocable: false },
    })
    if (typeof scope.effect === 'function' && typeof dispose === 'function') scope.effect(() => dispose, 'melon: melon-music skill')
  })
}
