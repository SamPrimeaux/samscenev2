import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SceneCoProSession, coproToStory, storyToCoPro } from '../src/agent/sceneCoPro.ts';

const makeBeat = (id, durationSec = 4) => ({ id, title: `Beat ${id}`, script: `Speak ${id}`, ttsMode: 'single', voiceName: 'Kore', voiceStyle: 'Warm', cameraShot: 'hero', transitionType: 'glide', mood: 'studio', explodeAmount: 0, durationSec });
const source = () => ({ movieTitle: 'My Scene', beats: [makeBeat('a'), makeBeat('b', 5)], activeBeatIndex: 0 });

test('converts existing SamScene beats to validated CoPro clips and back', () => {
  const project = storyToCoPro(source());
  assert.equal(project.schema, 'copro.project.v1');
  assert.deepEqual(project.tracks[0].clips.map(c => c.startUs), [0, 4_000_000]);
  assert.deepEqual(coproToStory(project).beats.map(b => b.durationSec), [4, 5]);
});

test('CoPro trim actually changes the projected SamScene beat and undo restores it', () => {
  const session = new SceneCoProSession(source());
  session.execute({ type: 'clip.trim', payload: { clipId: 'a', durationUs: 2_500_000 } });
  assert.equal(session.story.beats[0].durationSec, 2.5);
  session.undo();
  assert.equal(session.story.beats[0].durationSec, 4);
  session.redo();
  assert.equal(session.story.beats[0].durationSec, 2.5);
});

test('split produces independently editable storyboard beats', () => {
  const session = new SceneCoProSession(source());
  session.execute({ type: 'clip.split', payload: { clipId: 'a', atUs: 2_000_000, rightClipId: 'a-2' } });
  assert.deepEqual(session.story.beats.map(b => b.id), ['a', 'a-2', 'b']);
  assert.deepEqual(session.story.beats.map(b => b.durationSec), [2, 2, 5]);
  session.execute({ type: 'clip.set_text', payload: { clipId: 'a-2', text: 'A new line' } });
  assert.equal(session.story.beats[1].script, 'A new line');
  assert.equal(session.story.beats[0].script, 'Speak a');
});

test('CoPro lock checks prevent mutations and preserves the original story', () => {
  const session = new SceneCoProSession(source());
  session.execute({ type: 'track.set_state', payload: { trackId: 'samscene-beats', locked: true } });
  assert.throws(() => session.execute({ type: 'clip.trim', payload: { clipId: 'a', durationUs: 1_000_000 } }), /copro_track_locked/);
  assert.equal(session.story.beats[0].durationSec, 4);
});

test('cannot delete the last storyboard beat', () => {
  const session = new SceneCoProSession({ ...source(), beats: [makeBeat('one')] });
  assert.throws(() => session.execute({ type: 'clip.delete', payload: { clipId: 'one' } }), /at least one/);
});
