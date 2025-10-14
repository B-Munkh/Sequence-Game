import React, { useEffect, useState } from 'react';
import { socket } from './socket'; 
import GameView from './components/GameView'; 

function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [gameState, setGameState] = useState(null); 
  const [myTeam, setMyTeam] = useState(null); 
  const [moveError, setMoveError] = useState(null); 

  useEffect(() => {
    // --- Connection/Disconnection Handlers ---
    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('join_game'); // Immediately request to join the 1v1 game upon connection
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      // Clear game state upon disconnection
      setGameState(null); 
      setMyTeam(null);
    });

    // --- Game Logic Handlers ---
    // Receives initial assignment (team and initial game state)
    socket.on('player_assigned', (data) => {
      setMyTeam(data.team);
      setGameState(data.gameState);
    });

    // Receives any real-time update to the game state (after a token placement, turn change, etc.)
    socket.on('game_state_update', (newGameState) => {
      setGameState(newGameState);
      setMoveError(null); // Clear any previous move error on a successful update
    });

    // Receives specific error feedback from the server's move validation
    socket.on('move_error', (message) => {
        setMoveError(message);
    });

    // Handles the final game over event
    socket.on('game_over', (data) => {
        setGameState(data.gameState);
        alert(`Game Over! Winner: ${data.winner}`);
    });

    // Handles attempts to join when the 1v1 game is full
    socket.on('game_full', (message) => {
      alert(message);
      socket.disconnect(); 
    });

    // --- Initiate Connection ---
    socket.connect();

    // Cleanup function: Removes all event listeners and disconnects the socket when the component unmounts
    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('player_assigned');
      socket.off('game_state_update');
      socket.off('game_full');
      socket.off('move_error');
      socket.off('game_over'); 
      socket.disconnect();
    };
  }, []); 

  // --- Conditional Rendering for Stable UI ---

  const currentStatus = gameState ? gameState.status : 'Loading...';

  // 1. Show connection status if socket is not connected
  if (!isConnected) {
    return (
      <div>
        <h1>1v1 Sequence Game</h1>
        <p>Status: Connecting to Server... 📡</p>
      </div>
    );
  }

  // 2. Show waiting message if connected but game is in WAITING status (waiting for opponent)
  if (!gameState || currentStatus === 'WAITING') {
    return (
      <div>
        <h1>1v1 Sequence Game</h1>
        <p>Status: Connected, but waiting for opponent... ⌛</p>
        <p>Your ID: {socket.id}</p>
      </div>
    );
  }

  // 3. Render the Game View once the game state is fully initialized and in play
  return (
    <div className="app-container">
        <GameView 
            gameState={gameState} 
            myTeam={myTeam}       
            playerId={socket.id}  
            moveError={moveError} 
        />
    </div>
  );
}

export default App;