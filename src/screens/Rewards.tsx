import { Screen, ProductTopBar } from '../components/shell'
import { RewardIcons } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { FEATURED_REWARD, REWARDS } from '../lib/mockData'
import { formatPoints } from '../lib/dates'

export default function Rewards() {
  const { balance, redeem } = useBlumiStore()

  return (
    <Screen id="screen-rewards">
      <ProductTopBar title="Recompensas" back="streak">
        <span className="pts-pill">{formatPoints(balance)} pts</span>
      </ProductTopBar>

      <div className="featured">
        <div className="eyebrow">Destacado</div>
        <h3>{FEATURED_REWARD.name}</h3>
        <p>{FEATURED_REWARD.partner} · {formatPoints(FEATURED_REWARD.cost)} pts</p>
        <button className="btn-warm" onClick={() => redeem(FEATURED_REWARD.name, FEATURED_REWARD.cost)}>Canjear</button>
      </div>

      <div className="reward-grid">
        {REWARDS.map((r) => {
          const Icon = RewardIcons[r.icon]
          return (
            <button className="reward" key={r.name} onClick={() => redeem(r.name, r.cost)}>
              <div className="ic"><Icon /></div>
              <b>{r.name}</b>
              <small>{r.partner}</small>
              <span className="cost">{formatPoints(r.cost)} pts</span>
            </button>
          )
        })}
      </div>
    </Screen>
  )
}
