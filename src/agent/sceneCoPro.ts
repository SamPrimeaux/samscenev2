/** CoPro's real command engine is the timeline owner; SamScene keeps its scene/voice beats. */
import {
  createClip,
  createCoProProject,
  createTrack,
  serializeCoProProject,
  validateCoProProject,
  type CoProClip,
  type CoProProject,
} from '@inneranimalmedia/copro-project';
import { CoProEditorSession, type CoProCommand } from '@inneranimalmedia/copro-editor';
import type { MovieBeat } from '../types.ts';

export interface SceneStory { movieTitle: string; beats: MovieBeat[]; activeBeatIndex: number }
const TO_MICROS = 1_000_000;
const DEFAULT_DURATION = 4;
const clampDuration = (seconds: number) => Math.max(0.1, Math.round(seconds * 100) / 100);

export function storyToCoPro(story: SceneStory): CoProProject {
  const project = createCoProProject({
    id: 'samscene-storyboard',
    title: story.movieTitle || 'SamScene Storyboard',
    width: 1920,
    height: 1080,
    frameRate: 30,
  });
  const track = createTrack({ id: 'samscene-beats', kind: 'video', name: 'SamScene storyboard' });
  let startUs = 0;
  const seen = new Set<string>();
  for (const [index, beat] of story.beats.entries()) {
    const id = beat.id || `beat-${index + 1}`;
    if (seen.has(id)) throw new Error(`Duplicate storyboard beat ID: ${id}`);
    seen.add(id);
    const durationUs = Math.round(clampDuration(beat.durationSec || DEFAULT_DURATION) * TO_MICROS);
    track.clips.push(createClip({
      id,
      // A storyboard beat is a virtual clip, not a fabricated playable media asset.
      assetId: beat.audioAssetId || `samscene:beat:${id}`,
      startUs,
      durationUs,
      muted: Boolean(beat.muted),
      metadata: { samsceneBeat: { ...beat }, sourceKind: 'samscene-storyboard', text: beat.script },
    }));
    startUs += durationUs;
  }
  project.tracks.push(track);
  const validation = validateCoProProject(project);
  if (!validation.ok) throw new Error(`Invalid CoPro storyboard: ${validation.errors.join(', ')}`);
  return project;
}

export function coproToStory(project: CoProProject): SceneStory {
  const validation = validateCoProProject(project);
  if (!validation.ok) throw new Error(`Invalid CoPro project: ${validation.errors.join(', ')}`);
  const clips: CoProClip[] = project.tracks.flatMap(track => track.clips)
    .filter(clip => clip.metadata?.sourceKind === 'samscene-storyboard')
    .sort((a, b) => a.startUs - b.startUs || a.layer - b.layer);
  const beats = clips.map((clip, index) => {
    const beat = clip.metadata.samsceneBeat as MovieBeat | undefined;
    if (!beat) throw new Error(`CoPro clip ${clip.id} has no SamScene beat`);
    const isDerived = clip.id !== beat.id;
    return {
      ...beat,
      id: clip.id,
      title: isDerived ? `${beat.title} ${index + 1}` : beat.title,
      script: typeof clip.metadata.text === 'string' ? clip.metadata.text : beat.script,
      muted: clip.muted,
      durationSec: clampDuration(clip.durationUs / TO_MICROS),
    } satisfies MovieBeat;
  });
  return { movieTitle: project.title, beats, activeBeatIndex: 0 };
}

export class SceneCoProSession {
  private editor: CoProEditorSession;
  constructor(story: SceneStory) { this.editor = new CoProEditorSession(storyToCoPro(story)); }
  get project(): CoProProject { return this.editor.project; }
  get story(): SceneStory { return coproToStory(this.editor.project); }
  get canUndo(): boolean { return this.editor.canUndo; }
  get canRedo(): boolean { return this.editor.canRedo; }
  get serialized(): string { return serializeCoProProject(this.editor.project); }
  execute(command: CoProCommand): SceneStory {
    if (command.type === 'clip.delete' && this.story.beats.length <= 1)
      throw new Error('SamScene requires at least one storyboard beat.');
    this.editor.execute(command);
    return this.story;
  }
  undo(): SceneStory { this.editor.undo(); return this.story; }
  redo(): SceneStory { this.editor.redo(); return this.story; }
  reset(story: SceneStory): void { this.editor = new CoProEditorSession(storyToCoPro(story)); }
}
