import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore, getReputationRank, type Matrix2x2 } from '../store/gameStore'
import { matrixSum } from '../utils/matrixMath'

const RANK_COLORS: Record<string, string> = {
  농부: 'text-lime-400 border-lime-700 bg-lime-950',
  상인: 'text-yellow-400 border-yellow-700 bg-yellow-950',
  기사: 'text-sky-400 border-sky-700 bg-sky-950',
  귀족: 'text-violet-400 border-violet-700 bg-violet-950',
  영웅: 'text-red-400 border-red-700 bg-red-950',
}

const RESULT_COLORS = {
  success: 'border-green-500 bg-green-950 text-green-300',
  failure: 'border-red-500 bg-red-950 text-red-300',
}

interface QuestProps {
  resultMatrix: Matrix2x2
}

export default function Quest({ resultMatrix }: QuestProps) {
  const {
    currentQuest,
    reputation,
    budget,
    weaponMatrix,
    lastResult,
    lastGoldDelta,
    submitWeapon,
    generateNewQuest,
  } = useGameStore()

  if (!currentQuest) return null

  const rank = getReputationRank(reputation)
  const rankStyle = RANK_COLORS[rank] ?? 'text-gray-400 border-gray-700 bg-gray-900'

  const wSum = matrixSum(weaponMatrix)
  const isOver = wSum > budget

  const conditionResults = currentQuest.conditions.map((cond) => {
    const val = resultMatrix[cond.row][cond.col]
    const met = cond.operator === '>=' ? val >= cond.value : val <= cond.value
    return { ...cond, currentVal: Math.round(val), met }
  })

  const allMet = conditionResults.every((c) => c.met)

  return (
    <div className="panel flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-bold text-cyan-400">📜 NPC 의뢰</h2>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${rankStyle}`}>
          명성 {rank} (Lv.{reputation})
        </span>
      </div>

      {/* Last result banner */}
      <AnimatePresence>
        {lastResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`rounded-xl border px-4 py-2 text-center font-bold ${RESULT_COLORS[lastResult]}`}
          >
            {lastResult === 'success' ? '✅ 납품 성공!' : '❌ 납품 실패!'}&nbsp;&nbsp;
            {lastGoldDelta >= 0 ? `+${lastGoldDelta}G` : `${lastGoldDelta}G`}
          </motion.div>
        )}
      </AnimatePresence>

      {/* NPC Card */}
      <div className="rounded-xl border border-cyan-800 bg-cyan-950 p-4 flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-800 flex items-center justify-center text-xl">
            {rank === '농부' ? '👨‍🌾' : rank === '상인' ? '🧙' : rank === '기사' ? '⚔️' : rank === '귀족' ? '👑' : '🔥'}
          </div>
          <div>
            <div className="font-bold text-cyan-200">{currentQuest.npcName}</div>
            <div className="text-xs text-cyan-500">{currentQuest.npcTitle}</div>
          </div>
        </div>
        <p className="text-sm text-gray-300 italic">&ldquo;{currentQuest.description}&rdquo;</p>
      </div>

      {/* Conditions */}
      <div className="flex flex-col gap-2">
        <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">납품 조건</div>
        {conditionResults.map((cond, i) => (
          <motion.div
            key={i}
            animate={{ backgroundColor: cond.met ? '#052e16' : '#2d0d0d' }}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
              cond.met ? 'border-green-700' : 'border-red-800'
            }`}
          >
            <div className="text-sm text-gray-300">
              <span className="font-mono text-xs text-gray-500">{cond.label}</span>
              <span className="ml-2 font-bold text-white">
                {cond.operator} {cond.value}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-bold ${cond.met ? 'text-green-400' : 'text-red-400'}`}>
                {cond.currentVal}
              </span>
              <span className="text-lg">{cond.met ? '✅' : '❌'}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Reward info */}
      <div className="flex justify-between text-sm bg-gray-800 rounded-xl px-4 py-2">
        <span className="text-gray-400">보상</span>
        <span className="text-amber-400 font-bold">+{currentQuest.goldReward}G</span>
        <span className="text-gray-400">실패 패널티</span>
        <span className="text-red-400 font-bold">-{currentQuest.goldPenalty}G</span>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => submitWeapon(resultMatrix)}
          disabled={isOver}
          className={`flex-1 py-3 rounded-xl font-bold text-base transition-all ${
            isOver
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : allMet
              ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900'
              : 'bg-amber-600 hover:bg-amber-500 text-white'
          }`}
        >
          {isOver ? '⚠️ 예산 초과' : allMet ? '✅ 납품하기 (성공 예상)' : '📦 납품하기'}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={generateNewQuest}
          className="btn-secondary px-3 py-2 text-sm"
          title="다른 의뢰 받기 (1일 경과 없음)"
        >
          🔄 재뽑기
        </motion.button>
      </div>
    </div>
  )
}
