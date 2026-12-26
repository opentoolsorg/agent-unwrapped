import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyTask, recordTool, startTurn, summarizeTasks } from '../packages/collectors/src/tasks.mjs';

function turnWith(...tools) {
  const turn = startTurn();
  for (const [name, input = {}] of tools) recordTool(turn, name, input);
  return turn;
}

const edit = ['Edit', { file_path: 'a.js' }];

test('the first keyword decides the task, then the tools', () => {
  assert.equal(classifyTask('add error handling', startTurn()), 'building');
  assert.equal(classifyTask('fix the build', startTurn()), 'fixing');
  assert.equal(classifyTask('continue', turnWith(edit)), 'building');
  assert.equal(classifyTask('continue', turnWith(['Read'])), 'exploring');
  assert.equal(classifyTask('hello', startTurn()), 'talking');
  assert.equal(classifyTask('fix it', turnWith(['ExitPlanMode'])), 'planning');
});

test('an edit after a check is a redo, but an edit after a lookup is not', () => {
  const redo = turnWith(edit, ['Bash', { command: 'npm test' }], edit);
  const lookup = turnWith(edit, ['Bash', { command: 'git diff' }], edit);
  const prompts = [redo, ...Array(9).fill(lookup)].map((turn) => ({ text: 'fix it', turn }));
  assert.equal(summarizeTasks(prompts).firstTryRate, 0.9);
  assert.equal(summarizeTasks(prompts.slice(0, 9)).firstTryRate, null);
});
