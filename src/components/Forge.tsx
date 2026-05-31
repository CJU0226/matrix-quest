import { motion, AnimatePresence } from 'framer-motion'
import type { Matrix2x2 } from '../store/gameStore'
import { useGameStore } from '../store/gameStore'
import { matrixSum } from '../utils/matrixMath'

const W_LABELS: [[string, string], [string, string]] = [
  ['P_atk (물리계수)', 'P_weight (무게)'],
  ['M_atk (마법계수)', 'M_cost (마나소모)'],
]

const W_COLORS: [[string, string], [string, string]] = [
  ['text-orange-300', 'text-sky-300'],
  ['text-violet-300', 'text-teal-300'],
]

interface SliderProps {
  label: string
  color: string
  value: number
  max: number
  onChange: (v: number) => void
}

function StatSlider({ label, color, value, onChange }: SliderProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs">
        <span className={`font-semibold ${color}`}>{label}</span>
        <span className="text-white font-bold">{value}</span>
      </div>
      <input
        type="range"
        min={0}
        max={9}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-400 cursor-pointer"
      />
      <div className="flex justify-between text-[10px] text-gray-600">
        <span>0</span>
        <span>9</span>
      </div>
    </div>
  )
}

export default function Forge() {
  const { budget, maxBudget, weaponMatrix, setWeaponMatrix } = useGameStore()

  const wSum = matrixSum(weaponMatrix)
  const isOver = wSum > budget
  const budgetPct = Math.min(100, (wSum / budget) * 100)

  function handleChange(ri: 0 | 1, ci: 0 | 1, val: number) {
    const next: Matrix2x2 = [
      [weaponMatrix[0][0], weaponMatrix[0][1]],
      [weaponMatrix[1][0], weaponMatrix[1][1]],
    ]
    next[ri][ci] = val
    setWeaponMatrix(next)
  }

  return (
    <div className="panel flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-orange-400">⚒️ 대장간</h2>
        <div className="text-xs text-gray-400">W 행렬 슬라이더로 조정</div>
      </div>

      {/* Budget bar */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">예산 사용량</span>
          <span className={isOver ? 'text-red-400 font-bold animate-pulse' : 'text-amber-400 font-bold'}>
            {wSum} / {budget}
          </span>
        </div>
        <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full transition-colors duration-300 ${isOver ? 'bg-red-500' : 'bg-amber-500'}`}
            animate={{ width: `${budgetPct}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          />
        </div>
        <div className="text-[10px] text-gray-500">
          maxBudget: {maxBudget} &nbsp;(비료로 증가 가능)
        </div>
      </div>

      <AnimatePresence>
        {isOver && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-center text-red-400 text-sm font-bold bg-red-950 border border-red-700 rounded-lg py-2 px-3"
          >
            ⚠️ 예산 초과! W 합계가 예산({budget})을 넘을 수 없습니다.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sliders grid 2x2 */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
        {([0, 1] as const).map((ri) =>
          ([0, 1] as const).map((ci) => (
            <StatSlider
              key={`${ri}-${ci}`}
              label={W_LABELS[ri][ci]}
              color={W_COLORS[ri][ci]}
              value={weaponMatrix[ri][ci]}
              max={9}
              onChange={(v) => handleChange(ri, ci, v)}
            />
          ))
        )}
      </div>

      {/* W matrix preview */}
      <div className="bg-gray-800 rounded-xl p-3">
        <div className="text-xs text-gray-400 mb-2 text-center">W 행렬 미리보기</div>
        <div className="grid grid-cols-2 gap-1 max-w-[120px] mx-auto">
          {([0, 1] as const).map((ri) =>
            ([0, 1] as const).map((ci) => (
              <div
                key={`${ri}-${ci}`}
                className={`h-12 flex items-center justify-center rounded border ${
                  isOver ? 'border-red-700 bg-red-950 text-red-300' : 'border-purple-700 bg-purple-950 text-purple-200'
                } text-xl font-bold`}
              >
                {weaponMatrix[ri][ci]}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
