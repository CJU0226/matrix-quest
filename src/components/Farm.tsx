import { motion } from 'framer-motion'
import { useGameStore, FIELD_UPGRADE_COST, FERTILIZER_COST } from '../store/gameStore'

const STAT_META = {
  str: { label: '철광석', emoji: '⚔️', desc: 'STR (물리)', color: 'text-red-400', border: 'border-red-700', bg: 'bg-red-950' },
  int: { label: '마나허브', emoji: '✨', desc: 'INT (마법)', color: 'text-blue-400', border: 'border-blue-700', bg: 'bg-blue-950' },
  vit: { label: '가죽', emoji: '🛡️', desc: 'VIT (체력)', color: 'text-green-400', border: 'border-green-700', bg: 'bg-green-950' },
  men: { label: '정령석', emoji: '🔮', desc: 'MEN (정신)', color: 'text-purple-400', border: 'border-purple-700', bg: 'bg-purple-950' },
} as const

type StatKey = keyof typeof STAT_META

export default function Farm() {
  const { gold, resources, fieldLevels, maxBudget, fertilizerLevel, upgradeField, buyFertilizer } = useGameStore()

  return (
    <div className="panel flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-green-400">🌾 정령의 농장</h2>
        <span className="text-xs text-gray-500">자원은 납품 시 자동 수확됩니다</span>
      </div>

      {/* Resource fields */}
      <div className="grid grid-cols-2 gap-3">
        {(Object.keys(STAT_META) as StatKey[]).map((key) => {
          const meta = STAT_META[key]
          const level = fieldLevels[key]
          const amount = resources[key]
          const cost = FIELD_UPGRADE_COST(level)
          const canAfford = gold >= cost

          return (
            <motion.div
              key={key}
              whileHover={{ scale: 1.02 }}
              className={`rounded-xl border ${meta.border} ${meta.bg} p-3 flex flex-col gap-2`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-bold text-sm ${meta.color}`}>
                  {meta.emoji} {meta.label}
                </span>
                <span className="text-xs text-gray-400">Lv.{level}</span>
              </div>
              <div className="text-xs text-gray-400">{meta.desc}</div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">{amount}</span>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => upgradeField(key)}
                  disabled={!canAfford}
                  className="btn-secondary text-xs px-2 py-1"
                  title={`밭 확장 (수확량 +4/턴)`}
                >
                  밭 확장<br />
                  <span className={canAfford ? 'text-amber-400' : 'text-gray-500'}>
                    {cost}G
                  </span>
                </motion.button>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${meta.color.replace('text-', 'bg-')}`}
                  style={{ width: `${Math.min(100, (level / 5) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-gray-500">수확량: +{level}/턴 (최대 20)</div>
            </motion.div>
          )
        })}
      </div>

      {/* Fertilizer upgrade */}
      <div className="rounded-xl border border-amber-700 bg-amber-950 p-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-amber-400 font-bold text-sm">🌟 정령 비료</div>
          <div className="text-xs text-gray-400 mt-0.5">
            maxBudget +3 &nbsp;|&nbsp; 현재: <span className="text-amber-300">{maxBudget}</span>
            &nbsp;(강화 {fertilizerLevel}회)
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={buyFertilizer}
          disabled={gold < FERTILIZER_COST}
          className="btn-primary text-sm whitespace-nowrap"
        >
          구매<br />
          <span className="text-xs">{FERTILIZER_COST}G</span>
        </motion.button>
      </div>
    </div>
  )
}
