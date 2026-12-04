import type { GameState } from '../game/useRoombaWars'

interface ArenaCardProps {
  state: GameState
  className?: string
  onRequestClose?: (() => void) | undefined
}

interface JoinCardProps {
  state: GameState
  onJoin: (name: string) => Promise<void>
  onLeave: () => void
}

interface LegendBubbleProps {
  isOpen: boolean
  onToggle: () => void
}

export function ArenaCard({ state, className = '', onRequestClose }: ArenaCardProps) {
  const activeCount = state.leaderboard.filter((entry) => entry.active).length

  return (
    <section className={['hud-card', 'arena-card', className].filter(Boolean).join(' ')}>
      <div className="arena-card-header">
        <div className="arena-card-copy">
          <span className="label">Arena status</span>
          <h2 className="arena-card-title">Live standings</h2>
        </div>
        <div className="arena-card-actions">
          <span className={`status-pill status-${state.status}`}>{state.statusLabel}</span>
          {onRequestClose ? (
            <button className="mobile-hud-close" type="button" onClick={onRequestClose} aria-label="Close standings">
              Close
            </button>
          ) : null}
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="label">Score</span>
          <strong>{state.self?.score ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span className="label">Health</span>
          <strong>{state.self ? `${state.self.health}/3` : '3/3'}</strong>
        </div>
        <div className="stat-card">
          <span className="label">Position</span>
          <strong className="stat-value-position">{state.self ? `${state.self.x}, ${state.self.z}` : 'origin'}</strong>
        </div>
      </div>
      {state.combatNotice ? <p className="combat-notice">{state.combatNotice}</p> : null}

      <div className="arena-divider" />

      <div className="arena-board-header">
        <div className="arena-board-copy">
          <span className="label">Standings</span>
          <p className="arena-board-note">Best single-session scores persist across restarts.</p>
        </div>
        <span className="active-chip">
          <span className="active-chip-dot" />
          {activeCount} active
        </span>
      </div>
      <ol className="leaderboard">
        {state.leaderboard.map((entry, index) => (
          <li
            key={entry.sessionId}
            className={[
              entry.sessionId === state.self?.sessionId ? 'is-self' : '',
              entry.active ? '' : 'is-inactive',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className="leader-rank">{index + 1}</span>
            <span className="leader-identity">
              <span className="leader-color" style={{ backgroundColor: entry.color }} />
              <span className="leader-name">{entry.name}</span>
            </span>
            <strong className="leader-score">{entry.score}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}

interface MobileHudToggleProps {
  state: GameState
  onToggle: () => void
}

export function MobileHudToggle({ state, onToggle }: MobileHudToggleProps) {
  const activeCount = state.leaderboard.filter((entry) => entry.active).length

  return (
    <button className="mobile-hud-toggle hud-card" type="button" onClick={onToggle} aria-expanded={false}>
      <span className="mobile-hud-toggle-copy">
        <span className="label">Arena</span>
        <strong>{state.statusLabel}</strong>
      </span>
      <span className="mobile-hud-toggle-stats">
        <span>{state.self?.score ?? 0} pts</span>
        <span>{activeCount} active</span>
      </span>
    </button>
  )
}

export function JoinCard({ state, onJoin, onLeave }: JoinCardProps) {
  const isBusy = state.status === 'joining' || state.status === 'connecting' || state.status === 'connected'

  return (
    <section className="hud-card join-card join-card-centered">
      <div className="card-row">
        <h2>Join Match</h2>
        <span>{state.name.length}/20</span>
      </div>
      <p className="join-copy">Join with a unique roomba name to spawn into the live world. Use `WASD` or arrow keys once connected.</p>
      <form
        className="join-form"
        onSubmit={(event) => {
          event.preventDefault()
          void onJoin(state.name)
        }}
      >
        <label className="label" htmlFor="name">
          Active roomba name
        </label>
        <input
          id="name"
          className="input"
          value={state.name}
          onChange={(event) => state.setName(event.target.value)}
          placeholder="DustBandit"
          maxLength={20}
          disabled={isBusy}
        />
        <div className="color-field">
          <div className="color-copy">
            <span className="label">Roomba color</span>
            <strong>{state.color.toUpperCase()}</strong>
          </div>
          <label className="color-picker" htmlFor="roomba-color">
            <span className="color-swatch" style={{ backgroundColor: state.color }} />
            <input
              id="roomba-color"
              className="color-input"
              type="color"
              value={state.color}
              onChange={(event) => state.setColor(event.target.value)}
              disabled={isBusy}
              aria-label="Choose roomba color"
            />
          </label>
        </div>
        <button className="primary-button" type="submit" disabled={!state.name.trim() || isBusy}>
          {state.status === 'joining' || state.status === 'connecting' ? 'Joining…' : 'Enter arena'}
        </button>
      </form>
      <a
        href="https://buymeacoffee.com/nearbycoder"
        target="_blank"
        rel="noreferrer"
        style={{ justifySelf: 'center', color: 'inherit', fontSize: '0.8rem', opacity: 0.7 }}
      >
        <svg
          viewBox="0 0 24 24"
          width="1em"
          height="1em"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ verticalAlign: '-0.125em' }}
        >
          <path d="M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 10h1a3 3 0 0 1 0 6h-1M8 3v2M13 3v2" />
        </svg>{' '}
        Buy me a coffee
      </a>
      {state.self ? (
        <button className="secondary-button" type="button" onClick={onLeave} disabled={state.status !== 'connected'}>
          Disconnect
        </button>
      ) : null}
      {state.error ? <p className="message error">{state.error}</p> : null}
      {state.moveError ? <p className="message warning">{state.moveError}</p> : null}
    </section>
  )
}

export function LegendBubble({ isOpen, onToggle }: LegendBubbleProps) {
  return (
    <section className={`hud-card info-bubble ${isOpen ? 'is-open' : ''}`}>
      <button className="info-bubble-toggle" type="button" onClick={onToggle} aria-expanded={isOpen}>
        <span className="info-badge">i</span>
        <span className="info-bubble-copy">
          <strong>Info</strong>
          <small>{isOpen ? 'Hide controls' : 'Show controls'}</small>
        </span>
      </button>
      {isOpen ? (
        <div className="info-panel">
          <div className="card-row">
            <h2>Controls</h2>
            <span className="card-meta">Tap bubble</span>
          </div>
          <ul className="legend-list">
            <li>
              <span className="swatch dirt" />
              Dirt tiles are the only legal moves and score when you leave them.
            </li>
            <li>
              <span className="swatch regrowing" />
              Pale markers mean the tile is regrowing and blocked.
            </li>
            <li>
              <span className="swatch void" />
              Dark voids are permanent gaps in the field.
            </li>
            <li>
              <span className="swatch bunny" />
              Evil dust bunnies stalk dirty lanes, bite from adjacent tiles, and trigger auto-counter bumps.
            </li>
          </ul>
        </div>
      ) : null}
    </section>
  )
}
