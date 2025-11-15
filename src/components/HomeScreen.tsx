interface HomeScreenProps {
  onStartGame: () => void;
}

const HomeScreen = ({ onStartGame }: HomeScreenProps) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '20px',
    }}>
      <h1 style={{
        fontSize: '48px',
        marginBottom: '20px',
        color: '#2c3e50',
        textAlign: 'center',
      }}>
        九子直棋
      </h1>
      <p style={{
        fontSize: '24px',
        marginBottom: '40px',
        color: '#7f8c8d',
        textAlign: 'center',
      }}>
        Nine Men's Morris
      </p>
      
      <button
        onClick={onStartGame}
        style={{
          padding: '15px 40px',
          fontSize: '20px',
          fontWeight: 'bold',
          backgroundColor: '#4a90e2',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#357abd';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#4a90e2';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        開始與 AI 對戰
      </button>
      
      <div style={{
        marginTop: '40px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '8px',
        maxWidth: '600px',
        fontSize: '14px',
        color: '#555',
        lineHeight: '1.6',
      }}>
        <h3 style={{ marginTop: 0, color: '#2c3e50' }}>遊戲規則</h3>
        <ul style={{ textAlign: 'left', paddingLeft: '20px' }}>
          <li>雙方各有 9 顆棋子，輪流下子</li>
          <li>連成三子一線（mill）可以吃掉對方一顆棋子</li>
          <li>當棋子都下完後，可以移動棋子到相鄰位置</li>
          <li>當只剩 3 顆棋子時，可以跳到任意空位</li>
          <li>讓對方剩不到 3 顆或無法移動就獲勝</li>
        </ul>
      </div>
    </div>
  );
};

export default HomeScreen;

