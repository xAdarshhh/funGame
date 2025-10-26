document.addEventListener('DOMContentLoaded', () => {
    let turnAudio = new Audio("https://actions.google.com/sounds/v1/notifications/quick_notice.ogg");
    let gameoverAudio = new Audio("https://actions.google.com/sounds/v1/cartoon/magic_chime.ogg");

    let turn = "X";
    let isGameOver = false;
    let gameMode = 'pvp';

    const winnerGifs = [
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3N2eGU2bWV1ajJkMnlzbXNkaW4yYjF2a2d2NWdxN2E1ZGp6ZWVrdyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/tsX3YMWYzDPjAARfeg/giphy.gif",
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExd2Z0a3FubWJpdGh0cW0xYWFzN2Q5MnYxbjNqM3JtbWozMndtdzE5ayZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3oz8xAFtqoGgAbY7MA/giphy.gif",
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM2F3OXl2cG5uYmx6NmFocjZpcXFmOTNzdHZnZnhucHg5dHp2amVncCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/a0h7sAqON67nO/giphy.gif"
    ];

    let player1Name = "Player X";
    let player2Name = "Player O";
    let scores = { "X": 0, "O": 0 };

    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6],
        [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]
    ];
    
    const p1Input = document.getElementById('player1');
    const p2Input = document.getElementById('player2');
    const p1NameDisplay = document.getElementById('p1-name');
    const p2NameDisplay = document.getElementById('p2-name');
    const p1ScoreDisplay = document.getElementById('p1-score');
    const p2ScoreDisplay = document.getElementById('p2-score');
    const p1Status = document.getElementById('p1-status');
    const p2Status = document.getElementById('p2-status');
    const pvpButton = document.getElementById('pvpButton');
    const pvcButton = document.getElementById('pvcButton');
    const gameContainer = document.querySelector('.container');
    const winnerImg = document.querySelector('.imgbox img');

    const changeTurn = () => { return turn === "X" ? "O" : "X"; };

    const updateTurnDisplay = () => {
        if (!isGameOver) {
            let currentPlayerName = turn === "X" ? player1Name : (gameMode === 'pvc' ? 'Bot' : player2Name);
            document.querySelector('.info').innerText = `Turn for ${currentPlayerName}`;
        }
    };
    
    const findBestMove = () => {
        let boxtexts = Array.from(document.getElementsByClassName('boxtext')).map(box => box.innerText);

        // 1. Check for a winning move for the bot ('O')
        for (let condition of winConditions) {
            const [a, b, c] = condition;
            if (boxtexts[a] === 'O' && boxtexts[b] === 'O' && boxtexts[c] === '') return c;
            if (boxtexts[a] === 'O' && boxtexts[c] === 'O' && boxtexts[b] === '') return b;
            if (boxtexts[b] === 'O' && boxtexts[c] === 'O' && boxtexts[a] === '') return a;
        }

        // 2. Check to block the player's ('X') winning move
        for (let condition of winConditions) {
            const [a, b, c] = condition;
            if (boxtexts[a] === 'X' && boxtexts[b] === 'X' && boxtexts[c] === '') return c;
            if (boxtexts[a] === 'X' && boxtexts[c] === 'X' && boxtexts[b] === '') return b;
            if (boxtexts[b] === 'X' && boxtexts[c] === 'X' && boxtexts[a] === '') return a;
        }

        // 3. Take the center if available
        if (boxtexts[4] === '') return 4;

        // 4. Take one of the corners
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(index => boxtexts[index] === '');
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // 5. Take any available side
        const sides = [1, 3, 5, 7];
        const availableSides = sides.filter(index => boxtexts[index] === '');
        if (availableSides.length > 0) {
            return availableSides[Math.floor(Math.random() * availableSides.length)];
        }
        
        return null; // Should not be reached if there are empty cells
    };

    const botMove = () => {
        gameContainer.classList.add('board-locked');
        setTimeout(() => {
            const bestMove = findBestMove();
            if (bestMove !== null) {
                document.getElementsByClassName('box')[bestMove].click();
            }
            gameContainer.classList.remove('board-locked');
        }, 800);
    };

    const updateLeaderboard = () => {
        p1ScoreDisplay.innerText = scores["X"];
        p2ScoreDisplay.innerText = scores["O"];
        p1Status.innerText = '';
        p2Status.innerText = '';

        if (scores["X"] > scores["O"]) {
            p1Status.innerText = '👑';
            p2Status.innerText = '😢';
        } else if (scores["O"] > scores["X"]) {
            p2Status.innerText = '👑';
            p1Status.innerText = '😢';
        }
    };

    const checkWin = () => {
        let boxtexts = document.getElementsByClassName('boxtext');
        winConditions.forEach((e, i) => {
            if ((boxtexts[e[0]].innerText === boxtexts[e[1]].innerText) && (boxtexts[e[2]].innerText === boxtexts[e[1]].innerText) && (boxtexts[e[0]].innerText !== "")) {
                let winner = boxtexts[e[0]].innerText;
                let winnerName = winner === "X" ? player1Name : (gameMode === 'pvc' ? 'Bot' : player2Name);
                document.querySelector('.info').innerText = `${winnerName} Won!`;
                isGameOver = true;
                scores[winner]++;
                gameoverAudio.play();
                updateLeaderboard();
                document.querySelector('.imgbox').classList.add('show');
                
                const lineTransforms = [[5, 5, 0], [5, 15, 0], [5, 25, 0], [-5, 15, 90], [5, 15, 90], [15, 15, 90], [5, 15, 45], [5, 15, 135]];
                const [x, y, rot] = lineTransforms[i];
                document.querySelector('.line').style.transform = `translate(${x}vw, ${y}vw) rotate(${rot}deg)`;
                document.querySelector('.line').style.width = "20vw";
            }
        });
    };
    
    const checkDraw = () => {
        let filledBoxes = 0;
        Array.from(document.getElementsByClassName('boxtext')).forEach(e => { if (e.innerText !== '') filledBoxes++; });
        if (filledBoxes === 9 && !isGameOver) {
            document.querySelector('.info').innerText = "It's a Draw!";
            isGameOver = true;
        }
    };

    const resetGame = () => {
        Array.from(document.getElementsByClassName('boxtext')).forEach(e => { e.innerText = ""; });
        turn = "X";
        isGameOver = false;
        document.querySelector('.imgbox').classList.remove('show');
        document.querySelector('.line').style.width = "0";
        winnerImg.src = winnerGifs[Math.floor(Math.random() * winnerGifs.length)];
        updateTurnDisplay();
    };

    p1Input.addEventListener('change', (e) => {
        player1Name = e.target.value || "Player X";
        p1NameDisplay.innerText = player1Name;
        updateTurnDisplay();
    });

    p2Input.addEventListener('change', (e) => {
        player2Name = e.target.value || "Player O";
        p2NameDisplay.innerText = player2Name;
        updateTurnDisplay();
    });

    pvpButton.addEventListener('click', () => {
        gameMode = 'pvp';
        pvcButton.classList.remove('active-mode');
        pvpButton.classList.add('active-mode');
        p2NameDisplay.innerText = player2Name;
        p2Input.style.display = 'inline-block';
        scores = { "X": 0, "O": 0 };
        updateLeaderboard();
        resetGame();
    });

    pvcButton.addEventListener('click', () => {
        gameMode = 'pvc';
        pvpButton.classList.remove('active-mode');
        pvcButton.classList.add('active-mode');
        p2NameDisplay.innerText = "Bot";
        p2Input.style.display = 'none';
        scores = { "X": 0, "O": 0 };
        updateLeaderboard();
        resetGame();
    });

    document.getElementById('reset').addEventListener('click', () => {
        scores = { "X": 0, "O": 0 };
        updateLeaderboard();
        resetGame();
    });

    Array.from(document.getElementsByClassName("box")).forEach(element => {
        element.addEventListener('click', () => {
            let boxtext = element.querySelector('.boxtext');
            if (boxtext.innerText === '' && !isGameOver) {
                boxtext.innerText = turn;
                let clickSound = turnAudio.cloneNode();
                clickSound.play().catch(e => console.error("Sound play failed:", e));
                checkWin();
                if (!isGameOver) checkDraw();
                if (!isGameOver) {
                    turn = changeTurn();
                    updateTurnDisplay();
                    if (gameMode === 'pvc' && turn === 'O') {
                        botMove();
                    }
                }
            }
        });
    });

    updateLeaderboard();
    updateTurnDisplay();
});