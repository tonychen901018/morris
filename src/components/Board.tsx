import { useMemo } from 'react';
import type { GameState, Move } from '../types/game';
import { BOARD_POINTS } from '../utils/board';
import { getLegalMoves, getRemovablePieces } from '../utils/gameLogic';

interface BoardProps {
  state: GameState;
  onPointClick: (pointId: number) => void;
  boardSize?: number;
}

const Board = ({ state, onPointClick, boardSize = 600 }: BoardProps) => {
  const { legalMoves, removablePieces } = useMemo(() => {
    if (state.pendingRemoval) {
      return {
        legalMoves: [] as Move[],
        removablePieces: getRemovablePieces(state, state.currentPlayer),
      };
    }
    if (state.currentPlayer === 'human') {
      return {
        legalMoves: getLegalMoves(state, 'human'),
        removablePieces: [] as number[],
      };
    }
    return {
      legalMoves: [] as Move[],
      removablePieces: [] as number[],
    };
  }, [state]);

  const isLegalTarget = (pointId: number): boolean => {
    if (state.pendingRemoval) {
      return removablePieces.includes(pointId);
    }
    if (state.currentPlayer !== 'human') return false;
    
    if (state.phase === 'placing') {
      return legalMoves.some(m => m.to === pointId);
    }
    
    if (state.selectedPoint !== null) {
      return legalMoves.some(m => m.from === state.selectedPoint && m.to === pointId);
    }
    
    if (state.phase === 'moving' || state.phase === 'flying') {
      const playerValue = state.currentPlayer === 'human' ? 1 : 2;
      return state.board[pointId] === playerValue;
    }
    
    return false;
  };

  const isSelected = (pointId: number): boolean => {
    return state.selectedPoint === pointId;
  };

  const isRemovable = (pointId: number): boolean => {
    return state.pendingRemoval && removablePieces.includes(pointId);
  };

  const handlePointClick = (pointId: number) => {
    if (state.currentPlayer === 'human') {
      onPointClick(pointId);
    }
  };

  // 繪製連接線
  const renderLines = () => {
    const lines: JSX.Element[] = [];
    
    // 繪製每個點的鄰接線
    for (const point of BOARD_POINTS) {
      for (const neighborId of point.neighbors) {
        const neighbor = BOARD_POINTS.find(p => p.id === neighborId);
        if (neighbor && neighborId > point.id) { // 避免重複繪製
          const x1 = point.x * boardSize;
          const y1 = point.y * boardSize;
          const x2 = neighbor.x * boardSize;
          const y2 = neighbor.y * boardSize;
          
          // 判斷線的粗細（外圈較粗）
          const strokeWidth = point.ring === 2 ? 3 : 2;
          
          lines.push(
            <line
              key={`${point.id}-${neighborId}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#333"
              strokeWidth={strokeWidth}
            />
          );
        }
      }
    }
    
    return lines;
  };

  return (
    <div className="board-container" style={{ position: 'relative', width: boardSize, height: boardSize }}>
      <svg
        width={boardSize}
        height={boardSize}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {/* 背景 */}
        <rect
          width={boardSize}
          height={boardSize}
          fill="#f7f3cf"
        />
        
        {/* 連接線 */}
        {renderLines()}
        
        {/* 點 */}
        {BOARD_POINTS.map((point) => {
          const x = point.x * boardSize;
          const y = point.y * boardSize;
          const cellState = state.board[point.id];
          const isLegal = isLegalTarget(point.id);
          const selected = isSelected(point.id);
          const removable = isRemovable(point.id);
          
          let fill = 'rgba(200, 200, 200, 0.5)';
          let stroke = 'transparent';
          let strokeWidth = 0;
          let r = boardSize * 0.02; // 約2%的棋盤大小
          
          if (cellState === 1) {
            fill = '#e8f4f8'; // 玩家棋子（淺藍）
            stroke = '#4a90e2';
            strokeWidth = 2;
          } else if (cellState === 2) {
            fill = '#2c3e50'; // AI棋子（深色）
            stroke = '#1a252f';
            strokeWidth = 2;
          }
          
          if (isLegal && cellState === 0) {
            stroke = '#4a90e2';
            strokeWidth = 3;
            r *= 1.1; // 放大可操作點
          }
          
          if (selected) {
            stroke = '#ffd700';
            strokeWidth = 4;
            r *= 1.15;
          }
          
          if (removable) {
            stroke = '#e74c3c';
            strokeWidth = 4;
            r *= 1.1;
          }
          
          return (
            <g key={point.id}>
              <circle
                cx={x}
                cy={y}
                r={r}
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
                style={{
                  cursor: isLegal || removable ? 'pointer' : 'default',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => handlePointClick(point.id)}
                onMouseEnter={(e) => {
                  if (isLegal || removable) {
                    e.currentTarget.setAttribute('r', String(r * 1.2));
                  }
                }}
                onMouseLeave={(e) => {
                  if (isLegal || removable) {
                    e.currentTarget.setAttribute('r', String(r));
                  }
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default Board;

