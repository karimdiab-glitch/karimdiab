import { Component, type ReactNode } from 'react'
import ui from '@content/ui.json'

/** If a panel chunk fails to load (flaky network, stale deploy), offer a retry instead of a blank panel. */
export class PanelBoundary extends Component<{ children: ReactNode; dark?: boolean }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className={`m-8 rounded-lg border border-dashed p-4 text-sm ${this.props.dark ? 'border-parchment/30 text-parchment/80' : 'border-ink/20 text-ink/70'}`}>
        {ui.stuck}{' '}
        <button className="underline underline-offset-4" onClick={() => location.reload()}>
          {ui.reload}
        </button>{' '}
        {ui.orTry}{' '}
        <a className="underline underline-offset-4" href="/plain">
          {ui.thePlainVersion}
        </a>
        .
      </div>
    )
  }
}
