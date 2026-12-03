/**
 * Host half of @dsh-korean/app-melon.
 *
 * The Melon tools themselves come from the bundled dsh-mcp-client entry in
 * cordis.patch.yml. This part adds what that client cannot: keyword routing in
 * the system prompt and the melon-music skill. Both services are optional, so
 * an older DSH still loads the connection.
 */
import { registerRoutingPrompt } from './lib/routing.js'
import { registerSkill } from './lib/skill.js'

export const name = 'melon'
export const inject = []

export function apply(ctx) {
  registerRoutingPrompt(ctx)
  registerSkill(ctx)
}
