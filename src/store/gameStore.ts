import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Types ───────────────────────────────────────────────────────────────────

export type Matrix2x2 = [[number, number], [number, number]]

export interface Resources {
  str: number  // 철광석  → STR (물리)
  int: number  // 마나허브 → INT (마법)
  vit: number  // 가죽    → VIT (체력)
  men: number  // 정령석  → MEN (정신)
}

export interface FieldLevels {
  str: number
  int: number
  vit: number
  men: number
}

export interface Quest {
  id: number
  npcName: string
  npcTitle: string
  description: string
  conditions: QuestCondition[]
  goldReward: number
  goldPenalty: number
}

export interface QuestCondition {
  label: string
  row: 0 | 1
  col: 0 | 1
  operator: '>=' | '<='
  value: number
}

export type ReputationRank = '농부' | '상인' | '기사' | '귀족' | '영웅'

// ─── Constants ───────────────────────────────────────────────────────────────

const REPUTATION_RANKS: ReputationRank[] = ['농부', '상인', '기사', '귀족', '영웅']
const REPUTATION_THRESHOLDS = [0, 3, 7, 12, 18]

const FIELD_UPGRADE_COST = (level: number) => 20 + level * 15
const FERTILIZER_COST = 30
const BASE_YIELD = 1   // 수확량 = BASE_YIELD * fieldLevel (max +5/턴 at Lv.5)
const STAT_CAP = 20    // C 행렬 각 원소 상한

export function getReputationRank(rep: number): ReputationRank {
  let rank: ReputationRank = '농부'
  for (let i = REPUTATION_THRESHOLDS.length - 1; i >= 0; i--) {
    if (rep >= REPUTATION_THRESHOLDS[i]) {
      rank = REPUTATION_RANKS[i]
      break
    }
  }
  return rank
}

// ─── Quest Generation ────────────────────────────────────────────────────────

let questIdCounter = 1

function generateQuest(reputation: number): Quest {
  const rank = getReputationRank(reputation)
  const difficulty = REPUTATION_RANKS.indexOf(rank)

  type NpcTemplate = { name: string; title: string }
  const npcPool: Record<ReputationRank, NpcTemplate[]> = {
    농부: [
      { name: '볏짚 아저씨', title: '마을 농부' },
      { name: '흙손 할머니', title: '밭일꾼' },
    ],
    상인: [
      { name: '은화 상회', title: '잡화 상인' },
      { name: '뚱보 마르코', title: '무기 중개상' },
    ],
    기사: [
      { name: '철벽 기사단', title: '왕국 기사' },
      { name: '창끝 헤른', title: '용병 기사' },
    ],
    귀족: [
      { name: '황금 백작령', title: '귀족 영주' },
      { name: '벨라도나 공작', title: '마법 귀족' },
    ],
    영웅: [
      { name: '전설의 용사', title: '신화급 영웅' },
      { name: '불사조 길드', title: '전설 용병단' },
    ],
  }

  const npcs = npcPool[rank]
  const npc = npcs[Math.floor(Math.random() * npcs.length)]

  // ── R 범위 기준 (C≤20, W합≤15): R 원소 현실적 최대 ≈ 160~180 ──
  // 등급별 고정 조건 템플릿 (±소량 랜덤)
  const r = () => Math.floor(Math.random() * 5) // 0~4 랜덤 여유
  type CS = QuestCondition[][]
  const conditionsByRank: Record<ReputationRank, CS> = {
    농부: [
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 15 + r() },
        { label: '무게 R[0][1]', row: 0, col: 1, operator: '<=', value: 30 + r() },
      ],
      [
        { label: '마법화력 R[1][0]', row: 1, col: 0, operator: '>=', value: 12 + r() },
        { label: '마나소모 R[1][1]', row: 1, col: 1, operator: '<=', value: 28 + r() },
      ],
    ],
    상인: [
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 30 + r() },
        { label: '무게 R[0][1]', row: 0, col: 1, operator: '<=', value: 50 + r() },
      ],
      [
        { label: '마법화력 R[1][0]', row: 1, col: 0, operator: '>=', value: 28 + r() },
        { label: '마나소모 R[1][1]', row: 1, col: 1, operator: '<=', value: 48 + r() },
      ],
    ],
    기사: [
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 60 + r() },
        { label: '마나소모 R[1][1]', row: 1, col: 1, operator: '<=', value: 40 + r() },
      ],
      [
        { label: '마법화력 R[1][0]', row: 1, col: 0, operator: '>=', value: 55 + r() },
        { label: '무게 R[0][1]', row: 0, col: 1, operator: '<=', value: 45 + r() },
      ],
    ],
    귀족: [
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 100 + r() },
        { label: '마나소모 R[1][1]', row: 1, col: 1, operator: '<=', value: 60 + r() },
      ],
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 95 + r() },
        { label: '마법화력 R[1][0]', row: 1, col: 0, operator: '>=', value: 90 + r() },
      ],
    ],
    영웅: [
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 150 + r() },
        { label: '무게 R[0][1]', row: 0, col: 1, operator: '<=', value: 80 + r() },
      ],
      [
        { label: '화력 R[0][0]', row: 0, col: 0, operator: '>=', value: 145 + r() },
        { label: '마법화력 R[1][0]', row: 1, col: 0, operator: '>=', value: 140 + r() },
      ],
    ],
  }

  const conditionSets = conditionsByRank[rank]
  const conditions = conditionSets[Math.floor(Math.random() * conditionSets.length)]
  const goldReward = (50 + difficulty * 40) + Math.floor(Math.random() * 20)
  const goldPenalty = 20 + difficulty * 10

  const descTemplates = [
    `제 의뢰를 들어주시겠소? 조건을 맞춰주면 넉넉히 드리리다.`,
    `급히 무기가 필요하오. 기준에 맞는 무기를 만들어주시오.`,
    `소문을 듣고 찾아왔소. 이 정도는 해주실 수 있겠죠?`,
  ]

  return {
    id: questIdCounter++,
    npcName: npc.name,
    npcTitle: npc.title,
    description: descTemplates[Math.floor(Math.random() * descTemplates.length)],
    conditions,
    goldReward,
    goldPenalty,
  }
}

// ─── State & Actions ─────────────────────────────────────────────────────────

interface GameState {
  day: number
  gold: number
  reputation: number
  budget: number
  maxBudget: number
  resources: Resources
  fieldLevels: FieldLevels
  fertilizerLevel: number
  weaponMatrix: Matrix2x2
  currentQuest: Quest | null
  lastResult: 'success' | 'failure' | null
  lastGoldDelta: number
  hasSeenTutorial: boolean

  // Actions
  harvestResources: () => void
  upgradeField: (stat: keyof Resources) => void
  buyFertilizer: () => void
  setWeaponMatrix: (w: Matrix2x2) => void
  submitWeapon: (resultMatrix: Matrix2x2) => void
  resetGame: () => void
  generateNewQuest: () => void
  completeTutorial: () => void
}

// 초기 자원: 각 5 (C 행렬 초기값 [[5,5],[5,5]])
const initialResources: Resources = { str: 5, int: 5, vit: 5, men: 5 }
const initialFieldLevels: FieldLevels = { str: 1, int: 1, vit: 1, men: 1 }
const initialWeapon: Matrix2x2 = [[3, 2], [2, 3]]

function buildInitialState() {
  const quest = generateQuest(0)
  return {
    day: 1,
    gold: 100,
    reputation: 0,
    budget: 15,
    maxBudget: 15,
    resources: { ...initialResources },
    fieldLevels: { ...initialFieldLevels },
    fertilizerLevel: 0,
    weaponMatrix: initialWeapon as Matrix2x2,
    currentQuest: quest,
    lastResult: null as null,
    lastGoldDelta: 0,
    hasSeenTutorial: false,
  }
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...buildInitialState(),

      harvestResources: () => {
        const { fieldLevels } = get()
        set((s) => ({
          resources: {
            str: Math.min(STAT_CAP, s.resources.str + BASE_YIELD * fieldLevels.str),
            int: Math.min(STAT_CAP, s.resources.int + BASE_YIELD * fieldLevels.int),
            vit: Math.min(STAT_CAP, s.resources.vit + BASE_YIELD * fieldLevels.vit),
            men: Math.min(STAT_CAP, s.resources.men + BASE_YIELD * fieldLevels.men),
          },
        }))
      },

      upgradeField: (stat) => {
        const { gold, fieldLevels } = get()
        const cost = FIELD_UPGRADE_COST(fieldLevels[stat])
        if (gold < cost) return
        set((s) => ({
          gold: s.gold - cost,
          fieldLevels: { ...s.fieldLevels, [stat]: s.fieldLevels[stat] + 1 },
        }))
      },

      buyFertilizer: () => {
        const { gold } = get()
        if (gold < FERTILIZER_COST) return
        set((s) => ({
          gold: s.gold - FERTILIZER_COST,
          maxBudget: s.maxBudget + 3,
          fertilizerLevel: s.fertilizerLevel + 1,
        }))
      },

      setWeaponMatrix: (w) => {
        set({ weaponMatrix: w })
      },

      submitWeapon: (resultMatrix) => {
        const { currentQuest, reputation, budget } = get()
        if (!currentQuest) return

        const wSum = get().weaponMatrix.flat().reduce((a, b) => a + b, 0)
        if (wSum > budget) return

        // Check all quest conditions
        const success = currentQuest.conditions.every((cond) => {
          const val = resultMatrix[cond.row][cond.col]
          return cond.operator === '>=' ? val >= cond.value : val <= cond.value
        })

        const newRep = Math.max(0, reputation + (success ? 1 : -1))
        const goldDelta = success ? currentQuest.goldReward : -currentQuest.goldPenalty

        // Deduct used resources (weapon matrix values consume resources)
        const wm = get().weaponMatrix
        const usedStr = wm[0][0]
        const usedInt = wm[1][0]
        const usedVit = wm[0][1]
        const usedMen = wm[1][1]

        set((s) => ({
          day: s.day + 1,
          gold: Math.max(0, s.gold + goldDelta),
          reputation: newRep,
          budget: s.maxBudget,
          resources: {
            str: Math.max(0, s.resources.str - usedStr),
            int: Math.max(0, s.resources.int - usedInt),
            vit: Math.max(0, s.resources.vit - usedVit),
            men: Math.max(0, s.resources.men - usedMen),
          },
          currentQuest: generateQuest(newRep),
          lastResult: success ? 'success' : 'failure',
          lastGoldDelta: goldDelta,
          weaponMatrix: [[3, 2], [2, 3]],
        }))

        // Auto-harvest on new day (cap at STAT_CAP)
        const newFieldLevels = get().fieldLevels
        set((s) => ({
          resources: {
            str: Math.min(STAT_CAP, s.resources.str + BASE_YIELD * newFieldLevels.str),
            int: Math.min(STAT_CAP, s.resources.int + BASE_YIELD * newFieldLevels.int),
            vit: Math.min(STAT_CAP, s.resources.vit + BASE_YIELD * newFieldLevels.vit),
            men: Math.min(STAT_CAP, s.resources.men + BASE_YIELD * newFieldLevels.men),
          },
        }))
      },

      generateNewQuest: () => {
        const { reputation } = get()
        set({ currentQuest: generateQuest(reputation) })
      },

      completeTutorial: () => {
        set({ hasSeenTutorial: true })
      },

      resetGame: () => {
        questIdCounter = 1
        set(buildInitialState())
      },
    }),
    {
      name: 'matrix-quest-save-v2',
    }
  )
)

export { FIELD_UPGRADE_COST, FERTILIZER_COST }
