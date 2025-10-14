export const BOARD_SIZE = 10;
export const FREE_SPACE = 'FREE'; 

// Defines the fixed 10x10 layout of the Sequence board using Rank+SuitCode
export const BOARD_LAYOUT = [
    ['FREE', '6D', '7D', '8D', '9D', '10D', 'QD', 'KD', 'AD', 'FREE'],
    ['5D', '3H', '2H', '2S', '3S', '4S', '5S', '6S', '7S', 'AC'],
    ['4D', '4H', 'KD', 'AD', 'AC', 'KC', 'QC', '10C', '8S', 'KC'],
    ['3D', '5H', 'QD', 'QH', '10H', '9H', '8H', '9C', '9S', 'QC'],
    ['2D', '6H', '10D', 'KH', '3H', '2H', '7H', '8C', '10S', '10C'],
    ['AS', '7H', '9D', 'AH', '4H', '5H', '6H', '7C', 'QS', '9C'],
    ['KS', '8H', '8D', '2C', '3C', '4C', '5C', '6C', 'KS', '8C'],
    ['QS', '9H', '7D', '6D', '5D', '4D', '3D', '2D', 'AS', '7C'],
    ['10S', '10H', 'QH', 'KH', 'AH', '2C', '3C', '4C', '5C', '6C'],
    ['FREE', '9S', '8S', '7S', '6S', '5S', '4S', '3S', '2S', 'FREE']
];

/** * Creates the initial, mutable board state based on the fixed layout.
 * @returns {Array<Array<{card: string, token: 'red' | 'blue' | null, x: number, y: number}>>}
 */
export function initializeBoard(){
    const board = [];
    for (let x = 0; x < BOARD_SIZE; x++){
        board[x] = [];
        for (let y = 0; y < BOARD_SIZE; y++){
            board[x][y] = {
                card: BOARD_LAYOUT[x][y], 
                token: null,              
                x,                        
                y                         
            }
        }
    }
    return board;
}