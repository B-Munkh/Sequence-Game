import React from 'react';

function BoardSquare({ squareData, onSquareClick }) {
    const { card, x, y, token } = squareData; 

    return (
        <div 
            className={`square ${token ? `token-${token}` : ''}`} 
            onClick={() => onSquareClick(x, y)} 
        >
            <p className="card-code">{card}</p>
            {token && <div className={`token-indicator token-${token}`}>{token}</div>}
        </div>
    );
}

export default BoardSquare;