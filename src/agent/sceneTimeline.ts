/** SamScene <-> published CoPro editing contracts. No reducer or timeline UI is duplicated. */
import {
  createClip, createTrack, parseCoProProject, serializeCoProProject, validateCoProProject,
  type CoProProject, type CoProTrack,
} from '@inneranimalmedia/copro-project';
import { CoProEditorSession, type CoProCommand } from '@inneranimalmedia/copro-editor';
import { coproToStory, storyToCoPro, type SceneStory } from './sceneCoPro.ts';

export type SceneTimelineCue = {
  kind: 'scene-object' | 'audio' | 'video' | 'image';
  title: string;
  objectId?: string;
  animationIndex?: number;
  animationName?: string;
};
export const SCENE_BEATS_TRACK = 'samscene-beats';
export const SCENE_OBJECT_TRACK = 'samscene-objects';
export const SCENE_MEDIA_TRACK = 'samscene-media';
export const SCENE_AUDIO_TRACK = 'samscene-audio';
const TIMEBASE = 1_000_000;

function durationAtLeast(seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error('Timeline cue duration must be positive.');
  return Math.max(100_000, Math.round(seconds * TIMEBASE));
}

/** Owns all CoPro tracks; the existing SamScene Beat array remains the playable story. */
export class SceneTimelineSession {
  private editor: CoProEditorSession;
  constructor(story: SceneStory) { this.editor = new CoProEditorSession(storyToCoPro(story)); }
  get project(): CoProProject { return this.editor.project; }
  get story(): SceneStory { return coproToStory(this.editor.project); }
  get canUndo(): boolean { return this.editor.canUndo; }
  get canRedo(): boolean { return this.editor.canRedo; }
  get serialized(): string { return serializeCoProProject(this.project); }
  get isValid(): boolean { return validateCoProProject(this.project).ok; }

  execute(command: CoProCommand): void {
    if (command.type === 'clip.delete' && this.story.beats.length <= 1 &&
        this.project.tracks[0]?.clips.some(c => c.id === command.payload.clipId))
      throw new Error('SamScene needs at least one storyboard beat.');
    this.editor.execute(command);
  }
  undo(): void { this.editor.undo(); }
  redo(): void { this.editor.redo(); }

  addTrack(kind: CoProTrack['kind'] = 'overlay', name = 'Creative track'): string {
    const id = `samscene-${crypto.randomUUID()}`;
    this.execute({ type: 'track.insert', payload: { track: createTrack({ id, kind, name }) } });
    return id;
  }

  addCue(input: {
    kind: SceneTimelineCue['kind'];
    assetId: string;
    title: string;
    durationSec: number;
    startUs?: number;
    objectId?: string;
    animationIndex?: number;
    animationName?: string;
  }): string {
    const trackId = input.kind === 'scene-object' ? SCENE_OBJECT_TRACK :
      input.kind === 'audio' ? SCENE_AUDIO_TRACK : SCENE_MEDIA_TRACK;
    if (!this.project.tracks.some(t => t.id === trackId)) {
      const kind = input.kind === 'scene-object' ? 'overlay' : input.kind === 'audio' ? 'audio' : 'video';
      this.execute({ type: 'track.insert', payload: { track: createTrack({
        id: trackId,
        kind,
        name: input.kind === 'scene-object' ? '3D Objects / Animations' : input.kind === 'audio' ? 'Imported Audio' : 'Video / Images',
      }) } });
    }
    const id = `cue-${crypto.randomUUID()}`;
    const track = this.project.tracks.find(t => t.id === trackId)!;
    const startUs = input.startUs ?? Math.max(0, ...track.clips.map(c => c.startUs + c.durationUs));
    const cue: SceneTimelineCue = {
      kind: input.kind, title: input.title,
      ...(input.objectId ? { objectId: input.objectId } : {}),
      ...(input.animationIndex !== undefined ? { animationIndex: input.animationIndex } : {}),
      ...(input.animationName ? { animationName: input.animationName } : {}),
    };
    this.execute({ type: 'clip.insert', payload: { trackId, clip: createClip({
      id, assetId: input.assetId, startUs, durationUs: durationAtLeast(input.durationSec),
      metadata: { sourceKind: 'samscene-timeline-cue', sceneCue: cue, text: input.title },
    }) } });
    return id;
  }

  /** Update beats edited by existing SamScene controls without erasing imported tracks. */
  syncStory(story: SceneStory): void {
    const old = this.story;
    if (old.movieTitle === story.movieTitle && JSON.stringify(old.beats) === JSON.stringify(story.beats)) return;
    const revised = storyToCoPro(story);
    revised.tracks.push(...this.project.tracks.filter(track => track.id !== SCENE_BEATS_TRACK));
    this.editor = new CoProEditorSession(revised);
  }

  restore(serialized: string | undefined, story: SceneStory): void {
    if (!serialized) { this.editor = new CoProEditorSession(storyToCoPro(story)); return; }
    const restored = parseCoProProject(serialized);
    if (!restored.tracks.some(track => track.id === SCENE_BEATS_TRACK))
      throw new Error('Imported timeline does not contain the SamScene beat track.');
    this.editor = new CoProEditorSession(restored);
    this.syncStory(story);
  }
}
