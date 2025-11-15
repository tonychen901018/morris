import { useState, useEffect, useCallback } from 'react';
import type { GameState, Player } from '../types/game';
import {
  createInitialState,
  makeMove,
  removePiece,
  checkGameOver,
  getLegalMoves,
  getRemovablePieces,
} from '../utils/gameLogic';
import { aiChooseMove } from '../utils/ai';
import Board from './Board';

interface GameScreenProps {
  onBack: () => void;
}

const GameScreen = ({ onBack }: GameScreenProps) => {
  const [state, setState] = useState<GameState>(createInitialState());
  const [gameOver, setGameOver] = useState<{ gameOver: boolean; winner: Player | null }>({
    gameOver: false,
    winner: null,
  });
  const [showFirstTimeHint, setShowFirstTimeHint] = useState(true);

  // 檢查遊戲結束
  useEffect(() => {
    const result = checkGameOver(state);
    if (result.gameOver) {
      setGameOver(result);
    }
  }, [state]);

  // AI回合
  useEffect(() => {
    if (state.currentPlayer === 'ai' && !gameOver.gameOver) {
      const timer = setTimeout(() => {
        if (state.pendingRemoval) {
          // AI需要吃子
          const removable = getRemovablePieces(state, 'ai');
          if (removable.length > 0) {
            const randomIndex = Math.floor(Math.random() * removable.length);
            const pointToRemove = removable[randomIndex];
            setState(prev => removePiece(prev, pointToRemove, 'ai'));
          }
        } else {
          // AI選擇移動
          const move = aiChooseMove(state);
          if (move) {
            setState(prev => makeMove(prev, move, 'ai'));
          }
        }
      }, 300); // 300ms延遲，讓玩家看到AI思考

      return () => clearTimeout(timer);
    }
  }, [state.currentPlayer, state.pendingRemoval, state.board, gameOver.gameOver]);

  const handlePointClick = useCallback((pointId: number) => {
    if (state.currentPlayer !== 'human' || gameOver.gameOver) return;

    if (state.pendingRemoval) {
      // 吃子階段
      const removable = getRemovablePieces(state, 'human');
      if (removable.includes(pointId)) {
        setState(prev => removePiece(prev, pointId, 'human'));
      }
    } else if (state.phase === 'placing') {
      // 下子階段
      const legalMoves = getLegalMoves(state, 'human');
      const move = legalMoves.find(m => m.to === pointId);
      if (move) {
        setState(prev => makeMove(prev, move, 'human'));
      }
    } else if (state.phase === 'moving' || state.phase === 'flying') {
      // 走子/跳子階段
      const playerValue = 1;
      
      if (state.selectedPoint === null) {
        // 選取己方棋子
        if (state.board[pointId] === playerValue) {
          setState(prev => ({ ...prev, selectedPoint: pointId }));
        }
      } else {
        // 移動到目標點
        const legalMoves = getLegalMoves(state, 'human');
        const move = legalMoves.find(
          m => m.from === state.selectedPoint && m.to === pointId
        );
        if (move) {
          setState(prev => makeMove(prev, move, 'human'));
        } else {
          // 如果點擊的是另一個己方棋子，切換選取
          if (state.board[pointId] === playerValue) {
            setState(prev => ({ ...prev, selectedPoint: pointId }));
          } else {
            // 取消選取
            setState(prev => ({ ...prev, selectedPoint: null }));
          }
        }
      }
    }
  }, [state]);

  const handleRestart = () => {
    setState(createInitialState());
    setGameOver({ gameOver: false, winner: null });
    setShowFirstTimeHint(false);
  };

  const getStatusText = (): string => {
    if (gameOver.gameOver) {
      if (gameOver.winner === 'human') {
        return '你贏了！';
      } else {
        return '你輸了！';
      }
    }
    
    if (state.pendingRemoval) {
      if (state.currentPlayer === 'human') {
        return '請選擇要移除的對手棋子';
      } else {
        return 'AI 正在思考...';
      }
    }
    
    if (state.currentPlayer === 'ai') {
      return 'AI 思考中...';
    }
    
    if (state.phase === 'placing') {
      return '你的回合（下子階段）';
    } else if (state.phase === 'moving') {
      if (state.selectedPoint === null) {
        return '你的回合（走子階段）- 請選擇你的棋子';
      } else {
        return '你的回合（走子階段）- 請選擇目標位置';
      }
    } else {
      if (state.selectedPoint === null) {
        return '你的回合（跳子階段）- 請選擇你的棋子';
      } else {
        return '你的回合（跳子階段）- 請選擇目標位置';
      }
    }
  };

  return (
    <div className="game-screen" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      padding: '20px',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
    }}>
      {/* 狀態顯示 */}
      <div style={{ 
        marginBottom: '20px', 
        fontSize: '20px', 
        fontWeight: 'bold',
        textAlign: 'center',
      }}>
        {getStatusText()}
      </div>

      {/* 新手提示 */}
      {showFirstTimeHint && (
        <div style={{
          marginBottom: '20px',
          padding: '15px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffc107',
          borderRadius: '8px',
          maxWidth: '600px',
          fontSize: '14px',
          textAlign: 'center',
        }}>
          <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>遊戲提示</div>
          <div>目標是連成三子一線來吃掉對方棋子，讓對方剩不到 3 顆或不能動就贏了。</div>
          <button
            onClick={() => setShowFirstTimeHint(false)}
            style={{
              marginTop: '10px',
              padding: '5px 15px',
              backgroundColor: '#ffc107',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            知道了
          </button>
        </div>
      )}

      {/* 棋盤 */}
      <Board state={state} onPointClick={handlePointClick} boardSize={600} />

      {/* 資訊顯示 */}
      <div style={{ 
        marginTop: '20px', 
        display: 'flex', 
        gap: '30px',
        fontSize: '16px',
      }}>
        <div>
          <strong>你的棋子：</strong>
          <span> 手牌 {state.piecesInHand.human} / 盤面 {state.piecesOnBoard.human}</span>
        </div>
        <div>
          <strong>AI 棋子：</strong>
          <span> 手牌 {state.piecesInHand.ai} / 盤面 {state.piecesOnBoard.ai}</span>
        </div>
      </div>

      {/* 按鈕 */}
      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={handleRestart}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            backgroundColor: '#4a90e2',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          重新開始
        </button>
        <button
          onClick={onBack}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            backgroundColor: '#95a5a6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          回首頁
        </button>
      </div>

      {/* 遊戲結束彈窗 */}
      {gameOver.gameOver && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '12px',
            textAlign: 'center',
            minWidth: '300px',
          }}>
            <h2 style={{ marginTop: 0, marginBottom: '20px' }}>
              {gameOver.winner === 'human' ? '🎉 你贏了！' : '😔 你輸了！'}
            </h2>
            <p style={{ marginBottom: '20px', fontSize: '16px' }}>
              {gameOver.winner === 'human' 
                ? 'AI 剩不到三顆棋子' 
                : '沒有可以走的地方'}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={handleRestart}
                style={{
                  padding: '10px 20px',
                  fontSize: '16px',
                  backgroundColor: '#4a90e2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                再來一局
              </button>
              <button
                onClick={onBack}
                style={{
                  padding: '10px 20px',
                  fontSize: '16px',
                  backgroundColor: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                回首頁
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameScreen;

