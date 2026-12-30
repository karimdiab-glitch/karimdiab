import { useRoom, type ObjectId } from '@/store/useRoom'
import { HASH } from './hashNames'

export { HASH }

const FROM_HASH = Object.fromEntries(Object.entries(HASH).map(([k, v]) => [v, k as ObjectId]))

export function parseHash(hash: string): { id: ObjectId | null; post: string | null } {
  const [name, ...rest] = decodeURIComponent(hash.replace(/^#\/?/, '')).split('/')
  const id = FROM_HASH[name] ?? null
  return { id, post: id === 'diary' && rest.length ? rest.join('/') : null }
}

export function toHash(focus: ObjectId | null, post: string | null) {
  if (!focus || focus === 'lamp') return ''
  return '#' + HASH[focus] + (focus === 'diary' && post ? '/' + encodeURIComponent(post) : '')
}

/** Two-way sync between the URL hash and the room state. Browser back closes panels. */
export function initHashRoute() {
  let applying = false
  const apply = () => {
    const { id, post } = parseHash(location.hash)
    const s = useRoom.getState()
    applying = true
    if (!id) {
      if (s.focus) s.back()
    } else {
      if (id === 'diary') s.setPost(post)
      s.open(id)
    }
    applying = false
  }

  apply()
  window.addEventListener('popstate', apply)

  useRoom.subscribe((s, prev) => {
    if (applying || (s.focus === prev.focus && s.post === prev.post)) return
    const want = toHash(s.focus, s.post)
    if (want === location.hash) return
    const url = location.pathname + location.search + want
    if (!want) {
      // we pushed this entry ourselves: step back so "back" doesn't reopen the panel
      if ((history.state as { room?: boolean } | null)?.room) history.back()
      else history.replaceState(null, '', url)
    } else if (!location.hash) {
      history.pushState({ room: true }, '', url)
    } else {
      history.replaceState({ room: true }, '', url)
    }
  })
}
