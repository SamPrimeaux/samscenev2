/** Optional React island: AgentSam's shipped contextual composer + CoPro's shipped editor. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ContextualComposer,
  MiniAgentSam,
  useContextualComposerState,
  type ComposerSelection,
  type ComposerSuggestion,
} from '@inneranimalmedia/agentsam-workbench/agent';
import type { CoProCommand } from '@inneranimalmedia/copro-editor';
import type { SelectedObjectDetails } from '../types.ts';
import { SceneCoProSession, type SceneStory } from './sceneCoPro.ts';
import { parseSceneCommand, type ScenePatch } from './sceneCommands.ts';
import '@inneranimalmedia/agentsam-workbench/agent/contextual-composer.css';
import '@inneranimalmedia/agentsam-workbench/agent/mini-agentsam.css';
import './creativeDock.css';

interface DockBindings {
  viewport: HTMLElement;
  getStory: () => SceneStory;
  applyStory: (story: SceneStory) => void;
  applySceneObject: (objectId: string, patch: ScenePatch) => void;
}
export interface CreativeDockController {
  setSceneSelection: (details: SelectedObjectDetails | null) => void;
  refreshFromScene: () => void;
  dispose: () => void;
}

function proposedCommand(prompt: string, clipId: string, startUs: number, durationUs: number): CoProCommand | null {
  const text = prompt.trim();
  const lower = text.toLowerCase();
  if (/\b(duplicate|copy)\b.*\b(beat|clip)\b/.test(lower))
    return { type: 'clip.duplicate', payload: { clipId, newClipId: `beat-${crypto.randomUUID()}`, startUs: startUs + durationUs } };
  if (/\bsplit\b/.test(lower)) {
    const requestedSeconds = /(?:at\s+)(\d+(?:\.\d+)?)\s*(?:s|sec|seconds)?\b/i.exec(text);
    const atUs = requestedSeconds ? startUs + Math.round(Number(requestedSeconds[1]) * 1_000_000) : startUs + Math.round(durationUs / 2);
    return { type: 'clip.split', payload: { clipId, atUs, rightClipId: `beat-${crypto.randomUUID()}` } };
  }
  const duration = /(?:set\s+)?duration\s+(?:to\s+)?(\d+(?:\.\d+)?)\s*(?:s|sec|seconds)?\b/i.exec(text);
  if (duration) return { type: 'clip.trim', payload: { clipId, durationUs: Math.round(Number(duration[1]) * 1_000_000) } };
  const script = /(?:set\s+)?(?:script|narration|text)\s+to\s+([\s\S]+)/i.exec(text);
  if (script) return { type: 'clip.set_text', payload: { clipId, text: script[1].trim() } };
  if (/\b(delete|remove)\b.*\b(beat|clip)\b/.test(lower))
    return { type: 'clip.delete', payload: { clipId } };
  return null;
}

function CreativeDock({ bindings, registerSelection, registerRefresh }: {
  bindings: DockBindings;
  registerSelection: (setter: ((details: SelectedObjectDetails | null) => void) | null) => void;
  registerRefresh: (refresh: (() => void) | null) => void;
}) {
  const [session] = useState(() => new SceneCoProSession(bindings.getStory()));
  const [version, setVersion] = useState(0);
  const [clipId, setClipId] = useState(() => session.story.beats[0]?.id || '');
  const [object, setObject] = useState<SelectedObjectDetails | null>(null);
  const [annotating, setAnnotating] = useState(false);
  const [status, setStatus] = useState('');
  const pending = useRef(new Map<string, { kind: 'copro'; command: CoProCommand } | { kind: 'scene'; objectId: string; patch: ScenePatch }>());
  const composer = useContextualComposerState('samscene.agentsam.contextual.v1');

  const refresh = useCallback(() => {
    const scene = bindings.getStory();
    const current = session.story;
    if (JSON.stringify(current.beats) !== JSON.stringify(scene.beats) || current.movieTitle !== scene.movieTitle) {
      session.reset(scene);
      setClipId(scene.beats[scene.activeBeatIndex]?.id || scene.beats[0]?.id || '');
      setVersion(v => v + 1);
      setStatus('Reloaded the current SamScene storyboard.');
    }
  }, [bindings, session]);
  useEffect(() => {
    registerSelection(setObject);
    registerRefresh(refresh);
    return () => { registerSelection(null); registerRefresh(null); };
  }, [registerSelection, registerRefresh, refresh]);

  const project = session.project;
  const clips = project.tracks[0]?.clips ?? [];
  const selectedClip = clips.find(clip => clip.id === clipId) || clips[0];
  const activeId = selectedClip?.id || '';
  const selectedBeat = session.story.beats.find(b => b.id === activeId);
  const selection = useMemo<ComposerSelection | null>(() => {
    if (object) return { id: object.id, label: object.label, kind: 'element', path: ['SamScene', object.kind] };
    if (selectedBeat) return { id: selectedBeat.id, label: selectedBeat.title, kind: 'element', path: ['SamScene', 'Storyboard'] };
    return null;
  }, [object, selectedBeat]);

  function commit(change: () => SceneStory, label: string) {
    try {
      const next = change();
      bindings.applyStory({ ...next, activeBeatIndex: Math.max(0, next.beats.findIndex(b => b.id === activeId)) });
      if (!next.beats.some(b => b.id === activeId)) setClipId(next.beats[0]?.id || '');
      setVersion(v => v + 1);
      setStatus(label);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error));
      throw error;
    }
  }
  function execute(command: CoProCommand, label: string) { commit(() => session.execute(command), label); }
  function addMessage(threadId: string, role: 'user' | 'assistant' | 'error', text: string) {
    composer.appendMessage(threadId, { id: crypto.randomUUID(), role, text });
  }
  async function onSend(prompt: string) {
    const threadId = composer.activeThreadId || composer.newThread(selection).id;
    addMessage(threadId, 'user', prompt);
    if (!selectedClip) { addMessage(threadId, 'error', 'Select a storyboard beat first.'); return; }
    const patch = object ? parseSceneCommand(prompt) : null;
    const command = patch ? null : proposedCommand(prompt, selectedClip.id, selectedClip.startUs, selectedClip.durationUs);
    if (!patch && !command) {
      addMessage(threadId, 'assistant', 'Supported local actions: x to 2, rotate 45 degrees, scale to 1.5, hide this object; or duplicate beat, split at 2s, duration 5s, script to ..., delete beat. No general model adapter is connected in this standalone studio.');
      return;
    }
    const id = crypto.randomUUID();
    if (patch && object) pending.current.set(id, { kind: 'scene', objectId: object.id, patch });
    else if (command) pending.current.set(id, { kind: 'copro', command });
    const suggestion: ComposerSuggestion = {
      id,
      title: patch ? `Edit scene object ${object?.label}` : `Apply ${command?.type} to ${selectedBeat?.title || selectedClip.id}`,
      rationale: patch ? `Apply ${JSON.stringify(patch)} using the selected-object transform handler` : `Run CoPro ${command?.type}: ${JSON.stringify(command?.payload)}`,
      selectionId: patch ? object?.id : selectedClip.id,
      selectionLabel: patch ? object?.label : selectedBeat?.title,
    };
    composer.appendMessage(threadId, { id: crypto.randomUUID(), role: 'suggestion', suggestion });
  }
  async function onAccept(suggestion: ComposerSuggestion) {
    const proposal = pending.current.get(suggestion.id);
    const threadId = composer.activeThreadId;
    if (!proposal) {
      if (threadId) addMessage(threadId, 'error', 'The proposal expired. Submit the command again.');
      return;
    }
    pending.current.delete(suggestion.id);
    try {
      if (proposal.kind === 'scene') {
        if (object?.id !== proposal.objectId) throw new Error('The scene selection changed. Select the object and retry.');
        bindings.applySceneObject(proposal.objectId, proposal.patch);
        setStatus(`Updated ${object.label}`);
        if (threadId) addMessage(threadId, 'assistant', `Updated ${object.label} using the live Three.js scene transform handler.`);
      } else {
        execute(proposal.command, `Applied ${proposal.command.type}`);
        if (threadId) addMessage(threadId, 'assistant', `Applied ${proposal.command.type} with CoProEditorSession and updated the live storyboard. Undo is available.`);
      }
    } catch (error) {
      if (threadId) addMessage(threadId, 'error', error instanceof Error ? error.message : String(error));
    }
  }
  const selectedDurationUs = selectedClip?.durationUs ?? 4_000_000;
  return <>
    <section className="ws-copro-tools" aria-label="CoPro storyboard controls">
      <div className="ws-copro-header"><strong>CoPro · SamScene</strong><span>real editor session · v2.6.17</span></div>
      <p>Editable beat timing and narration. Scene playback uses the resulting beat sequence; this is not a multitrack video renderer.</p>
      {object && <div className="ws-copro-scene-controls">
        <span>Selected in 3D: <strong>{object.label}</strong> · {object.kind}</span>
        <div className="ws-copro-actions">
          <button type="button" onClick={() => bindings.applySceneObject(object.id, { visible: !object.visible })}>{object.visible ? 'Hide' : 'Show'}</button>
          <button type="button" onClick={() => bindings.applySceneObject(object.id, { rotationYDeg: object.rotationYDeg + 15 })}>Rotate +15°</button>
          <button type="button" onClick={() => bindings.applySceneObject(object.id, { scale: Math.max(.25, object.scale - .25) })}>Scale −</button>
          <button type="button" onClick={() => bindings.applySceneObject(object.id, { scale: Math.min(4, object.scale + .25) })}>Scale +</button>
        </div>
      </div>}
      <div className="ws-copro-actions">
        <select aria-label="Storyboard beat" value={activeId} onChange={event => { setClipId(event.target.value); setObject(null); }}>
          {clips.map(clip => <option key={clip.id} value={clip.id}>{session.story.beats.find(b => b.id === clip.id)?.title || clip.id}</option>)}
        </select>
        <button type="button" onClick={refresh}>Refresh</button>
      </div>
      <div className="ws-copro-actions">
        <button type="button" disabled={!selectedClip} onClick={() => execute({ type: 'clip.duplicate', payload: { clipId: activeId, newClipId: `beat-${crypto.randomUUID()}`, startUs: (selectedClip?.startUs || 0) + selectedDurationUs } }, 'Duplicated beat')}>Duplicate</button>
        <button type="button" disabled={!selectedClip || selectedDurationUs < 200_000} onClick={() => execute({ type: 'clip.split', payload: { clipId: activeId, atUs: (selectedClip?.startUs || 0) + Math.round(selectedDurationUs / 2), rightClipId: `beat-${crypto.randomUUID()}` } }, 'Split beat')}>Split ½</button>
        <button type="button" disabled={!selectedClip || selectedDurationUs <= 200_000} onClick={() => execute({ type: 'clip.trim', payload: { clipId: activeId, durationUs: Math.max(100_000, selectedDurationUs - 1_000_000) } }, 'Shortened beat')}>−1s</button>
        <button type="button" disabled={!selectedClip} onClick={() => execute({ type: 'clip.trim', payload: { clipId: activeId, durationUs: selectedDurationUs + 1_000_000 } }, 'Lengthened beat')}>+1s</button>
      </div>
      <div className="ws-copro-actions">
        <button type="button" disabled={!session.canUndo} onClick={() => commit(() => session.undo(), 'CoPro Undo')}>Undo</button>
        <button type="button" disabled={!session.canRedo} onClick={() => commit(() => session.redo(), 'CoPro Redo')}>Redo</button>
        <button type="button" onClick={() => {
          const blob = new Blob([session.serialized], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url; anchor.download = 'samscene-storyboard.copro.json'; anchor.click();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          setStatus('Exported CoPro project JSON (virtual storyboard clip references).');
        }}>Export CoPro</button>
        <button type="button" aria-pressed={annotating} onClick={() => setAnnotating(v => !v)}>Select UI</button>
      </div>
      <span className="ws-copro-state" role="status">{status || `${clips.length} editable storyboard clips · ${Math.round(selectedDurationUs / 10_000) / 100}s selected`}</span>
    </section>
    <div className="ws-copro-composer"><ContextualComposer
      selection={selection}
      threads={composer.threads}
      activeThreadId={composer.activeThreadId}
      working={composer.working}
      onSelectThread={composer.setActiveThreadId}
      onNewThread={() => composer.newThread(selection)}
      onSend={onSend}
      onAcceptSuggestion={onAccept}
      emptyPrompt="Select a beat or scene object, then request a supported CoPro edit."
    /></div>
    <MiniAgentSam
      selecting={annotating}
      onSelectingChange={setAnnotating}
      scope={() => bindings.viewport}
      onSubmit={async (prompt, annotation) => {
        setObject(null);
        const threadId = composer.activeThreadId || composer.newThread({ id: annotation.id, kind: 'element', label: annotation.label }).id;
        addMessage(threadId, 'assistant', `UI selection: ${annotation.label} (${annotation.tag}). Annotation context is recorded; it has no edit authority.`);
        await onSend(prompt);
      }}
    />
  </>;
}

export function mountSamSceneCreativeDock(bindings: DockBindings): CreativeDockController {
  const mount = document.createElement('aside');
  mount.className = 'ws-creative-dock-mount';
  mount.setAttribute('aria-label', 'Contextual AgentSam and CoPro editing');
  mount.hidden = true;
  bindings.viewport.appendChild(mount);
  const button = document.createElement('button');
  button.className = 'ws-vp-pill ws-creative-open';
  button.textContent = 'AgentSam · CoPro';
  button.title = 'Contextual composer, CoPro edit commands, and beat controls';
  button.type = 'button';
  button.setAttribute('aria-expanded', 'false');
  const toolbar = bindings.viewport.querySelector('.ws-vp-right');
  toolbar?.prepend(button);
  const root = createRoot(mount);
  let select: ((details: SelectedObjectDetails | null) => void) | null = null;
  let refresh: (() => void) | null = null;
  const registerSelection = (setter: typeof select) => { select = setter; };
  const registerRefresh = (fn: typeof refresh) => { refresh = fn; };
  root.render(<CreativeDock bindings={bindings} registerSelection={registerSelection} registerRefresh={registerRefresh} />);
  const onToggle = () => {
    mount.hidden = !mount.hidden;
    button.setAttribute('aria-expanded', String(!mount.hidden));
    if (!mount.hidden) refresh?.();
  };
  button.addEventListener('click', onToggle);
  return {
    setSceneSelection: details => select?.(details),
    refreshFromScene: () => refresh?.(),
    dispose: () => { button.removeEventListener('click', onToggle); root.unmount(); mount.remove(); button.remove(); },
  };
}
