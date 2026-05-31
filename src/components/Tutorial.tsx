import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

// ── 행렬 시각화 미니 컴포넌트 ──────────────────────────────────────────────────
function MiniMatrix({
  data,
  labels,
  color = 'border-blue-600 bg-blue-950 text-blue-200',
  highlight,
}: {
  data: number[][]
  labels?: string[][]
  color?: string
  highlight?: boolean[][]
}) {
  return (
    <div className="inline-flex items-stretch gap-0.5">
      <div className="w-2 border-l-2 border-t-2 border-b-2 border-gray-500 rounded-l" />
      <div
        className="grid gap-1 py-0.5"
        style={{ gridTemplateColumns: `repeat(${data[0].length}, 1fr)` }}
      >
        {data.map((row, ri) =>
          row.map((val, ci) => {
            const isHl = highlight?.[ri]?.[ci]
            return (
              <div
                key={`${ri}-${ci}`}
                className={`w-14 h-12 flex flex-col items-center justify-center rounded border text-sm font-bold
                  ${isHl ? 'border-yellow-400 bg-yellow-900 text-yellow-200' : color}`}
              >
                {labels && <span className="text-[9px] text-gray-400 leading-none">{labels[ri][ci]}</span>}
                <span>{val}</span>
              </div>
            )
          })
        )}
      </div>
      <div className="w-2 border-r-2 border-t-2 border-b-2 border-gray-500 rounded-r" />
    </div>
  )
}

// ── 페이지 정의 ────────────────────────────────────────────────────────────────
const pages = [
  // ── Page 1: 게임 소개 ───────────────────────────────────────────────────────
  {
    title: '🎮 MATRIX QUEST에 오신 것을 환영합니다!',
    content: (
      <div className="flex flex-col gap-5 text-gray-300">
        <p className="text-base leading-relaxed">
          이 게임은 <span className="text-amber-400 font-bold">행렬 곱셈</span>을 이용해
          무기를 제작하고 NPC 의뢰를 달성하는{' '}
          <span className="text-cyan-400 font-bold">턴제 경영 퍼즐</span>입니다.
        </p>

        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: '🌾', title: '농장', desc: '4가지 자원을 매 턴 수확하고 밭을 업그레이드합니다.' },
            { icon: '⚒️', title: '대장간', desc: 'W 행렬 슬라이더로 무기 계수를 설정합니다.' },
            { icon: '📜', title: '의뢰', desc: 'NPC가 요구하는 R 행렬 조건을 맞추어 납품합니다.' },
          ].map((item) => (
            <div key={item.title} className="bg-gray-800 rounded-xl p-3 flex flex-col items-center gap-2 text-center">
              <span className="text-3xl">{item.icon}</span>
              <span className="font-bold text-white">{item.title}</span>
              <span className="text-xs text-gray-400">{item.desc}</span>
            </div>
          ))}
        </div>

        <div className="bg-gray-800 rounded-xl p-3 text-sm">
          <span className="text-amber-400 font-bold">핵심 순환:</span>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {['자원 수확', '→', 'W 행렬 설정', '→', 'R 계산 확인', '→', '납품 (1일 경과)'].map((s, i) => (
              <span key={i} className={s === '→' ? 'text-gray-500' : 'bg-gray-700 px-2 py-0.5 rounded text-cyan-300 text-xs'}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
  },

  // ── Page 2: 행렬이란? ────────────────────────────────────────────────────────
  {
    title: '🔢 행렬(Matrix)이란?',
    content: (
      <div className="flex flex-col gap-5 text-gray-300">
        <p className="leading-relaxed">
          행렬은 숫자를 <span className="text-blue-400 font-bold">행(row)과 열(column)</span>로 배열한 표입니다.
          이 게임에서는 <span className="text-amber-400 font-bold">2×2 행렬</span>(2행 2열, 총 4개의 숫자)을 사용합니다.
        </p>

        <div className="flex flex-col gap-3">
          <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="text-sm text-gray-400">행렬의 위치 표기: <span className="font-mono text-yellow-300">A[행][열]</span></div>
            <div className="flex items-center gap-6 flex-wrap">
              <MiniMatrix
                data={[['A[0][0]', 'A[0][1]'], ['A[1][0]', 'A[1][1]']] as unknown as number[][]}
                color="border-gray-600 bg-gray-700 text-gray-200"
              />
              <div className="text-sm space-y-1">
                <div><span className="font-mono text-yellow-300">A[0][0]</span> = 1행 1열</div>
                <div><span className="font-mono text-yellow-300">A[0][1]</span> = 1행 2열</div>
                <div><span className="font-mono text-yellow-300">A[1][0]</span> = 2행 1열</div>
                <div><span className="font-mono text-yellow-300">A[1][1]</span> = 2행 2열</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-950 border border-blue-800 rounded-xl p-4">
            <div className="text-sm font-bold text-blue-300 mb-2">이 게임의 캐릭터 행렬 C</div>
            <div className="flex items-center gap-4 flex-wrap">
              <MiniMatrix
                data={[['STR', 'INT'], ['VIT', 'MEN']] as unknown as number[][]}
                labels={[['STR', 'INT'], ['VIT', 'MEN']]}
                color="border-blue-600 bg-blue-900 text-blue-200"
              />
              <div className="text-xs space-y-1 text-gray-400">
                <div>STR = 철광석 (물리 공격력)</div>
                <div>INT = 마나허브 (마법 공격력)</div>
                <div>VIT = 가죽 (체력 계수)</div>
                <div>MEN = 정령석 (정신력 계수)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
  },

  // ── Page 3: 행렬 곱셈 ────────────────────────────────────────────────────────
  {
    title: '✖️ 행렬 곱셈 C × W = R',
    content: (
      <div className="flex flex-col gap-4 text-gray-300">
        <p className="leading-relaxed text-sm">
          행렬 곱셈은 일반 곱셈과 다릅니다.{' '}
          <span className="text-amber-400 font-bold">C의 행</span>과{' '}
          <span className="text-purple-400 font-bold">W의 열</span>을 각각 곱해서 더합니다.
        </p>

        {/* Visual example */}
        <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-4">
          <div className="text-sm font-bold text-gray-300">예시 계산 (C × W = R):</div>

          <div className="flex items-center gap-2 flex-wrap text-sm">
            <MiniMatrix
              data={[[5, 3], [2, 4]]}
              labels={[['STR', 'INT'], ['VIT', 'MEN']]}
              color="border-blue-600 bg-blue-950 text-blue-300"
            />
            <span className="text-2xl text-gray-500 font-bold">×</span>
            <MiniMatrix
              data={[[4, 2], [3, 1]]}
              labels={[['P_atk', 'P_wt'], ['M_atk', 'M_cost']]}
              color="border-purple-600 bg-purple-950 text-purple-300"
            />
            <span className="text-2xl text-gray-500 font-bold">=</span>
            <MiniMatrix
              data={[[29, 13], [20, 8]]}
              labels={[['화력', '무게'], ['마법', '마나']]}
              color="border-amber-600 bg-amber-950 text-amber-300"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-gray-900 rounded-lg p-3 font-mono">
            <div>
              <span className="text-amber-400">R[0][0]</span> = STR×P_atk + INT×M_atk
              <div className="text-gray-400 ml-2">= 5×4 + 3×3 = 20+9 = <span className="text-amber-300 font-bold">29</span></div>
            </div>
            <div>
              <span className="text-amber-400">R[0][1]</span> = STR×P_wt + INT×M_cost
              <div className="text-gray-400 ml-2">= 5×2 + 3×1 = 10+3 = <span className="text-amber-300 font-bold">13</span></div>
            </div>
            <div>
              <span className="text-amber-400">R[1][0]</span> = VIT×P_atk + MEN×M_atk
              <div className="text-gray-400 ml-2">= 2×4 + 4×3 = 8+12 = <span className="text-amber-300 font-bold">20</span></div>
            </div>
            <div>
              <span className="text-amber-400">R[1][1]</span> = VIT×P_wt + MEN×M_cost
              <div className="text-gray-400 ml-2">= 2×2 + 4×1 = 4+4 = <span className="text-amber-300 font-bold">8</span></div>
            </div>
          </div>
        </div>

        <div className="bg-amber-950 border border-amber-800 rounded-xl p-3 text-sm">
          <span className="text-amber-400 font-bold">핵심 포인트:</span> R의 각 값은 캐릭터 스탯과 무기 계수가
          <span className="text-white font-bold"> 상호작용한 최종 결과</span>입니다.
          STR이 높으면 물리 계수(P_atk)의 효과가 극대화됩니다!
        </div>
      </div>
    ),
  },

  // ── Page 4: 플레이 방법 ──────────────────────────────────────────────────────
  {
    title: '🎯 게임 진행 방법',
    content: (
      <div className="flex flex-col gap-4 text-gray-300">
        {[
          {
            step: '1',
            icon: '🌾',
            title: '농장 — 자원 수확 & 업그레이드',
            color: 'border-green-700 bg-green-950',
            items: [
              '납품(턴 종료) 시 4종 자원이 자동으로 수확됩니다.',
              '골드로 "밭 확장"하면 수확량이 +4/턴 증가합니다.',
              '"정령 비료" 구매 시 예산 상한(maxBudget)이 +3 증가합니다.',
            ],
          },
          {
            step: '2',
            icon: '⚒️',
            title: '대장간 — W 행렬 설정',
            color: 'border-purple-700 bg-purple-950',
            items: [
              'W 행렬 4개 원소의 합이 예산(Budget)을 초과하면 납품 불가.',
              '슬라이더로 P_atk·P_wt·M_atk·M_cost를 0~9로 조정하세요.',
              '행렬 시각화에서 R 결과를 실시간으로 확인하세요.',
            ],
          },
          {
            step: '3',
            icon: '📜',
            title: '의뢰 — 조건 달성 & 납품',
            color: 'border-cyan-700 bg-cyan-950',
            items: [
              'NPC가 요구하는 R[행][열] 조건을 모두 만족해야 성공.',
              '성공: 골드 획득 + 명성 +1 / 실패: 골드 차감 + 명성 -1.',
              '"재뽑기"로 다른 의뢰를 받을 수 있습니다 (1일 경과 없음).',
            ],
          },
        ].map((section) => (
          <div key={section.step} className={`rounded-xl border ${section.color} p-3`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{section.icon}</span>
              <span className="font-bold text-white text-sm">{section.title}</span>
            </div>
            <ul className="space-y-1">
              {section.items.map((item, i) => (
                <li key={i} className="text-xs text-gray-300 flex gap-1.5">
                  <span className="text-gray-500 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    ),
  },

  // ── Page 5: 명성 시스템 & 팁 ─────────────────────────────────────────────────
  {
    title: '👑 명성 시스템 & 전략 팁',
    content: (
      <div className="flex flex-col gap-4 text-gray-300">
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-sm font-bold text-gray-300 mb-3">명성 등급</div>
          <div className="flex flex-col gap-1.5">
            {[
              { rank: '농부', rep: '0~2', color: 'text-lime-400 bg-lime-950 border-lime-700', desc: '낮은 요구치, 소액 보상' },
              { rank: '상인', rep: '3~6', color: 'text-yellow-400 bg-yellow-950 border-yellow-700', desc: '중간 난이도 의뢰' },
              { rank: '기사', rep: '7~11', color: 'text-sky-400 bg-sky-950 border-sky-700', desc: '높은 요구치 시작' },
              { rank: '귀족', rep: '12~17', color: 'text-violet-400 bg-violet-950 border-violet-700', desc: '고난이도, 고보상' },
              { rank: '영웅', rep: '18+', color: 'text-red-400 bg-red-950 border-red-700', desc: '최고 난이도, 최대 보상' },
            ].map((r) => (
              <div key={r.rank} className={`flex items-center justify-between rounded-lg border px-3 py-1.5 ${r.color}`}>
                <span className="font-bold text-sm">{r.rank}</span>
                <span className="text-xs opacity-70">명성 {r.rep}</span>
                <span className="text-xs opacity-80">{r.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-2">
          <div className="text-sm font-bold text-gray-300">전략 팁</div>
          {[
            { icon: '💡', tip: '예산이 부족하면 비료(30G)를 먼저 구매해 maxBudget을 늘리세요.' },
            { icon: '⚔️', tip: 'STR이 높으면 P_atk 계수의 효과가 커집니다. 특화 전략을 세우세요.' },
            { icon: '✨', tip: 'INT + M_atk 조합은 마법 화력(R[1][0])을 극대화합니다.' },
            { icon: '🔄', tip: '의뢰 "재뽑기"는 1일이 경과하지 않습니다. 유리한 조건을 골라보세요.' },
            { icon: '📈', tip: '밭 레벨이 높을수록 수확량이 배로 늘어납니다. 초반에 투자하세요.' },
          ].map((item, i) => (
            <div key={i} className="flex gap-2 text-xs">
              <span className="text-base leading-tight">{item.icon}</span>
              <span className="text-gray-400">{item.tip}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
]

// ── 튜토리얼 모달 ─────────────────────────────────────────────────────────────
interface TutorialProps {
  forceShow?: boolean
  onClose?: () => void
}

export default function Tutorial({ forceShow = false, onClose }: TutorialProps) {
  const { hasSeenTutorial, completeTutorial } = useGameStore()
  const [page, setPage] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  const show = forceShow || (!hasSeenTutorial && !dismissed)

  if (!show) return null

  const current = pages[page]
  const isLast = page === pages.length - 1

  function close() {
    completeTutorial()
    setDismissed(true)
    onClose?.()
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) close() }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="text-base font-bold text-white">{current.title}</h2>
              <button onClick={close} className="text-gray-500 hover:text-gray-300 text-xl leading-none">✕</button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={page}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.2 }}
                >
                  {current.content}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-800">
              {/* Page dots */}
              <div className="flex gap-1.5">
                {pages.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i)}
                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                      i === page ? 'bg-amber-400 w-5' : 'bg-gray-600 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>

              <div className="flex gap-2">
                {page > 0 && (
                  <button
                    onClick={() => setPage(p => p - 1)}
                    className="btn-secondary text-sm px-4 py-1.5"
                  >
                    ← 이전
                  </button>
                )}
                {isLast ? (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={close}
                    className="btn-primary text-sm px-5 py-1.5"
                  >
                    게임 시작! 🎮
                  </motion.button>
                ) : (
                  <button
                    onClick={() => setPage(p => p + 1)}
                    className="btn-primary text-sm px-4 py-1.5"
                  >
                    다음 →
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
