// Test-only prompts. They exist in the database (so tests can send real
// answers) but are never scheduled, so test runs never touch real counts.
// The hourly clean-up deletes their answers after a day.
const words = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima', 'mike', 'november', 'oscar', 'papa', 'quebec', 'romeo', 'sierra', 'tango', 'uniform', 'victor', 'whiskey', 'xray', 'yankee', 'zulu'];
export const TEST_RAW = Array.from({ length: 22 }, (_, i) => {
  const id = `test-${String(i + 1).padStart(2, '0')}`;
  return `#${id} Name a test word (${i + 1}).\ntop: ${words.slice(0, 10).join(', ')}\nok: ${words.join(', ')}`;
}).join('\n\n');
