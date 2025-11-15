import type { GameState, Player, Move, CellState } from '../types/game';
import { getLegalMoves, isMillFormed } from './gameLogic';
import { BOARD_POINTS } from './board';

// 模擬移動（不修改狀態，只用於判斷）
const simulateMove = (state: GameState, move: Move, player: Player): GameState => {
  const testState: GameState = {
    ...state,
    board: [...state.board],
    piecesInHand: { ...state.piecesInHand },
    piecesOnBoard: { ...state.piecesOnBoard },
  };
  const playerValue: CellState = player === 'human' ? 1 : 2;
  
  if (move.from !== null) {
    testState.board[move.from] = 0;
  }
  testState.board[move.to] = playerValue;
  
  return testState;
};

// 檢查移動後是否會形成mill
const willFormMillAfterMove = (
  state: GameState,
  move: Move,
  player: Player
): boolean => {
  const testState = simulateMove(state, move, player);
  return isMillFormed(testState, move.to, player);
};

// 檢查是否阻擋對手即將成mill的威脅
const blocksOpponentThreat = (
  state: GameState,
  move: Move,
  player: Player
): boolean => {
  const opponent: Player = player === 'human' ? 'ai' : 'human';
  
  // 檢查對手當前是否可以立即成mill
  const originalOppMoves = getLegalMoves(state, opponent);
  const originalCanMill = originalOppMoves.some(m => 
    willFormMillAfterMove(state, m, opponent)
  );
  
  if (!originalCanMill) {
    return false; // 對手本來就不能成mill，無需阻擋
  }
  
  // 模擬我們的移動
  const testState = simulateMove(state, move, player);
  
  // 檢查對手在我們移動後是否還能成mill
  const afterOppMoves = getLegalMoves(testState, opponent);
  const afterCanMill = afterOppMoves.some(m => 
    willFormMillAfterMove(testState, m, opponent)
  );
  
  // 如果原本可以成mill，現在不能了，表示我們阻擋了
  return originalCanMill && !afterCanMill;
};

// 計算移動的分數
const scoreMove = (state: GameState, move: Move, player: Player): number => {
  let score = 0;
  
  // 1. 自己成mill（最高優先級）
  if (willFormMillAfterMove(state, move, player)) {
    score += 100;
  }
  
  // 2. 阻擋對手成mill
  if (blocksOpponentThreat(state, move, player)) {
    score += 60;
  }
  
  // 3. 位置分數
  const targetId = move.to;
  const point = BOARD_POINTS.find(p => p.id === targetId);
  if (point) {
    const { ring, index } = point;
    
    // 中點（index = 1, 3, 5, 7）比角點好
    if ([1, 3, 5, 7].includes(index)) {
      score += 10;
    }
    
    // 中環和內環略高於外環
    if (ring === 1) {
      score += 5;
    } else if (ring === 0) {
      score += 8;
    }
  }
  
  // 加一些隨機分數，避免完全可預測
  score += Math.random() * 3;
  
  return score;
};


// AI選擇最佳移動
export const aiChooseMove = (state: GameState): Move | null => {
  const moves = getLegalMoves(state, 'ai');
  
  if (moves.length === 0) {
    return null;
  }
  
  // 計算每個移動的分數
  const scoredMoves = moves.map(move => ({
    move,
    score: scoreMove(state, move, 'ai'),
  }));
  
  // 按分數排序
  scoredMoves.sort((a, b) => b.score - a.score);
  
  // 選擇最高分的移動
  return scoredMoves[0].move;
};

