#!/usr/bin/env node

const readline = require('readline');

// Game configuration
const WIDTH = 40;
const HEIGHT = 20;
const INITIAL_SPEED = 150;

// Game state
let snake = [{ x: 10, y: 10 }];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = spawnFood();
let gameOver = false;
let score = 0;

// Setup terminal
readline.emitKeypressEvents(process.stdin);
if (process.stdin.isTTY) {
  process.stdin.setRawMode(true);
}

// Handle keyboard input
process.stdin.on('keypress', (str, key) => {
  if (key.ctrl && key.name === 'c') {
    cleanup();
    process.exit();
  }

  // Prevent reversing direction
  if (key.name === 'up' && direction.y === 0) {
    nextDirection = { x: 0, y: -1 };
  } else if (key.name === 'down' && direction.y === 0) {
    nextDirection = { x: 0, y: 1 };
  } else if (key.name === 'left' && direction.x === 0) {
    nextDirection = { x: -1, y: 0 };
  } else if (key.name === 'right' && direction.x === 0) {
    nextDirection = { x: 1, y: 0 };
  }
});

function spawnFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * WIDTH),
      y: Math.floor(Math.random() * HEIGHT)
    };
  } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
  return newFood;
}

function update() {
  if (gameOver) return;

  direction = nextDirection;

  // Calculate new head position
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Check wall collision
  if (head.x < 0 || head.x >= WIDTH || head.y < 0 || head.y >= HEIGHT) {
    endGame();
    return;
  }

  // Check self collision
  if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    endGame();
    return;
  }

  // Add new head
  snake.unshift(head);

  // Check if food eaten
  if (head.x === food.x && head.y === food.y) {
    score++;
    food = spawnFood();
  } else {
    // Remove tail if no food eaten
    snake.pop();
  }
}

function draw() {
  console.clear();

  // Create empty board
  const board = Array(HEIGHT).fill(null).map(() => Array(WIDTH).fill(' '));

  // Place snake
  snake.forEach((segment, index) => {
    if (index === 0) {
      board[segment.y][segment.x] = '●'; // Head
    } else {
      board[segment.y][segment.x] = '○'; // Body
    }
  });

  // Place food
  board[food.y][food.x] = '★';

  // Draw borders and board
  console.log('┌' + '─'.repeat(WIDTH) + '┐');
  board.forEach(row => {
    console.log('│' + row.join('') + '│');
  });
  console.log('└' + '─'.repeat(WIDTH) + '┘');
  console.log(`Score: ${score} | Use arrow keys to move | Ctrl+C to quit`);

  if (gameOver) {
    console.log('\n💀 GAME OVER! Final Score:', score);
    console.log('Press Ctrl+C to exit');
  }
}

function endGame() {
  gameOver = true;
  draw();
}

function cleanup() {
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
  }
  console.clear();
}

// Game loop
function gameLoop() {
  update();
  draw();
  if (!gameOver) {
    setTimeout(gameLoop, INITIAL_SPEED);
  }
}

// Start game
console.clear();
console.log('Starting Snake Game...\n');
setTimeout(gameLoop, 1000);
