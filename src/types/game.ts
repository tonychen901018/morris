export type Phase = 'placing' | 'moving' | 'flying';
export type Player = 'human' | 'ai';
export type CellState = 0 | 1 | 2; // 0=空, 1=玩家, 2=AI

export interface GameState {
  phase: Phase;
  currentPlayer: Player;
  board: CellState[]; // 24個點
  piecesInHand: { human: number; ai: number };
  piecesOnBoard: { human: number; ai: number };
  selectedPoint: number | null; // moving/flying 用
  pendingRemoval: boolean; // 是否正在吃子階段
}

export interface Point {
  id: number; // 0-23
  ring: number; // 0-2
  index: number; // 0-7
  neighbors: number[]; // 相鄰點的id列表
  x: number; // 歸一化座標 0-1
  y: number; // 歸一化座標 0-1
}

export interface Move {
  from: number | null; // null表示下子階段
  to: number;
}

