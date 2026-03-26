const SIZE = 15;
let boardState = [];
let currentPlayer = 1; // 1代表黑子，2代表白子
let isGameActive = false;

const boardEl = document.getElementById('board');
const statusText = document.getElementById('status-text');
const turnDot = document.getElementById('turn-dot');
const restartBtn = document.getElementById('restart-btn');

function initGame() {
    // 建立 15x15 的二維陣列代表遊戲狀態 (0:空, 1:黑, 2:白)
    boardState = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    currentPlayer = 1;
    isGameActive = true;
    
    // 清空棋盤與設定初始狀態
    boardEl.innerHTML = '';
    boardEl.className = 'turn-black';
    
    // 生成棋盤格子
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell empty';
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // 標示天元和星位 (五子棋/圍棋標準 15x15 棋盤五個點)
            const isStar = (r === 3 && c === 3) || (r === 3 && c === 11) || 
                           (r === 11 && c === 3) || (r === 11 && c === 11) || 
                           (r === 7 && c === 7);
            
            if (isStar) {
                const star = document.createElement('div');
                star.className = 'star-point';
                cell.appendChild(star);
            }
            
            // 懸浮時的提示子
            const hoverPiece = document.createElement('div');
            hoverPiece.className = 'hover-piece';
            cell.appendChild(hoverPiece);
            
            // 點擊事件
            cell.addEventListener('click', () => handleCellClick(r, c));
            boardEl.appendChild(cell);
        }
    }
    
    updateStatusUI();
}

function handleCellClick(r, c) {
    // 如果遊戲已結束或是該位置已有棋子，則無效
    if (!isGameActive || boardState[r][c] !== 0) return;
    
    // 更新狀態
    boardState[r][c] = currentPlayer;
    
    // 更新 UI
    // 使用 dataset 的選取器找到對應格子
    const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
    cell.classList.remove('empty');
    
    // 移除懸浮提示子
    const hover = cell.querySelector('.hover-piece');
    if (hover) hover.remove();
    
    // 加入真實棋子
    const piece = document.createElement('div');
    piece.className = `piece ${currentPlayer === 1 ? 'black' : 'white'}`;
    cell.appendChild(piece);
    
    // 檢查是否獲勝
    const winPath = checkWin(r, c, currentPlayer);
    
    if (winPath) {
        isGameActive = false;
        boardEl.className = '';
        highlightWin(winPath);
        updateStatusUI(true, false);
    } else if (checkDraw()) {
        isGameActive = false;
        boardEl.className = '';
        updateStatusUI(false, true);
    } else {
        // 切換玩家
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        boardEl.className = currentPlayer === 1 ? 'turn-black' : 'turn-white';
        updateStatusUI(false, false);
    }
}

function updateStatusUI(isWin, isDraw) {
    if (isWin) {
        const winnerName = currentPlayer === 1 ? '黑子' : '白子';
        statusText.textContent = `${winnerName} 獲勝！`;
        statusText.style.color = '#FFD700'; // 金色勝利強調色
        statusText.style.fontWeight = '900';
        turnDot.style.display = 'block';
        turnDot.className = `dot ${currentPlayer === 1 ? 'black-dot' : 'white-dot'}`;
    } else if (isDraw) {
        statusText.textContent = '平局！棋盤已滿';
        statusText.style.color = 'var(--text-color)';
        statusText.style.fontWeight = '700';
        turnDot.style.display = 'none';
    } else {
        const turnName = currentPlayer === 1 ? '黑子回合' : '白子回合';
        statusText.textContent = turnName;
        statusText.style.color = 'var(--text-color)';
        statusText.style.fontWeight = '700';
        turnDot.style.display = 'block';
        turnDot.className = `dot ${currentPlayer === 1 ? 'black-dot' : 'white-dot'}`;
    }
}

function highlightWin(path) {
    path.forEach(([r, c]) => {
        const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
        const piece = cell.querySelector('.piece');
        if (piece) {
            piece.classList.add('winning-piece');
        }
    });
}

function checkWin(row, col, player) {
    // 檢查四個方向: 水平、垂直、左上到右下、右上到左下
    const directions = [
        [0, 1],   // 水平
        [1, 0],   // 垂直
        [1, 1],   // 右下
        [1, -1]   // 左下
    ];
    
    for (let [dx, dy] of directions) {
        let count = 1;
        let path = [[row, col]];
        
        // 正向檢查
        let r = row + dx;
        let c = col + dy;
        while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && boardState[r][c] === player) {
            count++;
            path.push([r, c]);
            r += dx;
            c += dy;
        }
        
        // 反向檢查
        r = row - dx;
        c = col - dy;
        while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && boardState[r][c] === player) {
            count++;
            path.push([r, c]);
            r -= dx;
            c -= dy;
        }
        
        // 如果連線大於等於5顆，判定獲勝
        if (count >= 5) {
            return path;
        }
    }
    
    return null;
}

function checkDraw() {
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (boardState[r][c] === 0) return false;
        }
    }
    return true;
}

// 綁定重新開始事件
restartBtn.addEventListener('click', initGame);

// 網頁載入後啟動遊戲
document.addEventListener('DOMContentLoaded', initGame);
