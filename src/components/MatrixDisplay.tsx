import { motion } from 'framer-motion'
import type { Matrix2x2 } from '../store/gameStore'

type CellLabels = [[string, string], [string, string]]

interface MatrixGridProps {
  label: string
  matrix: Matrix2x2
  borderColor: string
  bgColor: string
  textColor: string
  cellLabels?: CellLabels
  highlight?: boolean[][]
}

function MatrixGrid({
  label,
  matrix,
  borderColor,
  bgColor,
  textColor,
  cellLabels,
  highlight,
}: MatrixGridProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className={`text-xs font-bold tracking-wider ${textColor}`}>{label}</span>
      <div className="flex items-stretch gap-0.5">
        {/* Left bracket */}
        <div className={`w-2.5 border-l-2 border-t-2 border-b-2 ${borderColor} rounded-l`} />
        <div className="grid grid-cols-2 gap-1 py-1">
          {([0, 1] as const).map((ri) =>
            ([0, 1] as const).map((ci) => {
              const val = matrix[ri][ci]
              const isHl = highlight?.[ri]?.[ci] ?? false
              return (
                <motion.div
                  key={`${ri}-${ci}`}
                  layout
                  animate={isHl ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className={`w-[72px] h-[68px] flex flex-col items-center justify-center rounded border-2 select-none
                    ${isHl
                      ? 'border-yellow-400 bg-yellow-950 text-yellow-300'
                      : `${borderColor} ${bgColor}`
                    }`}
                >
                  {cellLabels && (
                    <span className={`text-[9px] leading-none mb-0.5 ${isHl ? 'text-yellow-500' : 'text-gray-500'}`}>
                      {cellLabels[ri][ci]}
                    </span>
                  )}
                  <span className={`text-xl font-bold ${isHl ? 'text-yellow-300' : textColor}`}>
                    {Math.round(val)}
                  </span>
                </motion.div>
              )
            })
          )}
        </div>
        {/* Right bracket */}
        <div className={`w-2.5 border-r-2 border-t-2 border-b-2 ${borderColor} rounded-r`} />
      </div>
    </div>
  )
}

interface MatrixDisplayProps {
  C: Matrix2x2
  W: Matrix2x2
  R: Matrix2x2
  questHighlight?: boolean[][]
}

export default function MatrixDisplay({ C, W, R, questHighlight }: MatrixDisplayProps) {
  return (
    <div className="panel">
      <h2 className="text-center text-sm font-bold text-gray-400 mb-5 tracking-widest uppercase">
        행렬 연산 시각화 &nbsp; C × W = R
      </h2>

      <div className="flex items-center justify-center gap-3 flex-wrap">
        <MatrixGrid
          label="C (캐릭터 스탯)"
          matrix={C}
          borderColor="border-blue-700"
          bgColor="bg-blue-950"
          textColor="text-blue-300"
          cellLabels={[['STR', 'INT'], ['VIT', 'MEN']]}
        />

        <span className="text-3xl font-bold text-gray-500 pb-4">×</span>

        <MatrixGrid
          label="W (무기 계수)"
          matrix={W}
          borderColor="border-purple-700"
          bgColor="bg-purple-950"
          textColor="text-purple-300"
          cellLabels={[['P_atk', 'P_wt'], ['M_atk', 'M_cost']]}
        />

        <span className="text-3xl font-bold text-gray-500 pb-4">=</span>

        <MatrixGrid
          label="R (최종 결과)"
          matrix={R}
          borderColor="border-amber-700"
          bgColor="bg-amber-950"
          textColor="text-amber-300"
          cellLabels={[['화력', '무게리스크'], ['마법력', '마나소모']]}
          highlight={questHighlight}
        />
      </div>

      {/* Formula legend */}
      <div className="mt-5 bg-gray-800 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-gray-400 font-mono">
        <span>R[0][0] = STR×P_atk + INT×M_atk</span>
        <span>R[0][1] = STR×P_wt + INT×M_cost</span>
        <span>R[1][0] = VIT×P_atk + MEN×M_atk</span>
        <span>R[1][1] = VIT×P_wt + MEN×M_cost</span>
      </div>
    </div>
  )
}
