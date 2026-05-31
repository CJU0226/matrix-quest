import type { Matrix2x2 } from '../store/gameStore'

/**
 * 2×2 행렬 곱셈: C × W = R
 * R[i][j] = Σ C[i][k] * W[k][j]
 */
export function multiply2x2(C: Matrix2x2, W: Matrix2x2): Matrix2x2 {
  return [
    [
      C[0][0] * W[0][0] + C[0][1] * W[1][0],
      C[0][0] * W[0][1] + C[0][1] * W[1][1],
    ],
    [
      C[1][0] * W[0][0] + C[1][1] * W[1][0],
      C[1][0] * W[0][1] + C[1][1] * W[1][1],
    ],
  ]
}

/** 행렬 원소 합 */
export function matrixSum(M: Matrix2x2): number {
  return M[0][0] + M[0][1] + M[1][0] + M[1][1]
}

/** 자원 배분으로 캐릭터 행렬 C 구성 */
export function buildCharacterMatrix(
  str: number,
  int: number,
  vit: number,
  men: number
): Matrix2x2 {
  return [
    [str, int],
    [vit, men],
  ]
}
