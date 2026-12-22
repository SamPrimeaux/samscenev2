/** A real CoPro timeline mounted inside SamScene's existing XRBlocks/Three.js workspace. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CoProTimeline } from '@inneranimalmedia/copro-ui';
import type { CoProClip, CoProTrack } from '@inneranimalmedia/copro-project';
import type { CoProCommand } from '@inneranimalmedia/copro-editor';
import type { MovieBeat, SelectedObjectDetails } from '../types.ts';
import { SceneTimelineSession, type SceneTimelineCue, SCENE_BEATS_TRACK } from './sceneTimeline.ts';
import '@inneranimalmedia/copro-ui/styles.css';
import './sceneTimelineDock.css';

export type TimelineAsset = {
  id: string;
  name: string;
  kind: 'audio' | 'video' | 'image' | 'model' | 'bim';
  durationSec?: number;
  animationNames?: string[];
  animationDurations?: number[];
  posterUrl?: string;
  frames?: string[];
  width?: number;
  height?: number;
};
export type TimelineHooks = {
  viewport: HTMLElement;
  session: SceneTimelineSession;
  getAssets: () => TimelineAsset[];
  getSelection: () => SelectedObjectDetails | null;
  getObjectAnimations: (objectId: string) => string[];
  onStoryChanged: (beats: MovieBeat[], activeIndex: number) => void;
  onPersist: () => void;
  onPreviewCue: (clip: CoProClip, playing: boolean, offsetSec: number) => void;
  onStopCue: () => void;
  /** CoPro browser renderer evaluates and draws the actual Three.js world. */
  onRenderFrame: (timeUs: number, playing?: boolean) => void | Promise<void>;
  onExportWorldVideo: (onProgress?: (progress: number) => void) => Promise<void>;
  onPlaceAsset: (id: string) => void;
  onImportFiles: (files: File[]) => Promise<unknown>;
};
export type TimelineController = { refresh: () => void; dispose: () => void };

function getCue(clip: CoProClip): SceneTimelineCue | undefined {
  return clip.metadata?.sourceKind === 'samscene-timeline-cue'
    ? clip.metadata.sceneCue as SceneTimelineCue : undefined;
}
const formatTime = (us: number) => `${Math.floor(us / 60_000_000).toString().padStart(2,'0')}:${((us % 60_000_000) / 1_000_000).toFixed(2).padStart(5,'0')}`;

function SceneTimelinePanel({ hooks, registerRefresh }: { hooks: TimelineHooks; registerRefresh: (fn: (() => void) | null) => void }) {
  const [revision, setRevision] = useState(0);
  const [isOpen, setOpen] = useState(() => {
    try { return localStorage.getItem('samscene.timeline.open.v1') === 'true'; } catch { return false; }
  });
  const [height, setHeight] = useState(() => {
    try { return Math.min(480, Math.max(230, Number(localStorage.getItem('samscene.timeline.height.v1')) || 300)); } catch { return 300; }
  });
  const [viewportSize, setViewportSize] = useState(() => ({width:window.innerWidth,height:window.innerHeight}));
  const effectiveHeight = viewportSize.width <= 720 ? Math.max(height,Math.min(580,Math.round(viewportSize.height*.68))) : height;
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [playheadUs, setPlayheadUs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState('');
  const [assetId, setAssetId] = useState('');
  const [mediaQuery, setMediaQuery] = useState('');
  const [mediaFilter, setMediaFilter] = useState<'all' | TimelineAsset['kind']>('all');
  const [importing, setImporting] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [animationIndex, setAnimationIndex] = useState(0);
  const [selectedObject, setSelectedObject] = useState<SelectedObjectDetails | null>(null);
  const [assets, setAssets] = useState<TimelineAsset[]>([]);
  const latestPlayhead = useRef(0);
  const playedCues = useRef(new Set<string>());
  const dragState = useRef<{ startY: number; height: number } | null>(null);
  const timeline = hooks.session;

  const refresh = useCallback(() => {
    setRevision(value => value + 1);
    setSelectedObject(hooks.getSelection());
    setAssets(hooks.getAssets());
  }, [hooks]);
  useEffect(() => { registerRefresh(refresh); return () => registerRefresh(null); }, [refresh, registerRefresh]);
  useEffect(() => { try { localStorage.setItem('samscene.timeline.open.v1', String(isOpen)); } catch {} }, [isOpen]);
  useEffect(() => { try { localStorage.setItem('samscene.timeline.height.v1', String(height)); } catch {} }, [height]);
  useEffect(() => { if (isOpen) refresh(); }, [isOpen, refresh]);
  useEffect(() => {
    const update=()=>setViewportSize(current => current.width===window.innerWidth && current.height===window.innerHeight ? current : {width:window.innerWidth,height:window.innerHeight});
    window.addEventListener('resize',update);
    return ()=>window.removeEventListener('resize',update);
  },[]);
  useEffect(() => {
    // Reserve viewport height for the editing timeline; do not cover the world canvas.
    const host = hooks.viewport;
    host.style.setProperty('--ws-timeline-reserve', isOpen ? `${effectiveHeight + 43}px` : '0px');
    host.classList.toggle('ws-timeline-expanded', isOpen);
    window.dispatchEvent(new Event('resize'));
    return () => { host.classList.remove('ws-timeline-expanded'); host.style.removeProperty('--ws-timeline-reserve'); window.dispatchEvent(new Event('resize')); };
  }, [hooks.viewport, isOpen, effectiveHeight]);

  const project = timeline.project;
  const allClips = useMemo(() => project.tracks.flatMap(track => track.clips.map(clip => ({ track, clip }))), [project, revision]);
  const selected = allClips.find(item => item.clip.id === selectedClipId) || null;
  const selectedClip = selected?.clip;
  const selectedMedia = assets.find(asset => asset.id === selectedClip?.assetId);
  const selectedTransform = selectedClip?.metadata?.transform as {scale?:number;x?:number;y?:number;rotation?:number;opacity?:number}|undefined;
  const selectedCue = selectedClip ? getCue(selectedClip) : undefined;
  const availableAnimations = selectedCue?.objectId ? hooks.getObjectAnimations(selectedCue.objectId) : [];
  const world3d = selectedCue?.kind === 'scene-object' ? selectedClip?.metadata.world3d as { transform?: { x?:number; y?:number; z?:number; rotationYDeg?:number; scale?:number }; animationIndex?:number; visible?:boolean; keyframes?:Array<{timeUs:number;x?:number;y?:number;z?:number;rotationYDeg?:number;scale?:number}> } | undefined : undefined;
  const chosenAsset = assets.find(asset => asset.id === assetId) || assets[0];
  const filteredAssets = assets.filter(asset => (mediaFilter === 'all' || asset.kind === mediaFilter) && asset.name.toLowerCase().includes(mediaQuery.toLowerCase().trim()));
  const mediaThumbnails = useMemo(() => Object.fromEntries(assets.filter(asset => asset.frames?.length || asset.posterUrl).map(asset => [asset.id, asset.frames?.length ? asset.frames : [asset.posterUrl!]])), [assets]);
  const clipEndUs = Math.max(0, ...allClips.map(item => item.clip.startUs + item.clip.durationUs));

  const command = useCallback((action: CoProCommand, label?: string) => {
    const oldBeats = JSON.stringify(timeline.story.beats);
    try {
      timeline.execute(action);
      if (JSON.stringify(timeline.story.beats) !== oldBeats) {
        const idx = Math.max(0, timeline.story.beats.findIndex(beat => beat.id === selectedClipId));
        hooks.onStoryChanged(timeline.story.beats, idx);
      }
      hooks.onPersist();
      refresh();
      if (action.type === 'clip.set_world3d' || action.type === 'clip.set_transform' || action.type === 'clip.move' || action.type === 'clip.trim' || action.type === 'clip.set_speed' || action.type === 'clip.split')
        void hooks.onRenderFrame(latestPlayhead.current);
      setMessage(label || action.type);
    } catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
  }, [timeline, hooks, refresh, selectedClipId]);

  const travel = useCallback((nextTime: number, preview = false) => {
    const target = Math.max(0, Math.round(nextTime));
    latestPlayhead.current = target;
    setPlayheadUs(target);
    if (preview) {
      const cues = timeline.project.tracks.filter(track => track.visible !== false && !track.muted).flatMap(track => track.clips)
        .filter(clip => !clip.muted && clip.startUs <= target && target < clip.startUs + clip.durationUs);
      // CoPro samples the complete world, including 3D keyframes and GLB animations.
      void hooks.onRenderFrame(target);
    }
  }, [hooks, timeline]);

  useEffect(() => {
    if (!playing || !isOpen) return;
    const start = performance.now();
    const origin = latestPlayhead.current;
    playedCues.current.clear();
    let frame = 0;
    const animate = (now: number) => {
      const cursor = origin + Math.round((now - start) * 1000);
      if (cursor > clipEndUs + 200_000) { setPlaying(false); travel(0); hooks.onStopCue(); return; }
      latestPlayhead.current = cursor;
      setPlayheadUs(cursor);
      void hooks.onRenderFrame(cursor, true);
      for (const track of timeline.project.tracks) {
        if (track.visible === false || track.muted) continue;
        for (const clip of track.clips) {
          if (clip.muted || playedCues.current.has(clip.id) || cursor < clip.startUs || cursor >= clip.startUs + clip.durationUs) continue;
          playedCues.current.add(clip.id);
          hooks.onPreviewCue(clip, true, (cursor - clip.startUs) / 1_000_000);
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing, isOpen, clipEndUs, hooks, timeline, travel]);

  function stop() { setPlaying(false); playedCues.current.clear(); hooks.onStopCue(); }
  function addSelectedObject() {
    const item = hooks.getSelection();
    if (!item) { setMessage('Select a placed scene object in the viewport or Stage panel first.'); return; }
    const media = assets.find(asset => asset.name === item.label);
    const idx = animationIndex < (item.animationClips?.length || 0) ? animationIndex : 0;
    const duration = media?.animationDurations?.[idx] || 4;
    try {
      const id = timeline.addCue({ kind:'scene-object', assetId: media?.id || `samscene:object:${item.id}`,
        objectId: item.id, title: item.animationClips?.[idx] || item.label, animationIndex: item.animationClips?.length ? idx : undefined,
        animationName: item.animationClips?.[idx], durationSec: duration,
        startUs: latestPlayhead.current });
      timeline.execute({type:'clip.set_world3d',payload:{clipId:id,patch:{
        transform:{x:item.position[0],y:item.position[1],z:item.position[2],rotationYDeg:item.rotationYDeg,scale:item.scale},
        visible:item.visible,
        ...(item.animationClips?.length ? {animationIndex:idx} : {}),
      }}});
      hooks.onPersist(); refresh(); setSelectedClipId(id);
      void hooks.onRenderFrame(latestPlayhead.current);
      setMessage(`Added editable 3D ${item.animationClips?.length ? 'animation' : 'object'} cue.`);
    } catch (error) { setMessage(String(error)); }
  }
  function addAsset(asset: TimelineAsset | undefined = chosenAsset, atUs: number = latestPlayhead.current) {
    if (!asset) { setMessage('Import GLB/Video/Audio first using Assets.'); return; }
    if (asset.kind === 'model' || asset.kind === 'bim') {
      hooks.onPlaceAsset(asset.id);
      setTimeout(() => { refresh(); setMessage('Placed the model. Select it in the scene, then use Add selected 3D to create an animation cue.'); }, 50);
      return;
    }
    try {
      const id = timeline.addCue({kind:asset.kind,assetId:asset.id,title:asset.name,
        durationSec:asset.durationSec || 4, startUs:atUs});
      hooks.onPersist(); refresh(); setSelectedClipId(id);
      stop(); travel(atUs + 1_000, true);
      setMessage(`Added ${asset.kind} to timeline: ${asset.name}`);
    } catch(error) { setMessage(String(error)); }
  }
  async function importTimelineMedia(files: FileList | File[] | null) {
    if (!files?.length) return;
    const batch = Array.from(files);
    setImporting(true);
    try {
      await hooks.onImportFiles(batch);
      hooks.onPersist();
      refresh();
      setMessage(`Imported ${batch.length} file${batch.length === 1 ? '' : 's'} into the media library.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally { setImporting(false); }
  }
  function timelineDrop(event: React.DragEvent<HTMLDivElement>) {
    const id = event.dataTransfer.getData('application/x-samscene-asset');
    if (!id) return;
    event.preventDefault();
    setDropActive(false);
    const asset = assets.find(item => item.id === id);
    const stage = event.currentTarget.querySelector<HTMLElement>('.copro-timeline-stage');
    const tick = stage?.querySelector<HTMLElement>('.copro-tick:nth-child(2)');
    const pixelsPerSecond = Number.parseFloat(tick?.style.getPropertyValue('--copro-tick-left') || '') || 76;
    const timeUs = stage ? Math.max(0, Math.round(((event.clientX - stage.getBoundingClientRect().left) / pixelsPerSecond) * 1_000_000)) : latestPlayhead.current;
    addAsset(asset,timeUs);
  }
  function splitSelected() {
    if (!selectedClip) return;
    const point=latestPlayhead.current;
    if (point <= selectedClip.startUs || point >= selectedClip.startUs+selectedClip.durationUs) {
      setMessage('Move the playhead inside the selected clip to split it.');return;
    }
    const id=`cue-${crypto.randomUUID()}`;
    command({type:'clip.split',payload:{clipId:selectedClip.id,atUs:point,rightClipId:id}},'Split clip at playhead');
    setSelectedClipId(id);
  }
  function duplicateSelected() {
    if (!selectedClip) return;
    const id=`cue-${crypto.randomUUID()}`;
    command({type:'clip.duplicate',payload:{clipId:selectedClip.id,newClipId:id,startUs:selectedClip.startUs+selectedClip.durationUs}},'Duplicated clip');
    setSelectedClipId(id);
  }
  async function exportRenderedWorld() {
    if (exporting) return;
    stop(); setExporting(true);
    setMessage('Recording the composed 3D world from the Three.js GPU viewport…');
    try {
      await hooks.onExportWorldVideo(progress => setMessage(`Rendering 3D: ${Math.round(progress*100)}% of composed frames`));
      setMessage('3D world rendered to downloadable WebM video.');
    } catch(error) {
      setMessage(`3D render failed: ${error instanceof Error?error.message:String(error)}`);
    } finally { setExporting(false); hooks.onStopCue(); }
  }
  function setWorld3D(patch: {transform?:{x?:number;y?:number;z?:number;rotationYDeg?:number;scale?:number};keyframes?:Array<{timeUs:number;x?:number;y?:number;z?:number;rotationYDeg?:number;scale?:number}>;animationIndex?:number;visible?:boolean}) {
    if (!selectedClip) return;
    command({type:'clip.set_world3d',payload:{clipId:selectedClip.id,patch}},'Updated rendered 3D world clip');
  }
  function setWorldKeyframe() {
    if (!selectedClip || !selectedCue || selectedCue.kind !== 'scene-object') return;
    const timeUs=Math.max(0,Math.min(selectedClip.durationUs,selectedClip.inUs + Math.round((latestPlayhead.current-selectedClip.startUs)*selectedClip.playbackRate)));
    const values=world3d?.transform || {};
    const previous=(world3d?.keyframes || []).filter(frame=>frame.timeUs!==timeUs);
    setWorld3D({keyframes:[...previous,{timeUs,...values}].sort((a,b)=>a.timeUs-b.timeUs)});
  }
  function replaceWithUndo(action: 'undo'|'redo') {
    const oldBeats = JSON.stringify(timeline.story.beats);
    action === 'undo' ? timeline.undo() : timeline.redo();
    if (JSON.stringify(timeline.story.beats) !== oldBeats) hooks.onStoryChanged(timeline.story.beats, 0);
    hooks.onPersist(); refresh(); void hooks.onRenderFrame(latestPlayhead.current); setMessage(`CoPro ${action}`);
  }
  const onResizeStart = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragState.current = { startY:event.clientY, height };
    const handleMove = (e: PointerEvent) => { if (dragState.current) setHeight(Math.min(600, Math.max(230, dragState.current.height + dragState.current.startY - e.clientY))); };
    const stopDragging = () => { dragState.current = null; window.removeEventListener('pointermove',handleMove);window.removeEventListener('pointerup',stopDragging); };
    window.addEventListener('pointermove',handleMove); window.addEventListener('pointerup',stopDragging);
  };

  return <>
    <button type="button" className={`ws-timeline-opener ${isOpen?'is-open':''}`} aria-expanded={isOpen} onClick={() => {if(isOpen)stop();setOpen(!isOpen);}} title="Open CoPro multitrack editor">◫ Timeline <span>{project.tracks.length} tracks</span></button>
    {isOpen && <div className="ws-copro-timeline-dock" style={{height:effectiveHeight}} aria-label="CoPro multitrack scene timeline">
      <div className="ws-copro-timeline-resize" onPointerDown={onResizeStart} title="Drag to resize timeline" aria-label="Resize timeline"/>
      <header className="ws-copro-timeline-header">
        <div className="ws-copro-timeline-heading"><strong>Timeline</strong><span>CoPro / SamScene</span><small>{project.tracks.length} tracks · {allClips.length} clips</small></div>
        <div className="ws-copro-timeline-actions">
          <button onClick={() => { if(playing) stop(); else setPlaying(true); }} className={playing?'is-active':''}>{playing?'Ⅱ Pause':'▶ Play 3D'}</button>
          <button disabled={exporting} onClick={()=>void exportRenderedWorld()} title="Render actual 3D frames from the CoPro composition into WebM video">{exporting?'Rendering…':'↓ Render 3D'}</button>
          <button onClick={() => {stop();travel(0,true);}}>■</button>
          <span className="ws-copro-tc" aria-label="Playhead">{formatTime(playheadUs)}</span>
          <label className="ws-copro-fps-control">FPS <select aria-label="CoPro 3D render frame rate" value={project.canvas.frameRate} onChange={event=>command({type:'project.set_canvas',payload:{width:project.canvas.width,height:project.canvas.height,frameRate:Number(event.target.value)}},'Updated render frame rate')}>
            {[12,24,30,60].map(fps=><option value={fps} key={fps}>{fps}</option>)}
          </select></label>
          <button disabled={!timeline.canUndo || playing} onClick={() => replaceWithUndo('undo')}>↶</button>
          <button disabled={!timeline.canRedo || playing} onClick={() => replaceWithUndo('redo')}>↷</button>
          <button title="Collapse timeline" onClick={() => {stop();setOpen(false);}}>✕</button>
        </div>
      </header>
      <div className="ws-copro-timeline-body">
        <div className="ws-copro-timeline-editing">
          <div className="ws-copro-timeline-tools">
            <button onClick={addSelectedObject} title="Place the selected 3D object into the timeline">＋ Selected 3D</button>
            <button onClick={() => {timeline.addTrack();hooks.onPersist();refresh();}} title="Add an editable track">＋ Track</button>
            <span className="ws-copro-timeline-tool-state" role="status">{message || 'Drag imported media to the timeline · trim edges · move clips · scrub to preview'}</span>
          </div>
          <div className="ws-copro-timeline-workspace">
            <aside className="ws-copro-media-bin" aria-label="Imported media library">
              <div className="ws-copro-media-bin-header"><strong>Media</strong><span>{assets.length} assets</span></div>
              <label className="ws-copro-media-import">＋ {importing ? 'Importing…' : 'Import files'}
                <input type="file" accept=".glb,.gltf,.obj,.stl,.fbx,.dae,.ifc,.mp4,.mov,.webm,.mp3,.wav,.ogg,.png,.jpg,.jpeg,.webp,.gif" multiple disabled={importing} onChange={event=>{void importTimelineMedia(event.target.files);event.target.value='';}}/>
              </label>
              <input className="ws-copro-media-search" type="search" value={mediaQuery} onChange={event=>setMediaQuery(event.target.value)} placeholder="Search imported assets" aria-label="Search imported assets"/>
              <div className="ws-copro-media-filters" role="group" aria-label="Filter imported media">
                {(['all','video','image','model','audio','bim'] as const).map(kind=><button type="button" key={kind} className={mediaFilter===kind?'is-active':''} aria-pressed={mediaFilter===kind} onClick={()=>setMediaFilter(kind)}>{kind==='all'?'All':kind==='model'?'3D':kind.toUpperCase()}</button>)}
              </div>
              {filteredAssets.length ? <div className="ws-copro-media-grid">
                {filteredAssets.map(asset=><button type="button" key={asset.id} className="ws-copro-media-card" draggable title={`Drag ${asset.name} onto the timeline; click to add at playhead`}
                  onDragStart={event=>{event.dataTransfer.effectAllowed='copy';event.dataTransfer.setData('application/x-samscene-asset',asset.id);}}
                  onClick={()=>addAsset(asset)}>
                  <span className="ws-copro-media-cover">{asset.posterUrl ? <img src={asset.posterUrl} alt="" loading="lazy"/> : <span className="ws-copro-media-fallback">{asset.kind==='model'||asset.kind==='bim'?'⬡':asset.kind==='audio'?'♫':asset.kind==='video'?'▶':'▣'}</span>}
                    <em>{asset.kind.toUpperCase()}</em>{asset.durationSec ? <small>{formatTime(Math.round(asset.durationSec*1_000_000))}</small> : null}
                  </span>
                  <span className="ws-copro-media-title">{asset.name}</span>
                  <span className="ws-copro-media-add">＋</span>
                </button>)}
              </div> : <div className="ws-copro-media-empty"><strong>{assets.length ? 'No matching assets' : 'Start with real media'}</strong><span>{assets.length ? 'Change the filters or search.' : 'Import footage, audio, images, GLB models or IFC files. Files remain individually editable.'}</span></div>}
            </aside>
          <div className={`ws-copro-timeline-component ${dropActive?'is-drop-target':''}`}
            onDragOver={event=>{if(event.dataTransfer.types.includes('application/x-samscene-asset')){event.preventDefault();event.dataTransfer.dropEffect='copy';setDropActive(true);}}}
            onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setDropActive(false);}}
            onDrop={timelineDrop}>
            <CoProTimeline
              project={project}
              mediaThumbnails={mediaThumbnails}
              selectedClipId={selectedClipId}
              playheadUs={playheadUs}
              onSelectClip={id=>{setSelectedClipId(id);const clip=allClips.find(c=>c.clip.id===id)?.clip;if(clip){stop();travel(clip.startUs,true);}}}
              onMoveClip={(clipId,startUs)=>command({type:'clip.move',payload:{clipId,startUs}},'Moved clip')}
              onTrimClip={(clipId,patch)=>command({type:'clip.trim',payload:{clipId,...patch}},'Trimmed clip')}
              onSeek={timeUs=>{stop();travel(timeUs,true);}}
              onAddTrack={()=>{timeline.addTrack();hooks.onPersist();refresh();}}
              onTrackState={(trackId,patch)=>command({type:'track.set_state',payload:{trackId,...patch}},'Updated track')}
              onTrackReorder={(trackId,index)=>command({type:'track.reorder',payload:{trackId,index}},'Reordered track')}
            />
          </div>
          </div>
        </div>
        <aside className="ws-copro-timeline-inspector">
          <div className="ws-copro-timeline-inspector-head"><strong>Clip properties</strong><span>{selected?.track.name || 'Select a clip'}</span></div>
          {selectedClip ? <>
            {selectedMedia && <div className="ws-copro-inspector-preview">
              {selectedMedia.posterUrl ? <img src={selectedMedia.posterUrl} alt="Selected media frame"/> : <span>{selectedMedia.kind==='audio'?'♫':'⬡'}</span>}
              <div><strong>{selectedMedia.name}</strong><small>{selectedMedia.kind.toUpperCase()} {selectedMedia.width && selectedMedia.height ? `· ${selectedMedia.width} × ${selectedMedia.height}` : ''}</small></div>
            </div>}
            <div className="ws-copro-inspector-shortcuts">
              <button type="button" onClick={splitSelected} disabled={playheadUs<=selectedClip.startUs || playheadUs>=selectedClip.startUs+selectedClip.durationUs} title="Split selected clip at the playhead">✂ Split</button>
              <button type="button" onClick={duplicateSelected} title="Duplicate selected clip after its ending">⧉ Duplicate</button>
            </div>
            <label>Clip <input readOnly value={selectedCue?.title || (selectedClip.metadata?.samsceneBeat as MovieBeat | undefined)?.title || selectedClip.id}/></label>
            <label>Start (seconds) <input key={`${selectedClip.id}-start`} type="number" step="0.1" min="0" defaultValue={selectedClip.startUs/1_000_000} onBlur={e=>{const seconds=Number(e.target.value);if(Number.isFinite(seconds)&&seconds>=0&&Math.round(seconds*1_000_000)!==selectedClip.startUs)command({type:'clip.move',payload:{clipId:selectedClip.id,startUs:Math.round(seconds*1_000_000)}},'Updated start');}}/></label>
            <label>Duration (seconds) <input key={`${selectedClip.id}-duration`} type="number" min="0.1" step="0.1" defaultValue={selectedClip.durationUs/1_000_000} onBlur={e=>{const seconds=Number(e.target.value);if(Number.isFinite(seconds)&&seconds>=.1&&Math.round(seconds*1_000_000)!==selectedClip.durationUs)command({type:'clip.trim',payload:{clipId:selectedClip.id,durationUs:Math.round(seconds*1_000_000)}},'Updated duration');}}/></label>
            {selected?.track.id===SCENE_BEATS_TRACK && <label>Script<textarea key={selectedClip.id} defaultValue={String(selectedClip.metadata?.text||'')} rows={3} onBlur={e=>{if(e.target.value!==selectedClip.metadata?.text)command({type:'clip.set_text',payload:{clipId:selectedClip.id,text:e.target.value}},'Updated narration');}}/></label>}
            {selectedCue?.kind==='scene-object' && <>
              <div className="ws-timeline-cue-info">3D WORLD TRANSFORM<br/>Object: {selectedCue.objectId||'unlinked'}<br/>Animation: {selectedCue.animationName||'static model'}</div>
              {availableAnimations.length > 0 && <label>GLB animation
                <select aria-label="CoPro GLB animation" value={world3d?.animationIndex ?? selectedCue.animationIndex ?? 0} onChange={event=>setWorld3D({animationIndex:Number(event.target.value)})}>
                  {availableAnimations.map((name,index)=><option key={index} value={index}>{name}</option>)}
                </select>
              </label>}
              <div className="ws-world3d-grid">{(['x','y','z','rotationYDeg','scale'] as const).map(key=><label key={`${selectedClip.id}-${key}`}>
                {key==='rotationYDeg'?'Yaw °':key==='scale'?'Scale':key.toUpperCase()}
                <input type="number" step={key==='rotationYDeg'?5:.1} min={key==='scale'?.05:undefined}
                  key={`${selectedClip.id}:${key}:${world3d?.transform?.[key]}`}
                  defaultValue={world3d?.transform?.[key] ?? (key==='scale'?1:0)}
                  onBlur={event=>{const value=event.target.valueAsNumber;if(Number.isFinite(value)&&world3d?.transform?.[key]!==value) setWorld3D({transform:{[key]:value}});}} />
              </label>)}</div>
              <label className="ws-timeline-check"><input type="checkbox" checked={world3d?.visible !== false} onChange={event=>setWorld3D({visible:event.target.checked})}/> Object visible</label>
              <div className="ws-timeline-keyframe-actions"><button onClick={setWorldKeyframe}>◆ Keyframe here</button><span>{world3d?.keyframes?.length || 0} keys</span></div>
              {(world3d?.keyframes?.length || 0) > 0 && <div className="ws-timeline-keyframes" aria-label="3D keyframes">
                {world3d?.keyframes?.map(frame=><div key={frame.timeUs}>
                  <button title="Jump to keyframe" onClick={()=>{stop();travel(selectedClip.startUs+Math.round((frame.timeUs-selectedClip.inUs)/selectedClip.playbackRate),true);}}>◆ {(frame.timeUs/1_000_000).toFixed(2)}s</button>
                  <button aria-label={`Delete keyframe at ${(frame.timeUs/1_000_000).toFixed(2)} seconds`} title="Delete keyframe" onClick={()=>setWorld3D({keyframes:(world3d.keyframes||[]).filter(key=>key.timeUs!==frame.timeUs)})}>×</button>
                </div>)}
              </div>}
              <button onClick={()=>void hooks.onRenderFrame(latestPlayhead.current)}>▶ Render current 3D frame</button>
            </>}
            {(selectedCue?.kind==='video' || selectedCue?.kind==='image') && <section className="ws-copro-media-properties" aria-label="Video image transform controls">
              <h3>Transform</h3>
              {(['scale','x','y','rotation','opacity'] as const).map(key=><label key={`${selectedClip.id}:${key}`}>
                {key==='scale'?'Scale':key==='x'?'Position X':key==='y'?'Position Y':key==='rotation'?'Rotation':'Opacity'}
                <input type="number" step={key==='scale'||key==='opacity'?.05:1}
                  min={key==='scale'?.05:key==='opacity'?0:undefined}
                  max={key==='scale'?8:key==='opacity'?1:undefined}
                  key={`${selectedClip.id}:${key}:${selectedTransform?.[key]}`}
                  defaultValue={selectedTransform?.[key] ?? (key==='scale'||key==='opacity'?1:0)}
                  onBlur={event=>{const value=event.target.valueAsNumber;
                    if(Number.isFinite(value) && value!==selectedTransform?.[key]) command({type:'clip.set_transform',payload:{clipId:selectedClip.id,[key]:value}},`Updated ${key}`);
                  }}/>
              </label>)}
            </section>}
            {selectedCue?.kind!=='scene-object' && <label>Speed
              <select aria-label="Clip playback speed" value={selectedClip.playbackRate} onChange={event=>command({type:'clip.set_speed',payload:{clipId:selectedClip.id,playbackRate:Number(event.target.value)}},'Updated clip speed')}>
                {[.25,.5,.75,1,1.25,1.5,2,3,4].map(rate=><option key={rate} value={rate}>{rate}×</option>)}
              </select>
            </label>}
            {selectedCue?.kind==='audio' && <button onClick={()=>hooks.onPreviewCue(selectedClip,true,0)}>▶ Preview audio</button>}
            <label>Volume ({Math.round(selectedClip.volume * 100)}%) <input type="range" min="0" max="1" step="0.05" value={selectedClip.volume} onChange={e=>command({type:'clip.set_volume',payload:{clipId:selectedClip.id,volume:Number(e.target.value)}},'Updated clip volume')}/></label>
            <button className="ws-timeline-delete" onClick={()=>{command({type:'clip.delete',payload:{clipId:selectedClip.id}},'Deleted clip');setSelectedClipId(null);}}>Delete clip</button>
          </> : <p>Select a beat, 3D animation, or imported audio/video clip to edit timing and properties.</p>}
        </aside>
      </div>
    </div>}
  </>;
}

export function mountSceneTimelineDock(hooks: TimelineHooks): TimelineController {
  const mount = document.createElement('div');
  mount.className='ws-timeline-react-mount';
  hooks.viewport.appendChild(mount);
  const root=createRoot(mount);
  let update: (()=>void)|null=null;
  const registerRefresh=(fn:(()=>void)|null)=>{update=fn;};
  root.render(<SceneTimelinePanel hooks={hooks} registerRefresh={registerRefresh}/>);
  return { refresh:()=>update?.(),dispose:()=>{root.unmount();mount.remove();} };
}
