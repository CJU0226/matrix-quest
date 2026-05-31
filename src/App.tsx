import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore, getReputationRank } from './store/gameStore'
import { multiply2x2, buildCharacterMatrix } from './utils/matrixMath'
import Farm from './components/Farm'
import Forge from './components/Forge'
import MatrixDisplay from './components/MatrixDisplay'
import Quest from './components/Quest'
import Tutorial from './components/Tutorial'

const RANK_BAR: Record<string, string> = {
  농부: 'bg-lime-500',
  상인: 'bg-yellow-500',
  기사: 'bg-sky-500',
  귀족: 'bg-violet-500',
  영웅: 'bg-red-500',
}

export default function App() {
  const { day, gold, reputation, resources, weaponMatrix, resetGame, currentQuest } = useGameStore()
  const [showTutorial, setShowTutorial] = useState(false)

  const rank = getReputationRank(reputation)
  const rankBarColor = RANK_BAR[rank] ?? 'bg-gray-500'

  // Build matrices — cap each stat at 20 before constructing C
  const cap = (v: number) => Math.min(v, 20)
  const C = useMemo(
    () => buildCharacterMatrix(cap(resources.str), cap(resources.int), cap(resources.vit), cap(resources.men)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resources]
  )
  const R = useMemo(() => multiply2x2(C, weaponMatrix), [C, weaponMatrix])

  // Quest condition highlight for result matrix
  const questHighlight = useMemo<boolean[][]>(() => {
    const h: boolean[][] = [[false, false], [false, false]]
    currentQuest?.conditions.forEach((cond) => {
      h[cond.row][cond.col] = true
    })
    return h
  }, [currentQuest])

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Tutorial forceShow={showTutorial} onClose={() => setShowTutorial(false)} />
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-950 border-b border-gray-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-black tracking-tight">
              <span className="text-amber-400">MATRIX QUEST</span>
              <span className="text-gray-400 text-sm font-normal ml-2">대장간과 정령의 농장</span>
            </h1>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-6 flex-wrap">
            {/* Day */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-gray-500 uppercase">Day</span>
              <span className="text-2xl font-bold text-white">{day}</span>
            </div>
            {/* Gold */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-gray-500 uppercase">Gold</span>
              <motion.span
                key={gold}
                initial={{ scale: 1.3, color: '#fbbf24' }}
                animate={{ scale: 1, color: '#fbbf24' }}
                className="text-2xl font-bold text-amber-400"
              >
                {gold}G
              </motion.span>
            </div>
            {/* Reputation */}
            <div className="flex flex-col items-center min-w-[80px]">
              <span className="text-[10px] text-gray-500 uppercase">명성</span>
              <span className="text-sm font-bold text-white">{rank} ({reputation})</span>
              <div className="w-20 h-1.5 bg-gray-800 rounded-full mt-1 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${rankBarColor}`}
                  animate={{ width: `${Math.min(100, (reputation % 5) * 20)}%` }}
                  transition={{ type: 'spring', stiffness: 200 }}
                />
              </div>
            </div>
            {/* Tutorial button */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => setShowTutorial(true)}
              className="btn-secondary text-xs px-3 py-1.5"
            >
              📖 튜토리얼
            </motion.button>
            {/* Reset */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                if (confirm('정말 초기화할까요? 모든 진행상황이 사라집니다.')) resetGame()
              }}
              className="btn-danger text-xs px-3 py-1.5"
            >
              🔄 초기화
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main layout */}
      <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Farm */}
        <section className="lg:col-span-1 flex flex-col gap-6">
          <Farm />
          {/* Resource summary */}
          <div className="panel">
            <h3 className="text-sm font-bold text-gray-400 mb-3">현재 자원 (C 행렬 입력)</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { key: 'str', label: '⚔️ STR', color: 'text-red-400' },
                { key: 'int', label: '✨ INT', color: 'text-blue-400' },
                { key: 'vit', label: '🛡️ VIT', color: 'text-green-400' },
                { key: 'men', label: '🔮 MEN', color: 'text-purple-400' },
              ].map(({ key, label, color }) => (
                <div key={key} className="flex justify-between items-center bg-gray-800 rounded-lg px-3 py-2">
                  <span className={`font-semibold ${color}`}>{label}</span>
                  <span className="text-white font-bold">{resources[key as keyof typeof resources]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Middle column: Forge + MatrixDisplay */}
        <section className="lg:col-span-1 flex flex-col gap-6">
          <Forge />
          <MatrixDisplay C={C} W={weaponMatrix} R={R} questHighlight={questHighlight} />
        </section>

        {/* Right column: Quest */}
        <section className="lg:col-span-1 flex flex-col gap-6">
          <Quest resultMatrix={R} />

          {/* How to play */}
          <div className="panel text-xs text-gray-500 leading-relaxed">
            <div className="font-bold text-gray-400 mb-2">📖 플레이 방법</div>
            <ol className="list-decimal list-inside space-y-1">
              <li>농장에서 자원을 수확하고 밭을 업그레이드합니다.</li>
              <li>대장간에서 W 행렬 슬라이더로 무기 계수를 설정합니다.</li>
              <li>행렬 시각화에서 결과 R = C × W를 확인합니다.</li>
              <li>NPC 의뢰 조건을 R 행렬로 맞추고 납품합니다.</li>
              <li>성공 시 골드·명성 상승, 실패 시 차감됩니다.</li>
            </ol>
          </div>
        </section>
      </main>
    </div>
  )
}
