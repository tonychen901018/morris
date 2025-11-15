import type { GameState, Player, Move, CellState } from '../types/game';
import { ALL_MILLS, createBoardPoints } from './board';

const BOARD_POINTS = createBoardPoints();

// 取得點的鄰居列表
export const getNeighbors = (pointId: number): number[] => {
  const point = BOARD_POINTS.find(p => p.id === pointId);
  return point ? point.neighbors : [];
};

// 檢查是否形成mill
export const isMillFormed = (
  state: GameState,
  pointId: number,
  player: Player
): boolean => {
  const playerValue: CellState = player === 'human' ? 1 : 2;
  
  // 檢查所有包含此點的mill線
  for (const mill of ALL_MILLS) {
    if (mill.includes(pointId)) {
      // 檢查這條線上的三個點是否都是該玩家的棋子
      const allSamePlayer = mill.every(id => state.board[id] === playerValue);
      if (allSamePlayer) {
        return true;
      }
    }
  }
  
  return false;
};

// 取得所有合法移動
export const getLegalMoves = (state: GameState, player: Player): Move[] => {
  const moves: Move[] = [];
  const playerValue: CellState = player === 'human' ? 1 : 2;
  
  if (state.phase === 'placing') {
    // 下子階段：所有空點都可以
    for (let i = 0; i < 24; i++) {
      if (state.board[i] === 0) {
        moves.push({ from: null, to: i });
      }
    }
  } else if (state.phase === 'moving') {
    // 走子階段：選取己方棋子，移動到相鄰空點
    for (let i = 0; i < 24; i++) {
      if (state.board[i] === playerValue) {
        const neighbors = getNeighbors(i);
        for (const neighborId of neighbors) {
          if (state.board[neighborId] === 0) {
            moves.push({ from: i, to: neighborId });
          }
        }
      }
    }
  } else if (state.phase === 'flying') {
    // 跳子階段：選取己方棋子，移動到任意空點
    for (let i = 0; i < 24; i++) {
      if (state.board[i] === playerValue) {
        for (let j = 0; j < 24; j++) {
          if (state.board[j] === 0) {
            moves.push({ from: i, to: j });
          }
        }
      }
    }
  }
  
  return moves;
};

// 取得可被吃的棋子列表
export const getRemovablePieces = (state: GameState, player: Player): number[] => {
  const opponent: Player = player === 'human' ? 'ai' : 'human';
  const opponentValue: CellState = opponent === 'human' ? 1 : 2;
  
  const removable: number[] = [];
  const allInMills: number[] = [];
  
  // 先找出對手所有在mill中的棋子
  for (let i = 0; i < 24; i++) {
    if (state.board[i] === opponentValue) {
      if (isMillFormed(state, i, opponent)) {
        allInMills.push(i);
      }
    }
  }
  
  // 如果對手所有棋子都在mill中，則所有都可以吃
  const allOpponentPieces: number[] = [];
  for (let i = 0; i < 24; i++) {
    if (state.board[i] === opponentValue) {
      allOpponentPieces.push(i);
    }
  }
  
  if (allOpponentPieces.length === allInMills.length && allInMills.length > 0) {
    return allOpponentPieces;
  }
  
  // 否則只能吃不在mill中的棋子
  for (let i = 0; i < 24; i++) {
    if (state.board[i] === opponentValue && !allInMills.includes(i)) {
      removable.push(i);
    }
  }
  
  return removable;
};

// 執行移動
export const makeMove = (state: GameState, move: Move, player: Player): GameState => {
  // 深拷貝狀態
  const newState: GameState = {
    ...state,
    board: [...state.board],
    piecesInHand: { ...state.piecesInHand },
    piecesOnBoard: { ...state.piecesOnBoard },
  };
  const playerValue: CellState = player === 'human' ? 1 : 2;
  
  // 執行移動
  if (move.from !== null) {
    // 走子或跳子
    newState.board[move.from] = 0;
    newState.board[move.to] = playerValue;
  } else {
    // 下子
    newState.board[move.to] = playerValue;
    newState.piecesInHand[player]--;
    newState.piecesOnBoard[player]++;
  }
  
  // 檢查是否形成mill
  const formedMill = isMillFormed(newState, move.to, player);
  if (formedMill) {
    newState.pendingRemoval = true;
  } else {
    // 更新階段
    updatePhase(newState, player);
    // 換邊
    newState.currentPlayer = player === 'human' ? 'ai' : 'human';
    newState.selectedPoint = null;
  }
  
  return newState;
};

// 移除棋子
export const removePiece = (state: GameState, pointId: number, player: Player): GameState => {
  // 深拷貝狀態
  const newState: GameState = {
    ...state,
    board: [...state.board],
    piecesInHand: { ...state.piecesInHand },
    piecesOnBoard: { ...state.piecesOnBoard },
  };
  const opponent: Player = player === 'human' ? 'ai' : 'human';
  
  newState.board[pointId] = 0;
  newState.piecesOnBoard[opponent]--;
  newState.pendingRemoval = false;
  
  // 更新階段
  updatePhase(newState, opponent);
  
  // 換邊
  newState.currentPlayer = opponent;
  newState.selectedPoint = null;
  
  return newState;
};

// 更新遊戲階段
const updatePhase = (state: GameState, player: Player): void => {
  // 檢查是否進入下一個階段
  if (state.phase === 'placing') {
    if (state.piecesInHand.human === 0 && state.piecesInHand.ai === 0) {
      state.phase = 'moving';
    }
  }
  
  // 檢查是否進入跳子階段
  if (state.piecesOnBoard[player] === 3) {
    state.phase = 'flying';
  } else if (state.phase === 'flying' && state.piecesOnBoard[player] > 3) {
    // 如果棋子數增加（不太可能，但保險起見）
    state.phase = 'moving';
  }
};

// 檢查遊戲是否結束
export const checkGameOver = (state: GameState): { gameOver: boolean; winner: Player | null } => {
  // 檢查棋子數
  if (state.piecesOnBoard.human < 3) {
    return { gameOver: true, winner: 'ai' };
  }
  if (state.piecesOnBoard.ai < 3) {
    return { gameOver: true, winner: 'human' };
  }
  
  // 檢查是否有合法移動（非下子階段）
  if (state.phase !== 'placing') {
    const humanMoves = getLegalMoves(state, 'human');
    if (humanMoves.length === 0 && state.currentPlayer === 'human') {
      return { gameOver: true, winner: 'ai' };
    }
    
    const aiMoves = getLegalMoves(state, 'ai');
    if (aiMoves.length === 0 && state.currentPlayer === 'ai') {
      return { gameOver: true, winner: 'human' };
    }
  }
  
  return { gameOver: false, winner: null };
};

// 初始化遊戲狀態
export const createInitialState = (): GameState => {
  return {
    phase: 'placing',
    currentPlayer: 'human',
    board: new Array(24).fill(0) as CellState[],
    piecesInHand: { human: 9, ai: 9 },
    piecesOnBoard: { human: 0, ai: 0 },
    selectedPoint: null,
    pendingRemoval: false,
  };
};

