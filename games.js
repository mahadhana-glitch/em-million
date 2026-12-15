// The games list. The portal builds the homepage from this file, and the game
// page loads /games/<id>/index.js on demand. To add a game: make the folder,
// then add one entry here (see README.md).
//
// Fields
//   id           folder name under /games, also used in the URL (#/play/<id>)
//   title        display name
//   category     one of `categories` below
//   description  one short line for the card
//   color        the game's neon color (cards, borders, glow)
//   highScore    true if the portal should save a best score for this game
//   scoreLabel   HUD label for the current score            (default 'SCORE')
//   scoreOrder   'desc' = higher is better, 'asc' = lower    (default 'desc')
//   scoreFormat  'number' or 'time' (seconds shown as m:ss)  (default 'number')
//   scorePad     zero-pad numbers to this many digits         (default 0)
//   variants     optional list of [key, label] pairs when a game keeps a
//                separate best per mode (e.g. difficulty)

export const categories = ['Arcade', 'Puzzle', 'Word', 'Board', 'Cards', 'Casual'];

export const games = [
  {
    id: 'fiver',
    title: 'Fiver',
    category: 'Word',
    description: 'Crack the hidden five-letter word in six tries. A new one every day.',
    color: '#ffd23f',
    highScore: true,
    scoreLabel: 'STREAK',
  },
  {
    id: 'chess',
    title: 'Chess',
    category: 'Board',
    description: 'Take on the house engine. Three levels, every rule included.',
    color: '#c792ff',
    highScore: false,
    scoreLabel: 'RECORD',
  },
  {
    id: 'snake',
    title: 'Snake',
    category: 'Arcade',
    description: 'Eat the dots, grow longer, never bite your own tail.',
    color: '#3dff8b',
    highScore: true,
    scorePad: 6,
  },
  {
    id: 'breakout',
    title: 'Breakout',
    category: 'Arcade',
    description: 'Bounce the ball, smash every brick, keep it off the floor.',
    color: '#ff4f8b',
    highScore: true,
    scorePad: 6,
  },
  {
    id: '2048',
    title: '2048',
    category: 'Puzzle',
    description: 'Slide and merge matching tiles until you build 2048.',
    color: '#ff9f1c',
    highScore: true,
    scorePad: 6,
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    category: 'Puzzle',
    description: 'Clear the field by logic alone. Flag every hidden mine.',
    color: '#39f3ff',
    highScore: true,
    scoreLabel: 'TIME',
    scoreOrder: 'asc',
    scoreFormat: 'time',
    variants: [['easy', 'EASY'], ['medium', 'MED'], ['hard', 'HARD']],
  },
  {
    id: 'memory',
    title: 'Memory Match',
    category: 'Casual',
    description: 'Flip two cards at a time and find all eight pairs.',
    color: '#ff6bf0',
    highScore: true,
    scoreLabel: 'MOVES',
    scoreOrder: 'asc',
  },
  {
    id: 'connect-four',
    title: 'Connect Four',
    category: 'Board',
    description: 'Drop discs and line up four before the computer does.',
    color: '#5b8cff',
    highScore: false,
    scoreLabel: 'RECORD',
  },
  {
    id: 'grouped',
    title: 'Grouped',
    category: 'Word',
    description: 'Sixteen words, four hidden groups. Find the links before you run out of guesses.',
    color: '#a3ff3d',
    highScore: true,
    scoreLabel: 'STREAK',
  },
  {
    id: 'wordtrail',
    title: 'Wordtrail',
    category: 'Word',
    description: 'Trace the hidden theme words through a board of letters. One trail runs edge to edge.',
    color: '#3db8ff',
    highScore: true,
    scoreLabel: 'STREAK',
  },
  {
    id: 'rockblast',
    title: 'Rockblast',
    category: 'Arcade',
    description: 'Spin, thrust and blast drifting space rocks into smaller and smaller bits.',
    color: '#dfe8ff',
    highScore: true,
    scorePad: 6,
  },
  {
    id: 'mole-bonk',
    title: 'Mole Bonk',
    category: 'Casual',
    description: 'Thirty seconds, nine holes. Bonk the moles, never the bombs.',
    color: '#e0a96d',
    highScore: true,
    scorePad: 4,
  },
  {
    id: 'tic-tac-toe',
    title: 'Tic-Tac-Toe',
    category: 'Board',
    description: 'Three in a row. Beat the computer on Easy, survive it on Hard, or play a friend.',
    color: '#ff5a3d',
    highScore: false,
    scoreLabel: 'RECORD',
  },
  {
    id: 'sliding-tiles',
    title: 'Sliding Tiles',
    category: 'Puzzle',
    description: 'Slide the numbered tiles back into order on a 3×3, 4×4 or 5×5 board.',
    color: '#8a7dff',
    highScore: true,
    scoreLabel: 'MOVES',
    scoreOrder: 'asc',
    variants: [['3', '3×3'], ['4', '4×4'], ['5', '5×5']],
  },
  {
    id: 'reaction',
    title: 'Reaction Test',
    category: 'Casual',
    description: 'Wait for green, then hit it. Five tries, average in milliseconds.',
    color: '#f0ff4f',
    highScore: true,
    scoreLabel: 'AVG MS',
    scoreOrder: 'asc',
  },
  {
    id: 'solitaire',
    title: 'Solitaire',
    category: 'Cards',
    description: 'Classic Klondike. Draw 1 or 3, build four suits from ace to king.',
    color: '#2ee6a6',
    highScore: true,
    scoreLabel: 'TIME',
    scoreOrder: 'asc',
    scoreFormat: 'time',
    variants: [['1', 'DRAW 1'], ['3', 'DRAW 3']],
  },
  {
    id: 'stackfall',
    title: 'Stackfall',
    category: 'Arcade',
    description: 'Turn and drop the falling blocks. Fill a row to clear it, and keep the stack low.',
    color: '#e45cff',
    highScore: true,
    scorePad: 6,
  },
  {
    id: 'checkers',
    title: 'Checkers',
    category: 'Board',
    description: 'Jump, capture and crown kings. Play the computer on Easy or Hard, or a friend.',
    color: '#ff7a59',
    highScore: false,
    scoreLabel: 'RECORD',
  },
];
