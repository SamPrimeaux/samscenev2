import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SceneTimelineSession, SCENE_OBJECT_TRACK, SCENE_AUDIO_TRACK } from '../src/agent/sceneTimeline.ts';
const beat = id => ({ id, title: `Scene ${id}`, script:'Intro', ttsMode:'single', voiceName:'Kore', voiceStyle:'', cameraShot:'hero',transitionType:'glide',mood:'studio',explodeAmount:0,durationSec:4 });
const story = () => ({ movieTitle:'Demo',beats:[beat('one'),beat('two')],activeBeatIndex:0 });
test('adds real editable 3D object cues and tracks with CoPro commands',()=>{
  const session = new SceneTimelineSession(story());
  const id=session.addCue({kind:'scene-object',assetId:'glb-model-1',objectId:'placed-1',title:'Walk cycle',animationIndex:1,animationName:'Walk',durationSec:3});
  const track=session.project.tracks.find(x=>x.id===SCENE_OBJECT_TRACK);
  assert.equal(track.clips[0].id,id);
  assert.deepEqual(track.clips[0].metadata.sceneCue,{kind:'scene-object',objectId:'placed-1',title:'Walk cycle',animationIndex:1,animationName:'Walk'});
  session.execute({type:'clip.move',payload:{clipId:id,startUs:2_000_000}});
  assert.equal(session.project.tracks.find(x=>x.id===SCENE_OBJECT_TRACK).clips[0].startUs,2_000_000);
  session.undo();
  assert.equal(session.project.tracks.find(x=>x.id===SCENE_OBJECT_TRACK).clips[0].startUs,0);
});
test('audio track survives song and storyboard edits, serialization and restore',()=>{
  const session = new SceneTimelineSession(story());
  session.addCue({kind:'audio',assetId:'voice.wav',title:'Voice',durationSec:8});
  const revised = {...story(),beats:[beat('one'),{...beat('two'),durationSec:6}]};
  session.syncStory(revised);
  assert.equal(session.story.beats[1].durationSec,6);
  assert.equal(session.project.tracks.find(x=>x.id===SCENE_AUDIO_TRACK)?.clips[0].assetId,'voice.wav');
  const copy = new SceneTimelineSession(story());
  copy.restore(session.serialized,revised);
  assert.equal(copy.project.tracks.find(x=>x.id===SCENE_AUDIO_TRACK)?.clips[0].assetId,'voice.wav');
  assert.ok(copy.isValid);
});
test('prevents deletion of last scene beat but allows deleting extras',()=>{
  const session=new SceneTimelineSession({...story(),beats:[beat('only')]});
  const id=session.addCue({kind:'video',assetId:'media-1',title:'Demo movie',durationSec:4});
  session.execute({type:'clip.delete',payload:{clipId:id}});
  assert.throws(()=>session.execute({type:'clip.delete',payload:{clipId:'only'}}),/at least one/);
});
