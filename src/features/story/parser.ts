import type { KsCommand, SpritePosition, TransitionType } from './types'

/**
 * Parse a TyranoScript-like .ks file into an array of commands.
 *
 * Supported syntax:
 *   ; comment
 *   # speaker name     → set speaker (# clears speaker)
 *   *label             → define label
 *   [tag attr="val"]   → tag command
 *   plain text          → text to display
 *
 * Tags are parsed inline — a line can contain text mixed with tags:
 *   こんにちは。[p]
 */
export function parseKs(source: string): KsCommand[] {
  const commands: KsCommand[] = []
  const lines = source.split('\n')

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()

    // Empty line → skip
    if (line.trim() === '') continue

    // Comment
    if (line.trimStart().startsWith(';')) continue

    // Label
    if (line.trimStart().startsWith('*')) {
      commands.push({ type: 'label', name: line.trimStart().slice(1).trim() })
      continue
    }

    // Speaker
    if (line.trimStart().startsWith('#')) {
      const name = line.trimStart().slice(1).trim()
      commands.push({ type: 'speaker', name: name || null })
      continue
    }

    // Parse line content (text + inline tags)
    parseLine(line.trimStart(), commands)
  }

  return commands
}

function parseLine(line: string, commands: KsCommand[]): void {
  let pos = 0
  let textBuf = ''
  let activeRuby: string | null = null

  const flushText = () => {
    if (textBuf) {
      commands.push(
        activeRuby != null
          ? { type: 'text', text: textBuf, ruby: activeRuby }
          : { type: 'text', text: textBuf },
      )
      textBuf = ''
    }
  }

  while (pos < line.length) {
    if (line[pos] === '[') {
      flushText()
      // Find closing bracket
      const end = line.indexOf(']', pos)
      if (end === -1) {
        // No closing bracket — treat rest as text
        textBuf += line.slice(pos)
        pos = line.length
      } else {
        const tagStr = line.slice(pos + 1, end).trim()

        if (tagStr === '/ruby') {
          activeRuby = null
        } else {
          // Extract tag name
          const nameMatch = tagStr.match(/^(\S+)(.*)$/)
          if (nameMatch && nameMatch[1] === 'ruby') {
            const attrs = parseAttrs(nameMatch[2]!.trim())
            activeRuby = attrs.text ?? ''
          } else {
            const cmd = parseTag(tagStr)
            if (cmd) commands.push(cmd)
          }
        }

        pos = end + 1
      }
    } else {
      textBuf += line[pos]
      pos++
    }
  }

  flushText()
}

function parseTag(tagStr: string): KsCommand | null {
  // Split tag name and attributes
  // e.g. "chara_show name="kafka" position="center""
  const match = tagStr.match(/^(\S+)(.*)$/)
  if (!match) return null

  const name = match[1]!
  const attrStr = match[2]!.trim()
  const attrs = parseAttrs(attrStr)

  switch (name) {
    case 'p':
      return { type: 'p' }
    case 'l':
      return { type: 'l' }
    case 'r':
      return { type: 'r' }
    case 's':
      return { type: 's' }
    case 'cm':
      return { type: 'cm' }
    case 'jump':
      return { type: 'jump', target: attrs.target ?? '' }
    case 'wait':
      return { type: 'wait', time: parseInt(attrs.time ?? '1000', 10) }

    case 'bg':
      return {
        type: 'bg',
        storage: attrs.storage ?? '',
        transition: (attrs.transition as 'fade' | 'none') ?? undefined,
        time: attrs.time ? parseInt(attrs.time, 10) : undefined,
      }
    case 'bg_transition':
      return {
        type: 'bg_transition',
        method: (attrs.method as 'fade' | 'none') ?? 'fade',
      }

    case 'chara_new': {
      const faces: Record<string, string> = {}
      if (attrs.faces) {
        for (const pair of attrs.faces.split(',')) {
          const [key, val] = pair.split('=')
          if (key && val) faces[key.trim()] = val.trim()
        }
      }
      return {
        type: 'chara_new',
        name: attrs.name ?? '',
        jname: attrs.jname ?? attrs.name ?? '',
        color: attrs.color ?? '#ffffff',
        storage: attrs.storage ?? '',
        faces: Object.keys(faces).length > 0 ? faces : undefined,
      }
    }
    case 'chara_show':
      return {
        type: 'chara_show',
        name: attrs.name ?? '',
        position: (attrs.position as SpritePosition) ?? undefined,
        transition: (attrs.transition as TransitionType) ?? undefined,
      }
    case 'chara_hide':
      return {
        type: 'chara_hide',
        name: attrs.name ?? '',
        transition: (attrs.transition as TransitionType) ?? undefined,
      }
    case 'chara_mod':
      return {
        type: 'chara_mod',
        name: attrs.name ?? '',
        face: attrs.face ?? 'default',
      }
    case 'chara_move':
      return {
        type: 'chara_move',
        name: attrs.name ?? '',
        position: (attrs.position as SpritePosition) ?? 'center',
      }

    case 'glink':
      return {
        type: 'glink',
        text: attrs.text ?? '',
        target: attrs.target ?? '',
        color: attrs.color ?? undefined,
      }

    case 'bgm':
      return {
        type: 'bgm',
        storage: attrs.storage ?? '',
        loop: attrs.loop !== 'false',
      }
    case 'stopbgm':
      return { type: 'stopbgm' }
    case 'se':
      return { type: 'se', storage: attrs.storage ?? '' }

    default:
      // Unknown tag — ignore
      return null
  }
}

/** Parse attribute string: name="value" name2="value2" */
function parseAttrs(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  // Match key="value" or key=value (no quotes)
  const regex = /(\w+)\s*=\s*"([^"]*)"|(\w+)\s*=\s*(\S+)/g
  let m
  while ((m = regex.exec(attrStr)) !== null) {
    if (m[1] != null) {
      attrs[m[1]] = m[2]!
    } else if (m[3] != null) {
      attrs[m[3]] = m[4]!
    }
  }
  return attrs
}
