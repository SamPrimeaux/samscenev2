import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSceneCommand } from '../src/agent/sceneCommands.ts';

test('scene contextual command maps to an existing transform handler payload', () => {
 assert.deepEqual(parseSceneCommand('x to 2.5'), { x: 2.5 });
 assert.deepEqual(parseSceneCommand('rotate 45 degrees'), { rotationYDeg: 45 });
 assert.deepEqual(parseSceneCommand('scale to 1.5'), { scale: 1.5 });
 assert.deepEqual(parseSceneCommand('hide this object'), { visible: false });
 assert.deepEqual(parseSceneCommand('unhide'), { visible: true });
});
test('unsafe or unrecognized text never becomes a scene mutation', () => {
 assert.equal(parseSceneCommand('scale to 500'), null);
 assert.equal(parseSceneCommand('x to Infinity'), null);
 assert.equal(parseSceneCommand('delete all projects'), null);
 assert.equal(parseSceneCommand('render a movie'), null);
});
