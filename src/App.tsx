import { useState } from 'react';
import HomeScreen from './components/HomeScreen';
import GameScreen from './components/GameScreen';

type Screen = 'home' | 'game';

const App = () => {
  const [screen, setScreen] = useState<Screen>('home');

  return (
    <div className="app">
      {screen === 'home' ? (
        <HomeScreen onStartGame={() => setScreen('game')} />
      ) : (
        <GameScreen onBack={() => setScreen('home')} />
      )}
    </div>
  );
};

export default App;

