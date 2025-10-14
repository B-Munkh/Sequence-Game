import React from 'react';
import { BOARD_SIZE } from '../../../shared/board'; 
import BoardSquare from './BoardSquare';

// Receives board data and click handler from GameView
function Board({ boardState, onBoardClick }) { 
    
    // Defines the CSS Grid structure based on the constant board size
    const boardStyle = {
        display: 'grid',
        gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
        gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
    };

    return(
        <div className="board" style={boardStyle}>
        {boardState.flat().map((square) => (
            <BoardSquare
                key = {`${square.x}-${square.y}`} 
                squareData={square} 
                onSquareClick={onBoardClick} 
            />
        ))}
        </div>
    );
}

export default Board;