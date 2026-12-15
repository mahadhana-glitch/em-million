// Small text helpers shared by the word games (kept apart from the prompt
// bank so the games can draw before the bank has loaded).

/** "ice cream" -> "Ice Cream" (for boards and results). */
export const display = (answer) => answer.replace(/\b[a-z]/g, (c) => c.toUpperCase());
