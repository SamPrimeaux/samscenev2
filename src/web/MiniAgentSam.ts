import {
  ATMOSPHERE_LIST,
  CAMERA_SHOTS,
  CHARACTER_STYLE_PRESETS,
  DEFAULT_STORYBOARD_BEATS,
  DEFAULT_STYLE_PRESETS,
  ENVIRONMENT_LEVELS,
  FINISH_LIST,
  PROCEDURAL_PBR_MATERIALS,
  PROCEDURAL_PBR_MATERIAL_MAP,
  SCENERY_PROP_OPTIONS,
  SKY_PRESETS,
  SKY_TRIGGER_MODES,
  SUBJECT_LIST,
  TRANSITION_OPTIONS,
  VOICE_OPTIONS,
} from '../constants.ts';
import { SHOWCASE_GLB_ASSETS } from './PrimeTechShowcase.ts';
import type { PlaybackProgress } from '../services/audioEngine.ts';
import type { SavedProjectSlot } from '../services/projectService.ts';
import type {
  AtmosphereMoodId,
  AudioLevels,
  CameraShotId,
  CharacterRigSpec,
  CharacterStylePresetId,
  DroppedImageAsset,
  DynamicLightingState,
  EnvironmentLevelId,
  ExtractedCameraKeyframe,
  FinishId,
  ImportedAssetCategory,
  IngestProgressState,
  StudioImportReport,
  MovieBeat,
  ProceduralPbrCategory,
  SamSceneProjectManifest,
  ScenePackResult,
  SceneryPropType,
  SelectedObjectDetails,
  SerializedSceneryItem,
  SkyPresetId,
  SkySceneConfig,
  SkyTriggerMode,
  StudioMediaAsset,
  StudioSubjectId,
  StudioTemplateRecord,
  TransitionType,
  TtsMode,
  TtsRequest,
  VoiceName,
} from '../types.ts';

type SideTab = 'sam' | 'objects' | 'scenery' | 'materials' | 'lighting' | 'walkthrough' | 'assets';
type SideViewMode = 'panel' | 'split' | 'canvas';
type DockSide = 'left' | 'right';
type AssetFilter = 'all' | ImportedAssetCategory;

const MULTI_FILE_ACCEPT =
  '.glb,.gltf,.obj,.stl,.ply,.fbx,.dae,.ifc,.srt,.vtt,.txt,.md,.json,.mp4,.webm,.mov,.mp3,.wav,.ogg,.m4a,.opus,.aac,.png,.jpg,.jpeg,.webp,.gif,.samscene.json,.iamscene.json';

export interface MiniAgentSamCallbacks {
  onSelectSubject: (id: StudioSubjectId) => void;
  onSelectFinish: (id: FinishId) => void;
  onSelectEnvironment: (id: EnvironmentLevelId) => void;
  onSelectMood: (id: AtmosphereMoodId) => void;
  onExplodeChange: (value: number) => void;
  onSpinChange: (value: number) => void;
  onLightAngleChange: (radians: number) => void;
  onKeyIntensityChange: (value: number) => void;
  onAmbientColorChange: (hue: number, saturation: number) => void;
  onAmbientIntensityChange: (value: number) => void;
  onShadowSoftnessChange: (value: number) => void;
  onResetLighting: () => void;
  onToggleBrush: (enabled: boolean) => void;
  onClearBrush: () => void;
  onResetStudio: () => void;
  onArmProp: (propType: SceneryPropType) => void;
  onCancelArm: () => void;
  onImportFiles: (files: File[]) => Promise<StudioImportReport>;
  onImportToLibrary: (files: File[]) => Promise<StudioImportReport>;
  onPlaceMediaAsset: (assetId: string) => void;
  onArmImageInScene: (asset: DroppedImageAsset) => void;
  onPlayMediaAudio: (assetId: string) => void;
  onApplyTranscript: (assetId: string, asBeats: boolean) => void;
  onRemoveMediaAsset: (assetId: string) => void;
  onSelectSceneItem: (id: string) => void;
  onSetSceneItemVisibility: (id: string, visible: boolean) => void;
  onInspectorChange: (patch: {
    x?: number;
    y?: number;
    z?: number;
    rotationYDeg?: number;
    scale?: number;
    visible?: boolean;
  }) => void;
  onToggleVideoPlay: () => void;
  onToggleVideoMute: () => void;
  onSelectAnimClip: (index: number) => void;
  onToggleAnimPlay: () => void;
  onRotateSelectedProp: () => void;
  onDeleteSelectedProp: () => void;
  onFocusSelectedProp: () => void;
  onClearScenery: () => void;
  onCameraShot: (shot: CameraShotId, transition: TransitionType) => void;
  onToggleAutoTour: (enabled: boolean) => void;
  onPreviewBeat: (beat: MovieBeat) => void;
  onComposeStory: (
    prompt: string,
    images: DroppedImageAsset[]
  ) => Promise<{
    movieTitle: string;
    beats: MovieBeat[];
  }>;
  onPlayMovie: (beats: MovieBeat[], startIndex: number) => void;
  onStopMovie: () => void;
  onSpeakBeat: (beat: MovieBeat) => Promise<void>;
  onSynthesizeStandalone: (request: TtsRequest) => Promise<void>;
  onStopAudio: () => void;
  onDownloadAudio: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onAssistScript: (mode: TtsMode) => Promise<string>;
  onExportScene: () => Promise<void>;
  onExportProjectBundle: () => void;
  onExportIamScene: () => void;
  onSaveProjectSlot: (name: string) => void;
  onLoadProjectSlot: (id: string) => void;
  onDeleteProjectSlot: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onProjectStateChange: () => void;
  onEnterXr: () => void;
  onSelectBrushPbrPreset: (presetId: string) => void;
  onStartPbrDrag: (presetId: string | null) => void;
  onApplyPbrToAllStrokes: (presetId: string) => void;
  onApplyPbrToSubject: (presetId: string) => void;
  onAddSampleSculpt: (presetId: string) => void;
  onSelectSkyPreset: (presetId: SkyPresetId) => void;
  onUpdateSkyConfig: (patch: Partial<SkySceneConfig>) => void;
  onSetSkyTriggerMode: (mode: SkyTriggerMode) => void;
  onSaveSkyTemplate: () => Promise<void>;
  onGenerateCharacter: (params: {
    prompt: string;
    stylePreset: CharacterStylePresetId;
    referenceAssetIds: string[];
    generatePortrait: boolean;
    generateAnimationVideo: boolean;
  }) => Promise<void>;
  onPlaceCharacter: (character: CharacterRigSpec) => void;
  onSpeakCharacterIntro: (character: CharacterRigSpec) => Promise<void>;
  onExtractVideoScenePack: (params: {
    assetId?: string;
    useReferenceVideo?: boolean;
    prompt: string;
    generateCoverArt: boolean;
    generateAnimationVideo: boolean;
  }) => Promise<void>;
  onApplyScenePack: (pack: ScenePackResult) => void;
  onPreviewCameraKeyframe: (kf: ExtractedCameraKeyframe) => void;
  onRefreshTemplates: (filters?: {
    category?: string;
    resource_kind?: string;
    q?: string;
  }) => Promise<void>;
  onApplyTemplateRecord: (template: StudioTemplateRecord) => void;
  onDeleteTemplateRecord: (id: string) => Promise<void>;
  onExportTemplatesSql: () => Promise<void>;
  onOpenShowcase: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

/**
 * SamScene + SamSpeak Workspace Shell & Flexible Side Container.
 * Features a slim left icon rail, resizable/collapsible/dock-flippable Side Container
 * (Panel / Split / Flow Canvas), multi-format ingest, Object Inspector,
 * SamSpeak waveform studio, collapsible timeline strip, and unobstructed 3D viewport.
 */
export class MiniAgentSam {
  private callbacks: MiniAgentSamCallbacks;
  private root: HTMLDivElement;
  private sideEl!: HTMLElement;
  private splitterEl!: HTMLDivElement;
  private viewportEl!: HTMLElement;
  private sideBodyEl!: HTMLDivElement;
  private timelineBarEl!: HTMLDivElement;
  private subtitleEl!: HTMLDivElement;
  private toastEl!: HTMLDivElement;
  private dropOverlayEl!: HTMLDivElement;
  private ingestLoaderEl!: HTMLDivElement;
  private ingestFormatEl!: HTMLSpanElement;
  private ingestFileEl!: HTMLElement;
  private ingestStageEl!: HTMLSpanElement;
  private ingestCountEl!: HTMLSpanElement;
  private ingestBarFillEl!: HTMLDivElement;
  private armedBannerEl!: HTMLDivElement;
  private armedBannerTextEl!: HTMLSpanElement;
  private viewportDropHintEl!: HTMLDivElement;
  private exportMenuEl!: HTMLDivElement;

  private activeTab: SideTab = 'objects';
  private studioMode: 'scene' | 'design' | 'generate' = 'scene';
  private inspectorOpen = true;
  private inspectorEl!: HTMLElement;
  private modeContentEl!: HTMLElement;
  private designItems: Array<{id:string;kind:'frame'|'rectangle'|'text'|'image';x:number;y:number;width:number;height:number;color:string;text?:string;src?:string}> = [];
  private selectedDesignId: string | null = null;
  private designTool: 'select'|'frame'|'rectangle'|'text' = 'select';
  private generateQuery = '';
  private generateFilter: 'all'|'models'|'templates' = 'all';
  private viewMode: SideViewMode = 'panel';
  private dockSide: DockSide = 'left';
  private sideWidth = 318;
  private collapsed = false;
  private timelineCollapsed = false;
  private exportMenuOpen = false;

  private activeSubject: StudioSubjectId = 'astrolabe';
  private activeFinish: FinishId = 'gold';
  private activeEnvironment: EnvironmentLevelId = 'studio-stage';
  private activeMood: AtmosphereMoodId = 'studio';
  private activePbrPresetId = 'pbr-brushed-gold';
  private pbrCategoryFilter: ProceduralPbrCategory = 'all';
  private skyConfig: SkySceneConfig = { ...SKY_PRESETS[0].config };
  private lightingState: DynamicLightingState = {
    keyIntensity: 2.6,
    ambientHue: 217,
    ambientSaturation: 0.72,
    ambientIntensity: 1.15,
    ambientHex: '#d0e2ff',
    shadowSoftness: 2.5,
    keyAngle: 0.65,
  };
  private stageExplode = 0;
  private stageSpin = 0.28;
  private brushEnabled = false;
  private strokeCount = 0;
  private autoTour = false;
  private manualTransition: TransitionType = 'glide';

  private movieTitle = 'SamScene Guided Adventure';
  private promptDraft = '';
  private beats: MovieBeat[] = DEFAULT_STORYBOARD_BEATS.map((b) => ({ ...b }));
  private activeBeatIndex = 0;
  private isComposing = false;
  private isPlayingMovie = false;
  private playingBeatIndex = -1;

  // Character Studio state
  private characterPrompt = '';
  private characterStylePreset: CharacterStylePresetId = 'pixar-cinematic';
  private selectedCharRefAssetIds: string[] = [];
  private charGenPortrait = true;
  private charGenVideo = false;
  private isGeneratingCharacter = false;
  private generatedCharacters: CharacterRigSpec[] = [];

  // Video Keyframe Scene Pack & studio_templates state
  private videoPackPrompt = '';
  private selectedVideoAssetId = '';
  private videoGenCoverArt = true;
  private videoGenAnimation = false;
  private isExtractingVideoPack = false;
  private latestScenePack: ScenePackResult | null = null;
  private studioTemplates: StudioTemplateRecord[] = [];
  private templateKindFilter = 'all';
  private templateSearch = '';

  private mediaAssets: StudioMediaAsset[] = [];
  private assetFilter: AssetFilter = 'all';
  private assetSearch = '';
  private savedSlots: SavedProjectSlot[] = [];
  private ingestProgress: IngestProgressState | null = null;
  private assetImportReport: StudioImportReport | null = null;
  private assetImportPending: string[] = [];
  private assetImportBusy = false;

  private selectedDetails: SelectedObjectDetails | null = null;
  private sceneItems: SerializedSceneryItem[] = [];
  private sceneSearch = "";
  private sceneryCount = 0;
  private canUndo = false;
  private canRedo = false;

  // SamSpeak Voice Studio state
  private voiceMode: TtsMode = 'single';
  private voiceName: VoiceName = 'Kore';
  private voiceStyle = 'Warm, articulate design documentary narrator';
  private voiceScript = '';
  private voiceVolume = 0.92;
  private voiceMuted = false;
  private isSpeakingStandalone = false;
  private hasAudioDownload = false;
  private isExportingScene = false;
  private visualizerBins = new Float32Array(28);

  private toastTimer: number | null = null;
  private cleanupListeners: Array<() => void> = [];

  constructor(callbacks: MiniAgentSamCallbacks) {
    this.callbacks = callbacks;
    this.collapsed = typeof window !== 'undefined' && window.innerWidth <= 720;
    this.root = document.createElement('div');
    this.root.className = 'ws-shell';
    try {
      const saved=JSON.parse(window.localStorage.getItem('primetech.design.canvas.v1')||'[]');
      if(Array.isArray(saved))this.designItems=saved.filter((item:unknown):item is (typeof this.designItems)[number]=>{
        if(typeof item!=='object'||item===null)return false;
        const obj=item as Record<string,unknown>;
        return typeof obj.id==='string'&&['frame','rectangle','text','image'].includes(String(obj.kind))
          &&['x','y','width','height'].every(k=>typeof obj[k]==='number'&&Number.isFinite(obj[k]))
          &&typeof obj.color==='string';
      }).slice(0,500);
    } catch {/* Continue with a blank design document. */}
    this.buildShell();
    document.body.prepend(this.root);
    this.applyLayoutState();
    this.render();
  }

  public openTab(tab: SideTab, expand = true): void {
    this.studioMode='scene';
    this.activeTab = tab;
    if (expand) this.collapsed = false;
    if (this.viewMode === 'canvas') this.viewMode = 'split';
    this.applyLayoutState();
    this.render();
  }

  public getViewportElement(): HTMLElement {
    return this.viewportEl;
  }

  private getDroppedImages(): DroppedImageAsset[] {
    return this.mediaAssets
      .filter((a) => a.category === 'image' && Boolean(a.dataUrl))
      .map((a) => ({
        id: a.id,
        name: a.name,
        mimeType: a.mimeType,
        dataUrl: a.dataUrl || '',
        width: a.width || 800,
        height: a.height || 600,
      }));
  }

  private buildShell(): void {
    this.root.innerHTML = `
      <aside class="ws-rail" aria-label="SamScene workspace navigation">
        <div class="ws-rail-group">
          <button type="button" class="ws-rail-btn" id="wsOpenShowcaseBtn" title="PrimeTech Showcase &amp; SamScene Case Study">
            <img src="/brand/p-prime-electric.svg" alt="" class="ws-prime-brandmark" />
            <span>Prime</span>
          </button>
          <button type="button" class="ws-rail-btn is-active" data-rail-tab="sam" title="Sam Composer &amp; Storyboard">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.4l-1.9-5.8L4 10.7l6.1-1.9L12 3z"/></svg>
            <span>Agent</span>
          </button>
          <button type="button" class="ws-rail-btn" data-rail-tab="objects" title="Scene Hierarchy, Objects &amp; Transform Inspector">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            <span>Objects</span>
          </button>
          <button type="button" class="ws-rail-btn" data-rail-tab="scenery" title="Stage, Environments &amp; Inspector">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
            <span>Scene</span>
          </button>
          <button type="button" class="ws-rail-btn" data-rail-tab="materials" title="Procedural PBR Material Library &amp; 3D Brush">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>
            <span>Sculpt</span>
          </button>
          <button type="button" class="ws-rail-btn" data-rail-tab="lighting" title="Dynamic Lighting, Sky Dome &amp; Galaxies">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M6.34 17.66l-1.41 1.41"/><path d="M19.07 4.93l-1.41 1.41"/></svg>
            <span>Light</span>
          </button>
          <button type="button" class="ws-rail-btn" data-rail-tab="walkthrough" title="Direct Camera &amp; SamSpeak Voice Studio">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
            <span>Camera</span>
          </button>
          <button type="button" class="ws-rail-btn" data-rail-tab="assets" title="Asset Library, Video Keyframe Packs &amp; Templates">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span>Assets</span>
          </button>
          <button type="button" class="ws-rail-btn" id="wsRailCanvasBtn" title="Toggle Creativity Flow Canvas">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>
            <span>Flow</span>
          </button>
        </div>

        <div class="ws-rail-group ws-rail-bottom">
          <button type="button" class="ws-rail-btn" id="wsFlipSideBtn" title="Flip Side Container Left / Right">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/><polyline points="8 9 5 12 8 15"/><polyline points="16 9 19 12 16 15"/></svg>
            <span>Flip</span>
          </button>
          <button type="button" class="ws-rail-btn" id="wsCollapseRailBtn" title="Collapse / Expand Side Container (H)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/></svg>
            <span>Hide</span>
          </button>
          <button type="button" class="ws-rail-btn" id="wsEnterXrBtn" title="Enter WebXR Headset (if connected)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-4l-2.5-3h-3L8 17H4a2 2 0 0 1-2-2v-5z"/></svg>
            <span>XR</span>
          </button>
        </div>
      </aside>

      <aside class="ws-side" id="wsSideContainer">
        <header class="ws-side-header">
          <div class="ws-side-title-group">
            <span class="ws-side-title">SamScene Studio</span>
            <span class="ws-side-subtitle" id="wsSideMovieTitle"></span>
          </div>
          <div class="ws-side-controls">
            <div class="ws-view-switch" role="group" aria-label="Side container view mode">
              <button type="button" class="ws-switch-btn" data-view-mode="panel">Panel</button>
              <button type="button" class="ws-switch-btn is-active" data-view-mode="split">Split</button>
              <button type="button" class="ws-switch-btn" data-view-mode="canvas">Canvas</button>
            </div>
            <button type="button" class="ws-icon-btn" id="wsSideCloseBtn" title="Collapse Side Container (H)">×</button>
          </div>
        </header>

        <nav class="ws-editor-tabs" aria-label="Scene editor sections">
          <button type="button" data-scene-tab="objects" class="is-active">Objects</button>
          <button type="button" data-scene-tab="assets">Assets</button>
          <button type="button" data-scene-tab="sam">Agent</button>
        </nav>
        <div class="ws-flow-bar" aria-label="Creativity flow stages">
          <button type="button" class="ws-flow-pill is-active" data-flow-step="compose"><span>1</span>Sam</button>
          <button type="button" class="ws-flow-pill" data-flow-step="stage"><span>2</span>Stage</button>
          <button type="button" class="ws-flow-pill" data-flow-step="direct"><span>3</span>SamSpeak</button>
          <button type="button" class="ws-flow-pill" data-flow-step="assets"><span>4</span>Assets</button>
          <button type="button" class="ws-flow-pill ws-flow-play" data-flow-step="play">▶ Play</button>
        </div>

        <div class="ws-side-body" id="wsSideBody"></div>
      </aside>

      <div class="ws-splitter" id="wsSplitter" role="separator" aria-orientation="vertical" title="Drag to resize side container"></div>

      <main class="ws-viewport" id="wsViewport">
        <div class="ws-viewport-hud">
          <div class="ws-vp-left">
            <button type="button" class="ws-vp-pill ws-vp-accent" id="wsExpandSideBtn" hidden>Tools</button>
            <div class="ws-prime-mode-switch" role="group" aria-label="PrimeTech workspace">
              <button type="button" data-pt-mode="scene" aria-pressed="true">3D Scene</button>
              <button type="button" data-pt-mode="design" aria-pressed="false">Design</button>
              <button type="button" data-pt-mode="generate" aria-pressed="false">Generate</button>
            </div>
            <div class="ws-prime-create">
              <button type="button" class="ws-vp-pill ws-prime-create-trigger" id="wsSceneCreateBtn" aria-expanded="false" aria-controls="wsSceneCreateMenu">＋ Create</button>
              <div class="ws-prime-create-menu" id="wsSceneCreateMenu" role="menu" hidden>
                <div class="ws-prime-menu-title">Add to scene</div>
                ${SCENERY_PROP_OPTIONS.map(item=>'<button type="button" role="menuitem" data-pt-create="'+escapeHtml(item.type)+'">'+escapeHtml(item.label)+'</button>').join('')}
              </div>
            </div>
            <button type="button" class="ws-vp-pill" id="wsHudShowcaseBtn" title="Return to PrimeTech Showcase &amp; Case Study">PrimeTech</button>
            <div class="ws-vp-badge">
              <strong>SAMSCENE</strong>
              <span id="wsBrandStatus">PrimeTech • CadMesh • Vault</span>
            </div>
          </div>
          <div class="ws-vp-right">
            <button type="button" class="ws-vp-pill" id="wsUndoBtn" title="Undo (Ctrl/Cmd+Z)" disabled>Undo</button>
            <button type="button" class="ws-vp-pill" id="wsRedoBtn" title="Redo (Ctrl/Cmd+Shift+Z)" disabled>Redo</button>
            <label class="ws-vp-pill" title="Import GLB, GLTF, OBJ, STL, FBX, DAE, IFC BIM, Video, Audio, Transcript, Image, or .samscene.json">
              <input type="file" id="wsHudFileInput" accept="${MULTI_FILE_ACCEPT}" multiple hidden />
              + Import
            </label>
            <button type="button" class="ws-vp-pill ws-vp-accent" id="wsPlayMovieBtn">Play Movie</button>
            <button type="button" class="ws-vp-pill ws-vp-danger" id="wsStopMovieBtn" hidden>Stop Movie</button>
            <div class="ws-export-wrap">
              <button type="button" class="ws-vp-pill" id="wsExportMenuBtn" title="Export 3D Scene GLB or Project Bundle">Export ▾</button>
              <div class="ws-export-menu" id="wsExportMenu" hidden>
                <button type="button" class="ws-export-item" id="wsExportGlbAction">
                  <span>Export 3D Scene (.GLB)</span>
                  <small>Download complete stage, props &amp; sculptures</small>
                </button>
                <button type="button" class="ws-export-item" id="wsExportJsonAction">
                  <span>Save Project (.samscene.json)</span>
                  <small>Portable state, lighting, beats &amp; settings</small>
                </button>
                <button type="button" class="ws-export-item" id="wsExportIamSceneAction">
                  <span>Export IAMScene (.iamscene.json)</span>
                  <small>Declarative schemaVersion iamscene.v1 graph</small>
                </button>
              </div>
            </div>
            <button type="button" class="ws-vp-pill" id="wsToggleInspectorBtn" aria-pressed="true" title="Toggle property inspector">Properties</button><button type="button" class="ws-vp-pill" id="wsResetCamBtn">Reset View</button>
          </div>
        </div>

        <div class="ws-mode-content" id="wsModeContent" hidden></div>
        <div class="ws-armed-banner" id="wsArmedBanner" hidden>
          <span id="wsArmedBannerText">Click anywhere on the stage floor to place</span>
          <button type="button" class="ws-mini-btn" id="wsCancelArmBtn">Cancel (Esc)</button>
        </div>

        <div class="ws-pbr-hint-banner" id="wsViewportDropHint" hidden></div>

        <div class="ws-ingest-loader" id="wsIngestLoader" role="status" aria-live="polite" hidden>
          <div class="ws-spinner" aria-hidden="true"></div>
          <div class="ws-ingest-meta">
            <div class="ws-ingest-top">
              <span class="ws-ingest-badge" id="wsIngestFormat">GLB</span>
              <strong id="wsIngestFile">Importing asset...</strong>
              <span class="ws-ingest-count" id="wsIngestCount">1 / 1</span>
            </div>
            <span class="ws-ingest-stage" id="wsIngestStage">Parsing 3D scene...</span>
            <div class="ws-ingest-bar">
              <div class="ws-ingest-bar-fill" id="wsIngestBarFill" style="width: 30%"></div>
            </div>
          </div>
        </div>

        <div class="ws-subtitle" id="wsSubtitle" hidden></div>
        <div class="ws-toast" id="wsToast" hidden></div>

        <div class="ws-timeline-bar" id="wsTimelineBar"></div>
      </main>
      <aside class="ws-properties-dock" id="wsPropertiesDock" aria-label="Scene inspector"></aside>
      <div class="ws-drop-overlay" id="wsDropOverlay" hidden>
        <div class="ws-drop-overlay-box">
          <strong>Drop GLB / glTF, BIM (.ifc) or Studio Media into SamScene</strong>
          <span>Drop onto the 3D stage to place immediately • .GLB / .GLTF • .IFC BIM • .OBJ/.STL/.FBX • Video • Audio • Transcripts • Images</span>
        </div>
      </div>
    `;

    this.sideEl = this.root.querySelector('#wsSideContainer') as HTMLElement;
    this.splitterEl = this.root.querySelector('#wsSplitter') as HTMLDivElement;
    this.viewportEl = this.root.querySelector('#wsViewport') as HTMLElement;
    this.sideBodyEl = this.root.querySelector('#wsSideBody') as HTMLDivElement;
    this.inspectorEl = this.root.querySelector('#wsPropertiesDock') as HTMLElement;
    this.modeContentEl = this.root.querySelector('#wsModeContent') as HTMLElement;
    this.timelineBarEl = this.root.querySelector('#wsTimelineBar') as HTMLDivElement;
    this.subtitleEl = this.root.querySelector('#wsSubtitle') as HTMLDivElement;
    this.toastEl = this.root.querySelector('#wsToast') as HTMLDivElement;
    this.dropOverlayEl = this.root.querySelector('#wsDropOverlay') as HTMLDivElement;
    this.ingestLoaderEl = this.root.querySelector('#wsIngestLoader') as HTMLDivElement;
    this.ingestFormatEl = this.root.querySelector('#wsIngestFormat') as HTMLSpanElement;
    this.ingestFileEl = this.root.querySelector('#wsIngestFile') as HTMLElement;
    this.ingestStageEl = this.root.querySelector('#wsIngestStage') as HTMLSpanElement;
    this.ingestCountEl = this.root.querySelector('#wsIngestCount') as HTMLSpanElement;
    this.ingestBarFillEl = this.root.querySelector('#wsIngestBarFill') as HTMLDivElement;
    this.armedBannerEl = this.root.querySelector('#wsArmedBanner') as HTMLDivElement;
    this.armedBannerTextEl = this.root.querySelector('#wsArmedBannerText') as HTMLSpanElement;
    this.viewportDropHintEl = this.root.querySelector('#wsViewportDropHint') as HTMLDivElement;
    this.exportMenuEl = this.root.querySelector('#wsExportMenu') as HTMLDivElement;

    this.attachShellEvents();
    this.attachResizeSplitter();
  }

  private attachShellEvents(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-pt-mode]').forEach(button=>{
      button.addEventListener('click',()=>{
        const mode=button.dataset.ptMode as 'scene'|'design'|'generate';
        if(!mode)return;
        this.studioMode=mode;
        if(mode==='scene'){
          this.activeTab='objects';
          this.viewMode='panel';
          this.collapsed=false;
        }else if(mode==='design'){
          this.collapsed=true;
        }else{
          this.collapsed=true;
          void this.callbacks.onRefreshTemplates().catch(()=>{});
        }
        this.applyLayoutState();
        this.render();
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-scene-tab]').forEach(button=>button.addEventListener('click',()=>{
      const tab=button.dataset.sceneTab as SideTab;
      if(!tab)return;
      this.studioMode='scene';
      this.activeTab=tab;
      this.viewMode='panel';
      this.collapsed=false;
      this.applyLayoutState();
      this.render();
    }));
    const createButton=this.root.querySelector<HTMLButtonElement>('#wsSceneCreateBtn');
    const createMenu=this.root.querySelector<HTMLElement>('#wsSceneCreateMenu');
    createButton?.addEventListener('click',()=>{
      if(!createMenu)return;
      createMenu.hidden=!createMenu.hidden;
      createButton.setAttribute('aria-expanded',String(!createMenu.hidden));
    });
    createMenu?.querySelectorAll<HTMLButtonElement>('[data-pt-create]').forEach(button=>button.addEventListener('click',()=>{
      const type=button.dataset.ptCreate as SceneryPropType;
      if(createMenu)createMenu.hidden=true;
      createButton?.setAttribute('aria-expanded','false');
      this.studioMode='scene';
      this.collapsed=false;
      this.activeTab='objects';
      this.applyLayoutState();
      this.render();
      this.callbacks.onArmProp(type);
      this.setArmedPlacement(SCENERY_PROP_OPTIONS.find(item=>item.type===type)?.label||type);
    }));
    this.root.addEventListener('pointerdown',(event)=>{
      if(createMenu && !createMenu.hidden && !(event.target as Element).closest('.ws-prime-create')){
        createMenu.hidden=true;createButton?.setAttribute('aria-expanded','false');
      }
    });
    const designKeydown=(event:KeyboardEvent)=>{
      if(this.studioMode!=='design')return;
      const target=event.target as HTMLElement|null;
      if(target?.closest('input,textarea,[contenteditable="true"]'))return;
      if(event.key==='Escape'){
        this.selectedDesignId=null;this.renderModeContent();return;
      }
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='d'){
        if(!this.selectedDesignId)return;
        event.preventDefault();this.duplicateSelectedDesignLayer();
        return;
      }
      if((event.key==='Backspace'||event.key==='Delete')&&this.selectedDesignId){
        event.preventDefault();
        this.designItems=this.designItems.filter(item=>item.id!==this.selectedDesignId);
        this.selectedDesignId=null;this.saveDesign();this.renderModeContent();
      }
    };
    document.addEventListener('keydown',designKeydown);
    this.cleanupListeners.push(()=>document.removeEventListener('keydown',designKeydown));
    this.root.querySelector('#wsOpenShowcaseBtn')?.addEventListener('click', () => {
      this.callbacks.onOpenShowcase();
    });

    this.root.querySelector('#wsHudShowcaseBtn')?.addEventListener('click', () => {
      this.callbacks.onOpenShowcase();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-rail-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.railTab as SideTab;
        if (!next) return;
        this.studioMode='scene';
        if (this.collapsed) this.collapsed = false;
        if (this.viewMode === 'canvas') this.viewMode = 'split';
        this.activeTab = next;
        this.applyLayoutState();
        this.render();
      });
    });

    this.root.querySelector('#wsRailCanvasBtn')?.addEventListener('click', () => {
      if (this.collapsed) this.collapsed = false;
      this.viewMode = this.viewMode === 'canvas' ? 'split' : 'canvas';
      if (this.sideWidth < 460) {
        this.sideWidth = 520;
      }
      this.applyLayoutState();
      this.render();
    });

    this.root.querySelector('#wsFlipSideBtn')?.addEventListener('click', () => {
      this.dockSide = this.dockSide === 'left' ? 'right' : 'left';
      this.applyLayoutState();
    });

    this.root.querySelector('#wsCollapseRailBtn')?.addEventListener('click', () => {
      this.toggleCollapsed();
    });

    this.root.querySelector('#wsSideCloseBtn')?.addEventListener('click', () => {
      this.toggleCollapsed(true);
    });

    this.root.querySelector('#wsExpandSideBtn')?.addEventListener('click', () => {
      this.toggleCollapsed(false);
    });

    this.root.querySelector('#wsEnterXrBtn')?.addEventListener('click', () => {
      this.callbacks.onEnterXr();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.viewMode as SideViewMode;
        if (!mode) return;
        this.viewMode = mode;
        if (mode === 'canvas' && this.sideWidth < 500) this.sideWidth = 540;
        if (mode === 'panel' && this.sideWidth > 480) this.sideWidth = 400;
        this.applyLayoutState();
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-flow-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = btn.dataset.flowStep;
        if (step === 'compose') {
          this.activeTab = 'sam';
          if (this.viewMode === 'canvas') this.viewMode = 'split';
        } else if (step === 'stage') {
          this.activeTab = 'scenery';
          if (this.viewMode === 'canvas') this.viewMode = 'split';
        } else if (step === 'direct') {
          this.activeTab = 'walkthrough';
          if (this.viewMode === 'canvas') this.viewMode = 'split';
        } else if (step === 'assets') {
          this.activeTab = 'assets';
          if (this.viewMode === 'canvas') this.viewMode = 'split';
        } else if (step === 'play') {
          this.callbacks.onPlayMovie(this.beats, this.activeBeatIndex);
          return;
        }
        this.collapsed = false;
        this.applyLayoutState();
        this.render();
      });
    });

    this.root.querySelector('#wsUndoBtn')?.addEventListener('click', () => {
      this.callbacks.onUndo();
    });

    this.root.querySelector('#wsRedoBtn')?.addEventListener('click', () => {
      this.callbacks.onRedo();
    });

    const hudFileInput = this.root.querySelector('#wsHudFileInput') as HTMLInputElement | null;
    hudFileInput?.addEventListener('change', async () => {
      const files = Array.from(hudFileInput.files || []);
      if (files.length > 0) {
        await this.callbacks.onImportFiles(files);
      }
      hudFileInput.value = '';
    });

    this.root.querySelector('#wsPlayMovieBtn')?.addEventListener('click', () => {
      this.callbacks.onPlayMovie(this.beats, this.activeBeatIndex);
    });

    this.root.querySelector('#wsStopMovieBtn')?.addEventListener('click', () => {
      this.callbacks.onStopMovie();
    });

    const exportMenuBtn = this.root.querySelector('#wsExportMenuBtn') as HTMLButtonElement | null;
    exportMenuBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.exportMenuOpen = !this.exportMenuOpen;
      this.exportMenuEl.hidden = !this.exportMenuOpen;
    });

    const onDocClick = (e: MouseEvent) => {
      if (
        this.exportMenuOpen &&
        !this.exportMenuEl.contains(e.target as Node) &&
        e.target !== exportMenuBtn
      ) {
        this.exportMenuOpen = false;
        this.exportMenuEl.hidden = true;
      }
    };
    window.addEventListener('click', onDocClick);
    this.cleanupListeners.push(() => window.removeEventListener('click', onDocClick));

    const exportGlbBtn = this.root.querySelector('#wsExportGlbAction') as HTMLButtonElement | null;
    exportGlbBtn?.addEventListener('click', async () => {
      if (this.isExportingScene || !exportMenuBtn) return;
      this.exportMenuOpen = false;
      this.exportMenuEl.hidden = true;
      this.isExportingScene = true;
      exportMenuBtn.disabled = true;
      exportMenuBtn.textContent = 'Exporting...';
      try {
        await this.callbacks.onExportScene();
      } finally {
        this.isExportingScene = false;
        exportMenuBtn.disabled = false;
        exportMenuBtn.textContent = 'Export ▾';
      }
    });

    this.root.querySelector('#wsExportJsonAction')?.addEventListener('click', () => {
      this.exportMenuOpen = false;
      this.exportMenuEl.hidden = true;
      this.callbacks.onExportProjectBundle();
    });

    this.root.querySelector('#wsExportIamSceneAction')?.addEventListener('click', () => {
      this.exportMenuOpen = false;
      this.exportMenuEl.hidden = true;
      this.callbacks.onExportIamScene();
    });

    this.root.querySelector('#wsToggleInspectorBtn')?.addEventListener('click',()=>{
      this.inspectorOpen=!this.inspectorOpen;
      this.renderHeaderState();this.renderInspectorDock();
    });
    this.root.querySelector('#wsResetCamBtn')?.addEventListener('click', () => {
      this.autoTour = false;
      this.callbacks.onResetStudio();
      this.renderBody();
    });

    this.root.querySelector('#wsCancelArmBtn')?.addEventListener('click', () => {
      this.callbacks.onCancelArm();
      this.setArmedPlacement(null);
    });
  }

  private attachResizeSplitter(): void {
    let dragging = false;
    let startX = 0;
    let startWidth = this.sideWidth;

    const onPointerDown = (e: PointerEvent) => {
      if (this.collapsed) return;
      dragging = true;
      startX = e.clientX;
      startWidth = this.sideWidth;
      this.splitterEl.classList.add('is-dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const delta = this.dockSide === 'left' ? e.clientX - startX : startX - e.clientX;
      const maxAllowed = Math.min(780, Math.floor(window.innerWidth * 0.62));
      this.sideWidth = Math.max(310, Math.min(maxAllowed, startWidth + delta));
      this.root.style.setProperty('--ws-side-width', `${this.sideWidth}px`);
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      this.splitterEl.classList.remove('is-dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    this.splitterEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    this.cleanupListeners.push(() => {
      this.splitterEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    });
  }

  private applyLayoutState(): void {
    this.root.style.setProperty('--ws-side-width', `${this.sideWidth}px`);
    this.root.classList.toggle('is-dock-right', this.dockSide === 'right');
    this.root.classList.toggle('is-side-collapsed', this.collapsed);

    this.sideEl.hidden = this.collapsed;
    this.splitterEl.hidden = this.collapsed;

    const expandBtn = this.root.querySelector('#wsExpandSideBtn') as HTMLButtonElement;
    if (expandBtn) expandBtn.hidden = !this.collapsed;

    const railHideBtn = this.root.querySelector('#wsCollapseRailBtn');
    const railHideSpan = railHideBtn?.querySelector('span');
    if (railHideSpan) railHideSpan.textContent = this.collapsed ? 'Open' : 'Hide';
  }

  public toggleCollapsed(force?: boolean): void {
    this.collapsed = force !== undefined ? force : !this.collapsed;
    this.applyLayoutState();
  }

  public setDropOverlayVisible(visible: boolean): void {
    this.dropOverlayEl.hidden = !visible;
  }

  public setIngestionProgress(state: IngestProgressState | null): void {
    this.ingestProgress = state && state.active ? state : null;
    if (!this.ingestProgress) {
      this.ingestLoaderEl.hidden = true;
      if (this.activeTab === 'assets') {
        this.renderBody();
      }
      return;
    }

    this.ingestFormatEl.textContent = this.ingestProgress.formatLabel;
    this.ingestFileEl.textContent = this.ingestProgress.currentFile;
    this.ingestStageEl.textContent = this.ingestProgress.stage;
    this.ingestCountEl.textContent = `${Math.min(
      this.ingestProgress.completed + 1,
      Math.max(1, this.ingestProgress.total)
    )} / ${Math.max(1, this.ingestProgress.total)}`;
    const pct = Math.min(
      100,
      Math.max(
        18,
        Math.round(
          ((this.ingestProgress.completed + 0.5) / Math.max(1, this.ingestProgress.total)) * 100
        )
      )
    );
    this.ingestBarFillEl.style.width = `${pct}%`;
    this.ingestLoaderEl.hidden = false;

    if (this.activeTab === 'assets') {
      this.renderBody();
    }
  }

  public showToast(message: string, durationMs = 3400): void {
    this.toastEl.textContent = message;
    this.toastEl.hidden = false;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.hidden = true;
      this.toastTimer = null;
    }, durationMs);
  }

  public setSubtitle(text: string | null): void {
    if (!text) {
      this.subtitleEl.hidden = true;
      this.subtitleEl.textContent = '';
      return;
    }
    this.subtitleEl.textContent = text;
    this.subtitleEl.hidden = false;
  }

  public setArmedPlacement(label: string | null): void {
    if (!label) {
      this.armedBannerEl.hidden = true;
      return;
    }
    this.armedBannerTextEl.textContent = `Placement armed: Click anywhere on the stage floor to drop "${label}"`;
    this.armedBannerEl.hidden = false;
  }

  public setViewportDropHint(label: string | null): void {
    if (!label) {
      this.viewportDropHintEl.hidden = true;
      this.viewportDropHintEl.textContent = '';
      return;
    }
    this.viewportDropHintEl.textContent = label;
    this.viewportDropHintEl.hidden = false;
  }

  public syncBrushPreset(presetId: string): void {
    this.activePbrPresetId = presetId;
    if (this.activeTab === 'materials') {
      this.renderBody();
    }
  }

  public syncSkyConfig(cfg: SkySceneConfig): void {
    this.skyConfig = { ...cfg };
    if (this.activeTab === 'lighting') {
      const progRange = this.sideBodyEl.querySelector('#wsSkyProgRange') as HTMLInputElement | null;
      const progVal = this.sideBodyEl.querySelector('#wsValSkyProg') as HTMLSpanElement | null;
      if (progRange && progVal && document.activeElement !== progRange) {
        progRange.value = String(cfg.progression);
        progVal.textContent = `${Math.round(cfg.progression * 100)}%`;
      } else if (!progRange) {
        this.renderBody();
      }
    }
  }

  public syncGeneratedCharacters(chars: CharacterRigSpec[]): void {
    this.generatedCharacters = [...chars];
    if (this.activeTab === 'sam') {
      this.renderBody();
    }
  }

  public setGeneratingCharacter(busy: boolean): void {
    this.isGeneratingCharacter = busy;
    if (this.activeTab === 'sam') {
      this.renderBody();
    }
  }

  public syncScenePack(pack: ScenePackResult | null): void {
    this.latestScenePack = pack;
    if (this.activeTab === 'assets') {
      this.renderBody();
    }
  }

  public setExtractingVideoPack(busy: boolean): void {
    this.isExtractingVideoPack = busy;
    if (this.activeTab === 'assets') {
      this.renderBody();
    }
  }

  public syncStudioTemplates(templates: StudioTemplateRecord[]): void {
    this.studioTemplates = [...templates];
    if (this.activeTab === 'assets') {
      this.renderBody();
    }
    if(this.studioMode==='generate')this.renderModeContent();
  }

  public syncMediaAssets(assets: StudioMediaAsset[]): void {
    this.mediaAssets = assets;
    const videos = assets.filter((a) => a.category === 'video');
    if (videos.length > 0 && !videos.some((v) => v.id === this.selectedVideoAssetId)) {
      this.selectedVideoAssetId = videos[0].id;
    }
    this.renderBody();
    if(this.studioMode==='generate')this.renderModeContent();
  }

  public syncSavedSlots(slots: SavedProjectSlot[]): void {
    this.savedSlots = slots;
    if (this.activeTab === 'assets') {
      this.renderBody();
    }
  }

  public syncHistoryState(canUndo: boolean, canRedo: boolean): void {
    this.canUndo = canUndo;
    this.canRedo = canRedo;
    const undoBtn = this.root.querySelector('#wsUndoBtn') as HTMLButtonElement | null;
    const redoBtn = this.root.querySelector('#wsRedoBtn') as HTMLButtonElement | null;
    if (undoBtn) undoBtn.disabled = !canUndo;
    if (redoBtn) redoBtn.disabled = !canRedo;
  }

  public syncSubject(id: StudioSubjectId): void {
    this.activeSubject = id;
    this.updateBrandStatus();
    if (this.activeTab === 'scenery' || this.activeTab === 'sam' || this.viewMode !== 'panel') {
      this.renderBody();
    }
  }

  public syncFinish(id: FinishId): void {
    this.activeFinish = id;
    if (this.activeTab === 'scenery' || this.viewMode !== 'panel') this.renderBody();
  }

  public syncEnvironment(id: EnvironmentLevelId): void {
    this.activeEnvironment = id;
    this.updateBrandStatus();
    if (this.activeTab === 'scenery' || this.activeTab === 'sam' || this.viewMode !== 'panel') {
      this.renderBody();
    }
    this.renderInspectorDock();
  }

  public syncMood(id: AtmosphereMoodId): void {
    this.activeMood = id;
    this.updateBrandStatus();
    if (
      this.activeTab === 'scenery' ||
      this.activeTab === 'lighting' ||
      this.viewMode !== 'panel'
    ) {
      this.renderBody();
    }
    this.renderInspectorDock();
  }

  public syncLightingState(state: DynamicLightingState): void {
    this.lightingState = { ...state };
    if (this.activeTab === 'lighting') {
      this.renderBody();
    }
    this.renderInspectorDock();
  }

  public syncStageDynamics(explode: number, spin: number): void {
    this.stageExplode = explode;
    this.stageSpin = spin;
    if (this.activeTab === 'scenery') this.renderBody();
  }

  public syncBrushState(enabled: boolean, strokeCount: number): void {
    this.brushEnabled = enabled;
    this.strokeCount = strokeCount;
    if (this.activeTab === 'scenery' || this.activeTab === 'materials') {
      this.renderBody();
    }
  }

  public syncSelection(details: SelectedObjectDetails | null, totalCount: number): void {
    this.selectedDetails = details;
    this.sceneryCount = totalCount;
    if (this.activeTab === 'scenery' || this.activeTab === 'objects' || this.viewMode !== 'panel') this.renderBody();
    this.renderInspectorDock();
  }

  public syncSceneItems(items: SerializedSceneryItem[]): void {
    this.sceneItems = items;
    if (this.activeTab === 'objects') this.renderBody();
    this.renderInspectorDock();
  }

  public setMoviePlaybackState(playing: boolean, beatIndex = -1): void {
    this.isPlayingMovie = playing;
    this.playingBeatIndex = beatIndex;
    if (playing && beatIndex >= 0 && beatIndex < this.beats.length) {
      this.activeBeatIndex = beatIndex;
    }
    this.renderHeaderState();
    this.renderBody();
    this.renderTimelineBar();
  }

  public setStandaloneVoiceState(
    speaking: boolean,
    hasDownload: boolean,
    scriptText?: string
  ): void {
    this.isSpeakingStandalone = speaking;
    this.hasAudioDownload = hasDownload;
    if (scriptText !== undefined) {
      this.voiceScript = scriptText;
    }
    if (this.activeTab === 'walkthrough') this.renderBody();
  }

  public syncStandaloneScript(scriptText: string): void {
    this.voiceScript = scriptText;
    if (this.activeTab === 'walkthrough' || this.activeTab === 'sam') {
      this.renderBody();
    }
  }

  public syncVolumeState(volume: number, muted: boolean): void {
    this.voiceVolume = volume;
    this.voiceMuted = muted;
    if (this.activeTab === 'walkthrough') this.renderBody();
  }

  public setMovieTitle(title: string): void {
    this.movieTitle = title || 'SamScene Project';
    this.renderHeaderState();
  }

  public getMovieTitle(): string {
    return this.movieTitle;
  }

  public setStoryboardBeats(beats: MovieBeat[], activeIndex = 0): void {
    if (beats.length === 0) return;
    this.beats = beats.map((b) => ({ ...b }));
    this.activeBeatIndex = Math.max(0, Math.min(activeIndex, this.beats.length - 1));
    this.render();
  }

  public getStoryboardBeats(): {
    movieTitle: string;
    beats: MovieBeat[];
    activeBeatIndex: number;
  } {
    return {
      movieTitle: this.movieTitle,
      beats: this.beats.map((b) => ({ ...b })),
      activeBeatIndex: this.activeBeatIndex,
    };
  }

  public getVoiceState(): {
    mode: TtsMode;
    voiceName: VoiceName;
    voiceStyle: string;
    script: string;
    volume: number;
    muted: boolean;
  } {
    return {
      mode: this.voiceMode,
      voiceName: this.voiceName,
      voiceStyle: this.voiceStyle,
      script: this.voiceScript,
      volume: this.voiceVolume,
      muted: this.voiceMuted,
    };
  }

  public applyVoiceState(state: {
    mode?: TtsMode;
    voiceName?: VoiceName;
    voiceStyle?: string;
    script?: string;
    volume?: number;
    muted?: boolean;
  }): void {
    if (state.mode) this.voiceMode = state.mode;
    if (state.voiceName) this.voiceName = state.voiceName;
    if (state.voiceStyle !== undefined) this.voiceStyle = state.voiceStyle;
    if (state.script !== undefined) this.voiceScript = state.script;
    if (state.volume !== undefined) this.voiceVolume = state.volume;
    if (state.muted !== undefined) this.voiceMuted = state.muted;
    if (this.activeTab === 'walkthrough') this.renderBody();
  }

  /**
   * Draws SamSpeak's real-time frequency & progress canvas without touching DOM tree layout.
   */
  public updateAudioVisualizer(levels: AudioLevels, progress: PlaybackProgress): void {
    const canvas = this.sideBodyEl.querySelector('#wsSamSpeakCanvas') as HTMLCanvasElement | null;
    const timeEl = this.sideBodyEl.querySelector('#wsSamSpeakTime') as HTMLSpanElement | null;
    if (timeEl) {
      timeEl.textContent = progress.isPlaying
        ? `${formatTime(progress.currentTime)} / ${formatTime(progress.duration)}`
        : 'Standby';
    }
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle baseline grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const barCount = this.visualizerBins.length;
    const step = w / barCount;
    const barW = Math.max(2, step - 3);
    const nowSec = performance.now() * 0.004;

    for (let i = 0; i < barCount; i++) {
      const bandRatio = i / barCount;
      const bandEnergy =
        bandRatio < 0.32 ? levels.low : bandRatio < 0.72 ? levels.mid : levels.high;
      const idleRipple = levels.isPlaying ? 0.14 + 0.18 * Math.sin(nowSec + i * 0.45) : 0.08;
      const target = Math.min(1, bandEnergy * (0.72 + 0.35 * Math.sin(nowSec * 1.4 + i)) + idleRipple);
      this.visualizerBins[i] += (target - this.visualizerBins[i]) * 0.32;

      const barH = Math.max(3, this.visualizerBins[i] * (h - 6));
      const x = i * step + 1.5;
      const y = (h - barH) / 2;

      ctx.fillStyle = progress.isPlaying
        ? `hsl(${210 + i * 2.2}, 88%, 62%)`
        : 'rgba(161, 161, 166, 0.32)';
      ctx.fillRect(x, y, barW, barH);
    }

    if (progress.isPlaying && progress.duration > 0) {
      const pct = Math.max(0, Math.min(1, progress.currentTime / progress.duration));
      ctx.fillStyle = '#30d158';
      ctx.fillRect(0, h - 2, w * pct, 2);
    }
  }

  private updateBrandStatus(): void {
    const el = this.root.querySelector('#wsBrandStatus');
    if (!el) return;
    const subj = SUBJECT_LIST.find((s) => s.id === this.activeSubject)?.label || 'Astrolabe';
    const env =
      ENVIRONMENT_LEVELS.find((e) => e.id === this.activeEnvironment)?.label || 'Soundstage';
    const mood = ATMOSPHERE_LIST.find((m) => m.id === this.activeMood)?.label || 'Studio';
    el.textContent = `${subj} • ${env} • ${mood}`;
  }

  private renderHeaderState(): void {
    this.root.dataset.ptMode=this.studioMode;
    this.root.classList.toggle('has-properties',this.inspectorOpen && this.studioMode==='scene');
    this.root.querySelectorAll<HTMLButtonElement>('[data-pt-mode]').forEach(btn=>{
      const selected=btn.dataset.ptMode===this.studioMode;
      btn.classList.toggle('is-active',selected);
      btn.setAttribute('aria-pressed',String(selected));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-scene-tab]').forEach(btn=>{
      btn.classList.toggle('is-active',btn.dataset.sceneTab===this.activeTab);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-rail-tab]').forEach((btn) => {
      const active = this.viewMode !== 'canvas' && btn.dataset.railTab === this.activeTab;
      btn.classList.toggle('is-active', active);
    });
    this.root
      .querySelector('#wsRailCanvasBtn')
      ?.classList.toggle('is-active', this.viewMode === 'canvas');

    this.root.querySelectorAll<HTMLButtonElement>('[data-view-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.viewMode === this.viewMode);
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-flow-step]').forEach((btn) => {
      const step = btn.dataset.flowStep;
      const isActive =
        (step === 'compose' && this.activeTab === 'sam') ||
        (step === 'stage' && (this.activeTab === 'scenery' || this.activeTab === 'lighting')) ||
        (step === 'direct' && this.activeTab === 'walkthrough') ||
        (step === 'assets' && this.activeTab === 'assets');
      btn.classList.toggle('is-active', isActive);
    });

    const labels:Record<SideTab,string>={sam:'Agent & storyboard',objects:'Scene Objects',scenery:'Scene & environment',materials:'Sculpt & materials',lighting:'Lighting & sky',walkthrough:'Camera & direction',assets:'Asset library'};
    const panelTitle=this.root.querySelector('.ws-side-title');
    if(panelTitle)panelTitle.textContent=labels[this.activeTab];
    const titleEl=this.root.querySelector('#wsSideMovieTitle');
    if(titleEl)titleEl.textContent=this.activeTab==='objects'?`${this.sceneItems.length} objects`:
      this.activeTab==='assets'?`${this.mediaAssets.length} assets · ${this.studioTemplates.length} templates`:
      `${this.beats.length} beats · ${this.movieTitle}`;

    const playBtn = this.root.querySelector('#wsPlayMovieBtn') as HTMLButtonElement | null;
    const stopBtn = this.root.querySelector('#wsStopMovieBtn') as HTMLButtonElement | null;
    if (playBtn) playBtn.hidden = this.isPlayingMovie;
    if (stopBtn) stopBtn.hidden = !this.isPlayingMovie;

    this.syncHistoryState(this.canUndo, this.canRedo);
  }

  private renderInspectorDock(): void {
    if (!this.inspectorEl) return;
    const show=this.studioMode==='scene'&&this.inspectorOpen;
    this.inspectorEl.hidden=!show;
    this.root.classList.toggle('has-properties',show);
    const toggle=this.root.querySelector<HTMLButtonElement>('#wsToggleInspectorBtn');
    if(toggle)toggle.setAttribute('aria-pressed',String(show));
    if(!show)return;
    const selected=this.selectedDetails;
    const field=(label:string,value:number,key:string,step=.1)=>'<label class="pt-inspector-input"><span>'+label+'</span><input type="number" step="'+step+'" data-pt-field="'+key+'" value="'+Number(value.toFixed(3))+'"/></label>';
    this.inspectorEl.innerHTML=`
      <header class="pt-inspector-header"><strong>Properties</strong><button type="button" id="ptInspectorClose" aria-label="Close inspector">×</button></header>
      ${selected?`
        <section class="pt-inspector-section">
          <div class="pt-inspector-heading"><span>${escapeHtml(selected.label)}</span><small>${escapeHtml(selected.kind)}</small></div>
          <div class="pt-inspector-group-title">Transform</div>
          <div class="pt-inspector-grid">${field('X',selected.position[0],'x')}${field('Y',selected.position[1],'y')}${field('Z',selected.position[2],'z')}</div>
          <div class="pt-inspector-grid pt-inspector-grid-two">${field('Rotation Y°',selected.rotationYDeg,'rotationYDeg',1)}${field('Scale',selected.scale,'scale',.05)}</div>
          <label class="pt-inspector-switch"><span>Visible in scene</span><input type="checkbox" id="ptSelectedVisible" ${selected.visible?'checked':''}/></label>
          ${selected.animationClips?.length?'<div class="pt-inspector-group-title">Animation</div><p class="pt-inspector-tip">'+selected.animationClips.length+' GLB clips available in the scene timeline.</p>':''}
          <div class="pt-inspector-action-row"><button type="button" data-pt-object="focus">Focus</button><button type="button" data-pt-object="rotate">Rotate</button><button type="button" data-pt-object="delete">Delete</button></div>
        </section>`:`
        <section class="pt-inspector-section">
          <div class="pt-inspector-heading"><span>Scene</span><small>Project settings</small></div>
          <label class="pt-inspector-select"><span>Environment</span><select id="ptInspectorEnvironment">${ENVIRONMENT_LEVELS.map(env=>'<option value="'+escapeHtml(env.id)+'" '+(env.id===this.activeEnvironment?'selected':'')+'>'+escapeHtml(env.label)+'</option>').join('')}</select></label>
          <div class="pt-inspector-group-title">Atmosphere</div>
          <div class="pt-inspector-moods">${ATMOSPHERE_LIST.map(m=>'<button type="button" data-pt-mood="'+escapeHtml(m.id)+'" class="'+(m.id===this.activeMood?'is-active':'')+'">'+escapeHtml(m.label)+'</button>').join('')}</div>
          <div class="pt-inspector-group-title">Lighting</div>
          <label class="pt-inspector-range"><span>Key light <output>${this.lightingState.keyIntensity.toFixed(2)}</output></span><input type="range" min=".1" max="5" step=".05" data-pt-light="key" value="${this.lightingState.keyIntensity}"/></label>
          <label class="pt-inspector-range"><span>Ambient intensity <output>${this.lightingState.ambientIntensity.toFixed(2)}</output></span><input type="range" min=".1" max="3" step=".05" data-pt-light="ambient" value="${this.lightingState.ambientIntensity}"/></label>
          <label class="pt-inspector-range"><span>Shadow softness <output>${this.lightingState.shadowSoftness.toFixed(1)}</output></span><input type="range" min=".1" max="10" step=".1" data-pt-light="softness" value="${this.lightingState.shadowSoftness}"/></label>
          <label class="pt-inspector-range"><span>Light direction <output>${Math.round(this.lightingState.keyAngle*180/Math.PI)}°</output></span><input type="range" min="-180" max="180" step="1" data-pt-light="angle" value="${this.lightingState.keyAngle*180/Math.PI}"/></label>
          <button type="button" class="pt-inspector-reset" id="ptResetLighting">Reset lighting</button>
        </section>`}
      <section class="pt-inspector-section pt-inspector-quick"><div class="pt-inspector-group-title">Editing</div>
        <button type="button" data-pt-inspector-tab="materials">Materials</button>
        <button type="button" data-pt-inspector-tab="lighting">Lighting &amp; sky</button>
        <button type="button" data-pt-inspector-tab="assets">Assets</button>
      </section>`;
    this.inspectorEl.querySelector('#ptInspectorClose')?.addEventListener('click',()=>{this.inspectorOpen=false;this.renderInspectorDock();});
    this.inspectorEl.querySelectorAll<HTMLInputElement>('[data-pt-field]').forEach(input=>input.addEventListener('change',()=>{
      const key=input.dataset.ptField;
      if(!selected||!key||!Number.isFinite(input.valueAsNumber))return;
      if(key==='scale'&&(input.valueAsNumber<.25||input.valueAsNumber>4))return;
      this.callbacks.onInspectorChange({[key]:input.valueAsNumber});
    }));
    this.inspectorEl.querySelector<HTMLInputElement>('#ptSelectedVisible')?.addEventListener('change',event=>{
      this.callbacks.onInspectorChange({visible:(event.target as HTMLInputElement).checked});
    });
    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-pt-object]').forEach(button=>button.addEventListener('click',()=>{
      if(button.dataset.ptObject==='focus')this.callbacks.onFocusSelectedProp();
      if(button.dataset.ptObject==='rotate')this.callbacks.onRotateSelectedProp();
      if(button.dataset.ptObject==='delete')this.callbacks.onDeleteSelectedProp();
    }));
    this.inspectorEl.querySelector<HTMLSelectElement>('#ptInspectorEnvironment')?.addEventListener('change',event=>{
      this.callbacks.onSelectEnvironment((event.target as HTMLSelectElement).value as EnvironmentLevelId);
    });
    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-pt-mood]').forEach(button=>button.addEventListener('click',()=>{
      this.callbacks.onSelectMood(button.dataset.ptMood as AtmosphereMoodId);
    }));
    this.inspectorEl.querySelectorAll<HTMLInputElement>('[data-pt-light]').forEach(input=>input.addEventListener('input',()=>{
      const value=input.valueAsNumber;
      input.closest('label')?.querySelector('output')?.replaceChildren(document.createTextNode(input.dataset.ptLight==='angle'?String(Math.round(value))+'°':value.toFixed(2)));
      if(input.dataset.ptLight==='key'){this.lightingState.keyIntensity=value;this.callbacks.onKeyIntensityChange(value);}
      if(input.dataset.ptLight==='ambient'){this.lightingState.ambientIntensity=value;this.callbacks.onAmbientIntensityChange(value);}
      if(input.dataset.ptLight==='softness'){this.lightingState.shadowSoftness=value;this.callbacks.onShadowSoftnessChange(value);}
      if(input.dataset.ptLight==='angle'){this.lightingState.keyAngle=value*Math.PI/180;this.callbacks.onLightAngleChange(value*Math.PI/180);}
    }));
    this.inspectorEl.querySelector('#ptResetLighting')?.addEventListener('click',()=>this.callbacks.onResetLighting());
    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-pt-inspector-tab]').forEach(button=>button.addEventListener('click',()=>{
      this.openTab(button.dataset.ptInspectorTab as SideTab);
    }));
  }

  private saveDesign(): void {
    try {window.localStorage.setItem('primetech.design.canvas.v1',JSON.stringify(this.designItems));}
    catch {
      this.showToast('Design storage is full. Your changes remain open, but export the document before leaving.');
    }
  }

  private duplicateSelectedDesignLayer(): void {
    const selected=this.designItems.find(item=>item.id===this.selectedDesignId);
    if(!selected)return;
    const duplicate={...selected,id:'design:copy:'+Date.now(),x:selected.x+24,y:selected.y+24};
    this.designItems.push(duplicate);
    this.selectedDesignId=duplicate.id;
    this.saveDesign();
    this.renderModeContent();
  }

  private renderModeContent(): void {
    if(!this.modeContentEl)return;
    this.modeContentEl.hidden=this.studioMode==='scene';
    if(this.studioMode==='scene'){this.modeContentEl.replaceChildren();return;}
    if(this.studioMode==='design'){
      const selected=this.designItems.find(item=>item.id===this.selectedDesignId);
      this.modeContentEl.innerHTML=`
        <section class="pt-design-workspace" data-has-selection="${selected?'true':'false'}" aria-label="PrimeTech Design canvas">
          <aside class="pt-design-layers"><header><strong>Layers</strong><small>${this.designItems.length} objects</small></header>
            ${this.designItems.length?this.designItems.map(item=>'<button type="button" data-design-select="'+escapeHtml(item.id)+'" class="'+(item.id===this.selectedDesignId?'is-selected':'')+'">'+escapeHtml(item.kind==='text'?(item.text||'Text'):item.kind==='frame'?'Frame':item.kind==='image'?'Image':'Rectangle')+'</button>').join(''):'<p>Use the toolbar to create your first layer.</p>'}
            <button type="button" id="ptDesignImport">Import image</button>
            <input type="file" id="ptDesignUpload" accept="image/png,image/jpeg,image/webp,image/gif" hidden/>
          </aside>
          <div class="pt-design-board">
            <div class="pt-design-toolbar" role="toolbar" aria-label="Canvas creation tools">
              ${([['select','Select'],['frame','Frame'],['rectangle','Rectangle'],['text','Text']] as const).map(([id,label])=>'<button type="button" data-design-tool="'+id+'" aria-label="'+label+'" class="'+(this.designTool===id?'is-active':'')+'">'+(id==='select'?'↖':id==='frame'?'▣':id==='rectangle'?'▢':'T')+'</button>').join('')}
              <button type="button" id="ptDesignImageTool" aria-label="Import image" title="Import image">▧</button>
            </div>
            <div class="pt-design-stage" id="ptDesignStage" role="group" aria-label="Design objects">
              ${this.designItems.map(item=>'<div tabindex="0" role="button" aria-label="'+escapeHtml((item.kind==='text'?item.text:item.kind)||'Design object')+'" data-design-object="'+escapeHtml(item.id)+'" class="pt-design-object pt-design-'+item.kind+(item.id===this.selectedDesignId?' is-selected':'')+'" style="left:'+item.x+'px;top:'+item.y+'px;width:'+item.width+'px;height:'+item.height+'px;background:'+(item.kind==='text'||item.kind==='image'?'transparent':item.color)+';">'+(item.kind==='text'?escapeHtml(item.text||'Text'):item.kind==='image'&&item.src?'<img src="'+escapeHtml(item.src)+'" alt="" draggable="false"/>':'')+'</div>').join('')}
            </div>
            <div class="pt-design-board-footer"><span>Design · ${this.designItems.length} layers</span><button type="button" id="ptDesignExport">Export document</button></div>
          </div>
          <aside class="pt-design-properties"><header><strong>${selected?'Layer':'Page'}</strong><small>${selected?escapeHtml(selected.kind):'Design document'}</small></header>
            ${selected?`
              ${selected.kind!=='image'?`<label>Color <input type="color" id="ptDesignColor" value="${selected.color}"/></label>`:''}
              <div class="pt-design-field-grid">${([['X','x'],['Y','y'],['W','width'],['H','height']] as const).map(([label,key])=>'<label>'+label+'<input type="number" data-design-field="'+key+'" value="'+selected[key]+'"/></label>').join('')}</div>
              ${selected.kind==='text'?'<label>Text <textarea id="ptDesignText">'+escapeHtml(selected.text||'')+'</textarea></label>':''}
              <button type="button" id="ptDesignDuplicate">Duplicate layer</button>
              <button type="button" id="ptDesignDelete">Delete selected layer</button>`:`<p>Select a layer to edit its position, size and appearance.</p>`}
          </aside>
        </section>`;
      this.modeContentEl.querySelectorAll<HTMLButtonElement>('[data-design-tool]').forEach(button=>button.addEventListener('click',()=>{
        const tool=button.dataset.designTool as typeof this.designTool;
        this.designTool=tool;
        if(tool!=='select'){
          const idx=this.designItems.length+1;
          const item={id:'design:'+Date.now()+':'+idx,kind:tool as 'frame'|'rectangle'|'text',x:140+idx*10,y:100+idx*8,width:tool==='text'?230:tool==='frame'?400:200,height:tool==='text'?56:tool==='frame'?280:130,color:tool==='frame'?'#ffffff':'#6699ff',...(tool==='text'?{text:'Text layer'}:{})};
          this.designItems.push(item);
          this.selectedDesignId=item.id;
          this.designTool='select';
          this.saveDesign();
        }
        this.renderModeContent();
      }));
      this.modeContentEl.querySelectorAll<HTMLButtonElement>('[data-design-select]').forEach(button=>button.addEventListener('click',()=>{this.selectedDesignId=button.dataset.designSelect||null;this.renderModeContent();}));
      this.modeContentEl.querySelectorAll<HTMLElement>('[data-design-object]').forEach(el=>el.addEventListener('pointerdown',event=>{
        if(event.button!==0)return;
        event.preventDefault();event.stopPropagation();
        const item=this.designItems.find(item=>item.id===el.dataset.designObject);
        if(!item)return;
        this.selectedDesignId=item.id;
        this.modeContentEl.querySelectorAll('.pt-design-object').forEach(n=>n.classList.toggle('is-selected',n===el));
        const origin={x:event.clientX,y:event.clientY,left:item.x,top:item.y};
        el.setPointerCapture(event.pointerId);
        const move=(next:PointerEvent)=>{
          item.x=Math.round(Math.max(0,origin.left+next.clientX-origin.x));
          item.y=Math.round(Math.max(0,origin.top+next.clientY-origin.y));
          el.style.left=item.x+'px';el.style.top=item.y+'px';
        };
        const finish=()=>{
          el.removeEventListener('pointermove',move);
          el.removeEventListener('pointerup',finish);
          el.removeEventListener('pointercancel',finish);
          this.saveDesign();this.renderModeContent();
        };
        el.addEventListener('pointermove',move);
        el.addEventListener('pointerup',finish);
        el.addEventListener('pointercancel',finish);
      }));
      this.modeContentEl.querySelectorAll<HTMLInputElement>('[data-design-field]').forEach(input=>input.addEventListener('change',()=>{
        const item=this.designItems.find(item=>item.id===this.selectedDesignId);
        const key=input.dataset.designField as 'x'|'y'|'width'|'height';
        if(!item||!['x','y','width','height'].includes(key)||!Number.isFinite(input.valueAsNumber))return;
        item[key]=Math.max(key==='x'||key==='y'?0:10,Math.round(input.valueAsNumber));
        this.saveDesign();this.renderModeContent();
      }));
      this.modeContentEl.querySelector<HTMLInputElement>('#ptDesignColor')?.addEventListener('input',event=>{
        const item=this.designItems.find(item=>item.id===this.selectedDesignId);
        if(item){item.color=(event.target as HTMLInputElement).value;this.saveDesign();this.renderModeContent();}
      });
      this.modeContentEl.querySelector<HTMLTextAreaElement>('#ptDesignText')?.addEventListener('change',event=>{
        const item=this.designItems.find(item=>item.id===this.selectedDesignId);
        if(item){item.text=(event.target as HTMLTextAreaElement).value;this.saveDesign();this.renderModeContent();}
      });
      this.modeContentEl.querySelector('#ptDesignDuplicate')?.addEventListener('click',()=>this.duplicateSelectedDesignLayer());
      this.modeContentEl.querySelector('#ptDesignDelete')?.addEventListener('click',()=>{
        this.designItems=this.designItems.filter(item=>item.id!==this.selectedDesignId);
        this.selectedDesignId=null;this.saveDesign();this.renderModeContent();
      });
      const uploadInput=this.modeContentEl.querySelector<HTMLInputElement>('#ptDesignUpload');
      const chooseImage=()=>uploadInput?.click();
      this.modeContentEl.querySelector('#ptDesignImport')?.addEventListener('click',chooseImage);
      this.modeContentEl.querySelector('#ptDesignImageTool')?.addEventListener('click',chooseImage);
      uploadInput?.addEventListener('change',async()=>{
        const file=uploadInput.files?.[0];
        uploadInput.value='';
        if(!file)return;
        if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||file.size>12_000_000){
          this.showToast('Import a PNG, JPEG, WebP or GIF image under 12 MB.');
          return;
        }
        try {
          const source=await new Promise<string>((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(String(reader.result||''));
            reader.onerror=()=>reject(reader.error);
            reader.readAsDataURL(file);
          });
          const image=await createImageBitmap(file);
          const ratio=Math.min(1,480/Math.max(image.width,1),320/Math.max(image.height,1));
          const width=Math.max(20,Math.round(image.width*ratio));
          const height=Math.max(20,Math.round(image.height*ratio));
          image.close();
          const item={id:'design:image:'+Date.now(),kind:'image' as const,x:175,y:110,width,height,color:'#ffffff',src:source,text:file.name};
          this.designItems.push(item);
          this.selectedDesignId=item.id;
          this.saveDesign();
          this.renderModeContent();
        }catch(error){
          this.showToast(error instanceof Error?error.message:'Could not load the image.');
        }
      });
      this.modeContentEl.querySelector('#ptDesignExport')?.addEventListener('click',()=>{
        const blob=new Blob([JSON.stringify({format:'primetech.design.v1',layers:this.designItems},null,2)],{type:'application/json'});
        const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='primetech-design.json';a.click();URL.revokeObjectURL(url);
      });
      return;
    }
    const assets=this.mediaAssets.filter(a=>['model','bim','image'].includes(a.category));
    const bundled=SHOWCASE_GLB_ASSETS;
    const templates=this.studioTemplates.filter(t=>t.status!=='archived');
    this.modeContentEl.innerHTML=`
      <section class="pt-generate-workspace" aria-label="PrimeTech model and template gallery">
        <header><div><small>PRIMETECH / LIBRARY</small><h1>Models &amp; templates</h1><p>Find a source model or reusable template, then open it in your 3D scene.</p></div>
          <button type="button" id="ptGenerateImport">Import 3D asset</button></header>
        <div class="pt-generate-filters"><label>Search models <input type="search" id="ptGenerateSearch" placeholder="Search imported models and templates" value="${escapeHtml(this.generateQuery)}"/></label>
          ${([['all','All'],['models','Models'],['templates','Templates']] as const).map(([id,label])=>'<button type="button" data-generate-filter="'+id+'" class="'+(this.generateFilter===id?'is-active':'')+'">'+label+'</button>').join('')}</div>
        <div class="pt-generate-grid">
          ${(this.generateFilter!=='templates'?bundled:[]).map(model=>'<article class="pt-model-card" data-bundled-asset="'+escapeHtml(model.url)+'" data-search="'+escapeHtml((model.title+' '+model.description).toLowerCase())+'"><div class="pt-model-cover"><span>◇</span><img data-model-preview="'+escapeHtml(model.url)+'" alt="" hidden/></div><strong>'+escapeHtml(model.title)+'</strong><small>GLB · bundled source model</small><button type="button" data-place-bundled="'+escapeHtml(model.id)+'">Add to scene</button></article>').join('')}
          ${(this.generateFilter!=='templates'?assets:[]).map(asset=>'<article class="pt-model-card" data-search="'+escapeHtml((asset.name+' '+asset.category).toLowerCase())+'"><div class="pt-model-cover">'+(asset.dataUrl&&asset.category==='image'?'<img src="'+asset.dataUrl+'" alt=""/>':'<span>◇</span>')+'</div><strong>'+escapeHtml(asset.name)+'</strong><small>'+escapeHtml(asset.category.toUpperCase())+'</small><button type="button" data-place-model="'+escapeHtml(asset.id)+'">Add to scene</button></article>').join('')}
          ${(this.generateFilter!=='models'?templates:[]).map(template=>'<article class="pt-model-card" data-search="'+escapeHtml((template.title+' '+template.category+' '+template.tags.join(' ')).toLowerCase())+'"><div class="pt-model-cover"><span>▧</span></div><strong>'+escapeHtml(template.title)+'</strong><small>'+escapeHtml(template.resource_kind+' · '+template.category)+'</small><button type="button" data-open-template="'+escapeHtml(template.id)+'">Use template</button></article>').join('')}
        </div>
        ${!assets.length&&!templates.length?'<div class="pt-model-empty">Your model library has no imported assets yet. Import a GLB, glTF, or IFC file to start.</div>':''}
      </section>`;
    void import('./GlbGalleryPreview.ts').then(module=>module.renderGlbGalleryPreviews(this.modeContentEl)).catch(()=>{});
    this.modeContentEl.querySelectorAll<HTMLButtonElement>('[data-place-bundled]').forEach(button=>button.addEventListener('click',async()=>{
      const model=SHOWCASE_GLB_ASSETS.find(item=>item.id===button.dataset.placeBundled);
      if(!model)return;
      button.disabled=true;button.textContent='Importing…';
      try {
        const response=await fetch(model.url);
        if(!response.ok)throw new Error('Model could not be loaded ('+response.status+')');
        const blob=await response.blob();
        await this.callbacks.onImportFiles([new File([blob],model.filename,{type:'model/gltf-binary'})]);
        this.studioMode='scene';this.collapsed=false;this.activeTab='objects';
        this.applyLayoutState();this.render();
      } catch(error) {
        this.showToast(error instanceof Error?error.message:'Model import failed.');
        button.disabled=false;button.textContent='Add to scene';
      }
    }));
    const query=this.modeContentEl.querySelector<HTMLInputElement>('#ptGenerateSearch');
    query?.addEventListener('input',()=>{
      this.generateQuery=query.value;
      this.modeContentEl.querySelectorAll<HTMLElement>('.pt-model-card').forEach(card=>{
        card.hidden=!(card.dataset.search||'').includes(this.generateQuery.trim().toLowerCase());
      });
    });
    if(this.generateQuery)query?.dispatchEvent(new Event('input'));
    this.modeContentEl.querySelectorAll<HTMLButtonElement>('[data-generate-filter]').forEach(button=>button.addEventListener('click',()=>{
      this.generateFilter=button.dataset.generateFilter as typeof this.generateFilter;
      this.renderModeContent();
    }));
    this.modeContentEl.querySelectorAll<HTMLButtonElement>('[data-place-model]').forEach(button=>button.addEventListener('click',()=>{
      const id=button.dataset.placeModel;
      if(!id)return;
      this.studioMode='scene';this.activeTab='objects';this.collapsed=false;this.applyLayoutState();this.render();this.callbacks.onPlaceMediaAsset(id);
    }));
    this.modeContentEl.querySelectorAll<HTMLButtonElement>('[data-open-template]').forEach(button=>button.addEventListener('click',()=>{
      const template=this.studioTemplates.find(item=>item.id===button.dataset.openTemplate);
      if(!template)return;
      this.studioMode='scene';this.activeTab='objects';this.collapsed=false;this.applyLayoutState();this.render();this.callbacks.onApplyTemplateRecord(template);
    }));
    this.modeContentEl.querySelector('#ptGenerateImport')?.addEventListener('click',()=>{
      this.root.querySelector<HTMLInputElement>('#wsHudFileInput')?.click();
    });
  }

  private render(): void {
    this.updateBrandStatus();
    this.renderHeaderState();
    this.renderBody();
    this.renderTimelineBar();
    this.renderInspectorDock();
    this.renderModeContent();
  }

  private renderTimelineBar(): void {
    this.timelineBarEl.classList.toggle('is-collapsed', this.timelineCollapsed);
    if (this.timelineCollapsed) {
      this.timelineBarEl.innerHTML = `
        <button type="button" class="ws-mini-btn" id="wsTimelineToggleBtn">Timeline (${this.beats.length}) ▲</button>
      `;
    } else {
      const activeBeat = this.beats[this.activeBeatIndex];
      const tracksHtml = this.beats
        .map((b, i) => {
          const isCurrent = i === this.activeBeatIndex;
          const isPlaying = this.isPlayingMovie && i === this.playingBeatIndex;
          return `
            <button type="button" class="ws-tl-beat ${isCurrent ? 'is-active' : ''} ${
              isPlaying ? 'is-playing' : ''
            }" data-tl-beat="${i}" title="${escapeHtml(b.script)}">
              <span>${escapeHtml(b.title)}</span>
              <small style="opacity:0.7">${b.durationSec || 4}s</small>
            </button>
          `;
        })
        .join('');

      this.timelineBarEl.innerHTML = `
        <button type="button" class="ws-mini-btn" id="wsTimelineToggleBtn" title="Collapse Timeline">▼</button>
        <div class="ws-timeline-tracks">${tracksHtml}</div>
        <button type="button" class="ws-mini-btn" id="wsTlPrevMove" title="Move beat earlier" ${
          this.activeBeatIndex <= 0 ? 'disabled' : ''
        }>←</button>
        <button type="button" class="ws-mini-btn" id="wsTlNextMove" title="Move beat later" ${
          this.activeBeatIndex >= this.beats.length - 1 ? 'disabled' : ''
        }>→</button>
        <button type="button" class="ws-mini-btn" id="wsTlMuteBeat" title="Toggle beat voiceover mute">${
          activeBeat?.muted ? 'Unmute' : 'Mute'
        }</button>
        <button type="button" class="ws-mini-btn ws-mini-accent" id="wsTlAddBeat">+ Beat</button>
      `;
    }

    this.timelineBarEl
      .querySelector('#wsTimelineToggleBtn')
      ?.addEventListener('click', () => {
        this.timelineCollapsed = !this.timelineCollapsed;
        this.renderTimelineBar();
      });

    this.timelineBarEl
      .querySelectorAll<HTMLButtonElement>('[data-tl-beat]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.tlBeat);
          if (!Number.isNaN(idx) && this.beats[idx]) {
            this.activeBeatIndex = idx;
            this.callbacks.onPreviewBeat(this.beats[idx]);
            this.render();
          }
        });
      });

    this.timelineBarEl.querySelector('#wsTlPrevMove')?.addEventListener('click', () => {
      this.moveBeat(this.activeBeatIndex, -1);
    });
    this.timelineBarEl.querySelector('#wsTlNextMove')?.addEventListener('click', () => {
      this.moveBeat(this.activeBeatIndex, 1);
    });
    this.timelineBarEl.querySelector('#wsTlMuteBeat')?.addEventListener('click', () => {
      const beat = this.beats[this.activeBeatIndex];
      if (!beat) return;
      beat.muted = !beat.muted;
      this.callbacks.onProjectStateChange();
      this.renderTimelineBar();
    });
    this.timelineBarEl.querySelector('#wsTlAddBeat')?.addEventListener('click', () => {
      this.appendBlankBeat();
    });
  }

  private renderBody(): void {
    if (this.viewMode === 'canvas') {
      this.sideBodyEl.innerHTML = `<div class="ws-canvas-well" id="wsCanvasMount"></div>`;
      const mount = this.sideBodyEl.querySelector('#wsCanvasMount') as HTMLDivElement;
      this.renderFlowCanvas(mount);
      return;
    }

    if (this.viewMode === 'split') {
      this.sideBodyEl.innerHTML = `
        <div class="ws-split-top" id="wsPanelMount"></div>
        <div class="ws-canvas-well ws-split-bottom" id="wsCanvasMount"></div>
      `;
      const panelMount = this.sideBodyEl.querySelector('#wsPanelMount') as HTMLDivElement;
      const canvasMount = this.sideBodyEl.querySelector('#wsCanvasMount') as HTMLDivElement;
      this.renderActivePanel(panelMount);
      this.renderFlowCanvas(canvasMount);
      return;
    }

    this.sideBodyEl.innerHTML = `<div class="ws-panel-full" id="wsPanelMount"></div>`;
    const panelMount = this.sideBodyEl.querySelector('#wsPanelMount') as HTMLDivElement;
    this.renderActivePanel(panelMount);
  }

  private renderActivePanel(container: HTMLElement): void {
    if (this.activeTab === 'sam') {
      this.renderSamPanel(container);
    } else if (this.activeTab === 'objects') {
      this.renderObjectsPanel(container);
    } else if (this.activeTab === 'scenery') {
      this.renderSceneryPanel(container);
    } else if (this.activeTab === 'materials') {
      this.renderMaterialsPanel(container);
    } else if (this.activeTab === 'lighting') {
      this.renderLightingPanel(container);
    } else if (this.activeTab === 'assets') {
      this.renderAssetsPanel(container);
    } else {
      this.renderWalkthroughPanel(container);
    }
  }

  private renderFlowCanvas(container: HTMLElement): void {
    const subjLabel = SUBJECT_LIST.find((s) => s.id === this.activeSubject)?.label || 'Astrolabe';
    const envLabel =
      ENVIRONMENT_LEVELS.find((e) => e.id === this.activeEnvironment)?.label || 'Soundstage';
    const moodObj = ATMOSPHERE_LIST.find((m) => m.id === this.activeMood) || ATMOSPHERE_LIST[0];
    const images = this.getDroppedImages();

    const inspoThumbs =
      images.length > 0
        ? images
            .map(
              (img) => `
              <button type="button" class="ws-art-thumb" data-canvas-place-img="${escapeHtml(
                img.id
              )}" title="Click to place ${escapeHtml(img.name)} in 3D">
                <img src="${img.dataUrl}" alt="${escapeHtml(img.name)}" referrerpolicy="no-referrer" />
                <span>${escapeHtml(img.name.slice(0, 12))}</span>
              </button>
            `
            )
            .join('')
        : `<span class="ws-muted-note">Drop images, GLBs, BIM (.ifc), videos, or audio onto SamScene.</span>`;

    const beatCardsHtml = this.beats
      .map((b, i) => {
        const moodColor = ATMOSPHERE_LIST.find((m) => m.id === b.mood)?.swatchHex || '#0A84FF';
        const isCurrent = i === this.activeBeatIndex;
        const isPlaying = this.isPlayingMovie && i === this.playingBeatIndex;
        return `
          <div class="ws-artboard ${isCurrent ? 'is-selected' : ''} ${
            isPlaying ? 'is-playing' : ''
          }" data-canvas-beat="${i}">
            <div class="ws-artboard-head">
              <span class="ws-artboard-title">${escapeHtml(b.title)}</span>
              <span class="ws-mood-dot" style="background:${moodColor}" title="Mood: ${escapeHtml(
                b.mood
              )}"></span>
            </div>
            <div class="ws-artboard-tags">
              <span class="ws-tag">${escapeHtml(b.cameraShot)}</span>
              <span class="ws-tag">${escapeHtml(b.transitionType)}</span>
              <span class="ws-tag">${escapeHtml(b.voiceName)}</span>
              ${b.muted ? '<span class="ws-tag">Muted</span>' : ''}
            </div>
            <p class="ws-artboard-script">${escapeHtml(b.script)}</p>
            <div class="ws-artboard-actions">
              <button type="button" class="ws-mini-btn" data-canvas-preview="${i}">Preview Shot</button>
              <button type="button" class="ws-mini-btn ws-mini-accent" data-canvas-speak="${i}">SamSpeak</button>
            </div>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="ws-canvas-toolbar">
        <span class="ws-canvas-label">SAMSCENE CREATIVITY FLOW</span>
        <div class="ws-row-gap">
          <button type="button" class="ws-mini-btn" id="wsCanvasAddBeat">+ Beat</button>
          <button type="button" class="ws-mini-btn ws-mini-accent" id="wsCanvasPlayAll">${
            this.isPlayingMovie ? 'Stop Movie' : 'Play Flow'
          }</button>
        </div>
      </div>

      <div class="ws-artboard ws-artboard-meta">
        <div class="ws-artboard-head">
          <span class="ws-artboard-title">00 • Scene Context</span>
          <span class="ws-tag">${escapeHtml(envLabel)} • ${escapeHtml(subjLabel)} • ${escapeHtml(
            moodObj.label
          )}</span>
        </div>
        <div class="ws-art-thumb-row">${inspoThumbs}</div>
      </div>

      <div class="ws-flow-cards-list">${beatCardsHtml}</div>
    `;

    container.querySelector('#wsCanvasAddBeat')?.addEventListener('click', () => {
      this.appendBlankBeat();
    });

    container.querySelector('#wsCanvasPlayAll')?.addEventListener('click', () => {
      if (this.isPlayingMovie) {
        this.callbacks.onStopMovie();
      } else {
        this.callbacks.onPlayMovie(this.beats, this.activeBeatIndex);
      }
    });

    container.querySelectorAll<HTMLButtonElement>('[data-canvas-place-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const asset = images.find((img) => img.id === btn.dataset.canvasPlaceImg);
        if (asset) {
          this.callbacks.onArmImageInScene(asset);
          this.setArmedPlacement(asset.name);
        }
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-canvas-preview]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.canvasPreview);
        if (!Number.isNaN(idx) && this.beats[idx]) {
          this.activeBeatIndex = idx;
          this.callbacks.onPreviewBeat(this.beats[idx]);
          this.render();
        }
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-canvas-speak]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.canvasSpeak);
        if (!Number.isNaN(idx) && this.beats[idx]) {
          this.activeBeatIndex = idx;
          this.callbacks.onPreviewBeat(this.beats[idx]);
          void this.callbacks.onSpeakBeat(this.beats[idx]);
          this.render();
        }
      });
    });

    container.querySelectorAll<HTMLElement>('[data-canvas-beat]').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.canvasBeat);
        if (!Number.isNaN(idx) && this.beats[idx]) {
          this.activeBeatIndex = idx;
          this.callbacks.onPreviewBeat(this.beats[idx]);
          this.render();
        }
      });
    });
  }

  private renderSamPanel(container: HTMLElement): void {
    const beat = this.beats[this.activeBeatIndex] || this.beats[0];
    const images = this.getDroppedImages();
    const audioAssets = this.mediaAssets.filter((a) => a.category === 'audio');
    const envLabel =
      ENVIRONMENT_LEVELS.find((e) => e.id === this.activeEnvironment)?.label || 'Soundstage';
    const subjLabel = SUBJECT_LIST.find((s) => s.id === this.activeSubject)?.label || 'Astrolabe';

    const beatPillsHtml = this.beats
      .map((b, i) => {
        const isCurrent = i === this.activeBeatIndex;
        const isPlaying = this.isPlayingMovie && i === this.playingBeatIndex;
        return `
          <button type="button" class="ws-beat-pill ${isCurrent ? 'is-active' : ''} ${
            isPlaying ? 'is-playing' : ''
          }" data-beat-index="${i}">
            <strong>${escapeHtml(b.title)}</strong>
            <span>${escapeHtml(b.transitionType)} • ${escapeHtml(b.voiceName)}</span>
          </button>
        `;
      })
      .join('');

    const thumbsHtml = images
      .map(
        (img) => `
        <div class="ws-thumb-card">
          <img src="${img.dataUrl}" alt="${escapeHtml(img.name)}" referrerpolicy="no-referrer" />
          <div class="ws-thumb-actions">
            <button type="button" class="ws-mini-btn" data-place-img="${escapeHtml(img.id)}">3D</button>
            <button type="button" class="ws-mini-btn" data-remove-img="${escapeHtml(img.id)}">×</button>
          </div>
        </div>
      `
      )
      .join('');

    container.innerHTML = `
      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">miniAgentSam Composer</span>
          <span class="ws-muted-note">Contextual to Scene &amp; SamSpeak</span>
        </div>
        <div class="ws-context-bar">
          <span>Level: <strong>${escapeHtml(envLabel)}</strong></span>
          <span>• Subject: <strong>${escapeHtml(subjLabel)}</strong></span>
          <span>• Voice: <strong>${escapeHtml(beat?.voiceName || this.voiceName)}</strong></span>
          <span>• Media: <strong>${this.mediaAssets.length}</strong></span>
        </div>
        <textarea class="ws-textarea" id="wsPromptInput" rows="2" placeholder="Compose a guided walkthrough, audio cues, lighting transitions, or attach assets...">${escapeHtml(
          this.promptDraft
        )}</textarea>
        <div class="ws-row-gap">
          <label class="ws-dropzone">
            <input type="file" id="wsFileInput" accept="${MULTI_FILE_ACCEPT}" multiple hidden />
            <span>+ Import Media / 3D / BIM</span>
          </label>
          <button type="button" class="ws-btn ws-btn-primary" id="wsComposeBtn" ${
            this.isComposing ? 'disabled' : ''
          }>
            ${this.isComposing ? 'Composing...' : 'Compose Story'}
          </button>
        </div>
        ${images.length > 0 ? `<div class="ws-thumb-strip">${thumbsHtml}</div>` : ''}
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Storyboard Beats (${this.beats.length})</span>
          <button type="button" class="ws-mini-btn" id="wsAddBeatBtn">+ Add Beat</button>
        </div>
        <div class="ws-beat-strip">${beatPillsHtml}</div>

        ${
          beat
            ? `
          <div class="ws-beat-editor">
            <div class="ws-row-gap">
              <input type="text" class="ws-input ws-flex-1" id="wsBeatTitle" value="${escapeHtml(
                beat.title
              )}" placeholder="Beat title" />
              <button type="button" class="ws-btn ws-btn-primary" id="wsSpeakBeatBtn">SamSpeak</button>
              <button type="button" class="ws-btn ws-btn-ghost" id="wsDeleteBeatBtn" ${
                this.beats.length <= 1 ? 'disabled' : ''
              }>Del</button>
            </div>
            <div class="ws-grid-3">
              <select class="ws-select" id="wsBeatShot" title="Camera Shot">
                ${CAMERA_SHOTS.map(
                  (s) =>
                    `<option value="${s.id}" ${s.id === beat.cameraShot ? 'selected' : ''}>${escapeHtml(
                      s.label
                    )}</option>`
                ).join('')}
              </select>
              <select class="ws-select" id="wsBeatTransition" title="Camera Transition">
                ${TRANSITION_OPTIONS.map(
                  (t) =>
                    `<option value="${t.id}" ${
                      t.id === beat.transitionType ? 'selected' : ''
                    }>${escapeHtml(t.label)}</option>`
                ).join('')}
              </select>
              <select class="ws-select" id="wsBeatMood" title="Atmosphere Mood">
                ${ATMOSPHERE_LIST.map(
                  (m) =>
                    `<option value="${m.id}" ${m.id === beat.mood ? 'selected' : ''}>${escapeHtml(
                      m.label
                    )}</option>`
                ).join('')}
              </select>
            </div>
            <div class="ws-grid-2">
              <select class="ws-select" id="wsBeatMode">
                <option value="single" ${beat.ttsMode === 'single' ? 'selected' : ''}>Single Voice</option>
                <option value="dual" ${beat.ttsMode === 'dual' ? 'selected' : ''}>Dual (Alex &amp; Sam)</option>
              </select>
              <select class="ws-select" id="wsBeatVoice">
                ${VOICE_OPTIONS.map(
                  (v) =>
                    `<option value="${v.name}" ${v.name === beat.voiceName ? 'selected' : ''}>${
                      v.name
                    } (${v.tone})</option>`
                ).join('')}
              </select>
            </div>
            <div class="ws-row-gap">
              <input type="text" class="ws-input ws-flex-1" id="wsBeatStyle" value="${escapeHtml(
                beat.voiceStyle
              )}" placeholder="Voice direction" />
              <label class="ws-inline-slider">
                <span>Explode</span>
                <input type="range" id="wsBeatExplode" min="0" max="1" step="0.05" value="${
                  beat.explodeAmount
                }" />
              </label>
            </div>
            ${
              audioAssets.length > 0
                ? `
              <select class="ws-select" id="wsBeatAudioClip" title="Optional imported audio clip for this beat">
                <option value="">Voiceover (SamSpeak TTS)</option>
                ${audioAssets
                  .map(
                    (a) =>
                      `<option value="${escapeHtml(a.id)}" ${
                        a.id === beat.audioAssetId ? 'selected' : ''
                      }>Audio Clip: ${escapeHtml(a.name)}</option>`
                  )
                  .join('')}
              </select>
            `
                : ''
            }
            <textarea class="ws-textarea" id="wsBeatScript" rows="2">${escapeHtml(
              beat.script
            )}</textarea>
          </div>
        `
            : ''
        }
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Character Studio (Image → 3D Actor)</span>
          <span class="ws-muted-note">Cartoon / Feature 3D</span>
        </div>
        <textarea class="ws-textarea" id="wsCharPrompt" rows="2" placeholder="Describe a character, or select an uploaded image below to turn into a 3D cartoon actor...">${escapeHtml(
          this.characterPrompt
        )}</textarea>
        <div class="ws-row-gap">
          <select class="ws-select ws-flex-1" id="wsCharStyle">
            ${CHARACTER_STYLE_PRESETS.map(
              (p) =>
                `<option value="${p.id}" ${
                  p.id === this.characterStylePreset ? 'selected' : ''
                }>${escapeHtml(p.label)}</option>`
            ).join('')}
          </select>
          <button type="button" class="ws-btn ws-btn-primary" id="wsGenCharBtn" ${
            this.isGeneratingCharacter ? 'disabled' : ''
          }>${this.isGeneratingCharacter ? 'Rigging Actor...' : 'Create 3D Actor'}</button>
        </div>
        <div class="ws-row-between">
          <label class="ws-muted-note" style="display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="wsCharGenPortrait" ${this.charGenPortrait ? 'checked' : ''} />
            Cinematic Portrait
          </label>
          <label class="ws-muted-note" style="display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="wsCharGenVideo" ${this.charGenVideo ? 'checked' : ''} />
            Animate Clip
          </label>
        </div>
        ${
          images.length > 0
            ? `
          <div class="ws-chip-row">
            ${images
              .map((img) => {
                const selected = this.selectedCharRefAssetIds.includes(img.id);
                return `<button type="button" class="ws-chip ${
                  selected ? 'is-active' : ''
                }" data-char-ref-img="${escapeHtml(img.id)}">Ref: ${escapeHtml(
                  img.name.slice(0, 14)
                )}</button>`;
              })
              .join('')}
          </div>
        `
            : ''
        }
        ${
          this.generatedCharacters.length > 0
            ? `
          <div class="ws-char-list">
            ${this.generatedCharacters
              .map(
                (ch) => `
              <div class="ws-char-card">
                ${
                  ch.portraitDataUrl
                    ? `<img class="ws-char-portrait" src="${ch.portraitDataUrl}" alt="${escapeHtml(
                        ch.name
                      )}" referrerpolicy="no-referrer" />`
                    : ''
                }
                <div class="ws-char-meta">
                  <strong>${escapeHtml(ch.name)}</strong>
                  <span>${escapeHtml(ch.archetype)} • ${escapeHtml(ch.voiceName)}</span>
                  <div class="ws-row-gap">
                    <button type="button" class="ws-mini-btn ws-mini-accent" data-char-place="${escapeHtml(
                      ch.id
                    )}">Place 3D</button>
                    <button type="button" class="ws-mini-btn" data-char-speak="${escapeHtml(
                      ch.id
                    )}">SamSpeak</button>
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : `<span class="ws-muted-note">1 image or prompt generates an articulated 3D cartoon actor + portrait + SamSpeak voice.</span>`
        }
      </section>
    `;

    const promptInput = container.querySelector('#wsPromptInput') as HTMLTextAreaElement;
    promptInput.addEventListener('input', () => {
      this.promptDraft = promptInput.value;
    });

    const fileInput = container.querySelector('#wsFileInput') as HTMLInputElement;
    fileInput.addEventListener('change', async () => {
      const files = Array.from(fileInput.files || []);
      if (files.length > 0) {
        await this.callbacks.onImportFiles(files);
      }
      fileInput.value = '';
    });

    container.querySelector('#wsComposeBtn')?.addEventListener('click', async () => {
      const prompt = this.promptDraft.trim();
      if (!prompt && images.length === 0) {
        this.showToast('Type a creative prompt or import an image first.');
        return;
      }
      this.isComposing = true;
      this.renderBody();
      try {
        const result = await this.callbacks.onComposeStory(prompt, images);
        this.movieTitle = result.movieTitle;
        this.beats = result.beats;
        this.activeBeatIndex = 0;
        this.callbacks.onPreviewBeat(this.beats[0]);
        this.callbacks.onProjectStateChange();
        this.showToast(`miniAgentSam composed "${result.movieTitle}"!`);
      } catch (err) {
        this.showToast(err instanceof Error ? err.message : 'Compose failed.');
      } finally {
        this.isComposing = false;
        this.render();
      }
    });

    container.querySelectorAll<HTMLButtonElement>('[data-beat-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.beatIndex);
        if (!Number.isNaN(idx) && this.beats[idx]) {
          this.activeBeatIndex = idx;
          this.callbacks.onPreviewBeat(this.beats[idx]);
          this.render();
        }
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-place-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const asset = images.find((img) => img.id === btn.dataset.placeImg);
        if (asset) {
          this.callbacks.onArmImageInScene(asset);
          this.setArmedPlacement(asset.name);
        }
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-remove-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removeImg;
        if (id) this.callbacks.onRemoveMediaAsset(id);
      });
    });

    container.querySelector('#wsAddBeatBtn')?.addEventListener('click', () => {
      this.appendBlankBeat();
    });

    const charPromptEl = container.querySelector('#wsCharPrompt') as HTMLTextAreaElement;
    const charStyleEl = container.querySelector('#wsCharStyle') as HTMLSelectElement;
    const charPortraitEl = container.querySelector('#wsCharGenPortrait') as HTMLInputElement;
    const charVideoEl = container.querySelector('#wsCharGenVideo') as HTMLInputElement;

    charPromptEl?.addEventListener('input', () => {
      this.characterPrompt = charPromptEl.value;
    });
    charStyleEl?.addEventListener('change', () => {
      this.characterStylePreset = charStyleEl.value as CharacterStylePresetId;
    });
    charPortraitEl?.addEventListener('change', () => {
      this.charGenPortrait = charPortraitEl.checked;
    });
    charVideoEl?.addEventListener('change', () => {
      this.charGenVideo = charVideoEl.checked;
    });

    container.querySelectorAll<HTMLButtonElement>('[data-char-ref-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.charRefImg;
        if (!id) return;
        const idx = this.selectedCharRefAssetIds.indexOf(id);
        if (idx >= 0) this.selectedCharRefAssetIds.splice(idx, 1);
        else this.selectedCharRefAssetIds.push(id);
        this.renderBody();
      });
    });

    container.querySelector('#wsGenCharBtn')?.addEventListener('click', () => {
      void this.callbacks.onGenerateCharacter({
        prompt:
          this.characterPrompt.trim() ||
          'Playful cosmic explorer companion with expressive eyes',
        stylePreset: this.characterStylePreset,
        referenceAssetIds: [...this.selectedCharRefAssetIds],
        generatePortrait: this.charGenPortrait,
        generateAnimationVideo: this.charGenVideo,
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-char-place]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = this.generatedCharacters.find((c) => c.id === btn.dataset.charPlace);
        if (found) this.callbacks.onPlaceCharacter(found);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-char-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = this.generatedCharacters.find((c) => c.id === btn.dataset.charSpeak);
        if (found) void this.callbacks.onSpeakCharacterIntro(found);
      });
    });

    if (beat) {
      const titleEl = container.querySelector('#wsBeatTitle') as HTMLInputElement;
      const shotEl = container.querySelector('#wsBeatShot') as HTMLSelectElement;
      const transEl = container.querySelector('#wsBeatTransition') as HTMLSelectElement;
      const moodEl = container.querySelector('#wsBeatMood') as HTMLSelectElement;
      const modeEl = container.querySelector('#wsBeatMode') as HTMLSelectElement;
      const voiceEl = container.querySelector('#wsBeatVoice') as HTMLSelectElement;
      const styleEl = container.querySelector('#wsBeatStyle') as HTMLInputElement;
      const explodeEl = container.querySelector('#wsBeatExplode') as HTMLInputElement;
      const scriptEl = container.querySelector('#wsBeatScript') as HTMLTextAreaElement;
      const audioClipEl = container.querySelector('#wsBeatAudioClip') as HTMLSelectElement | null;

      titleEl.addEventListener('input', () => {
        beat.title = titleEl.value;
        this.callbacks.onProjectStateChange();
      });
      shotEl.addEventListener('change', () => {
        beat.cameraShot = shotEl.value as CameraShotId;
        this.callbacks.onPreviewBeat(beat);
        this.callbacks.onProjectStateChange();
        if (this.viewMode === 'split') this.render();
      });
      transEl.addEventListener('change', () => {
        beat.transitionType = transEl.value as TransitionType;
        this.callbacks.onPreviewBeat(beat);
        this.callbacks.onProjectStateChange();
        if (this.viewMode === 'split') this.render();
      });
      moodEl.addEventListener('change', () => {
        beat.mood = moodEl.value as AtmosphereMoodId;
        this.callbacks.onPreviewBeat(beat);
        this.callbacks.onProjectStateChange();
        if (this.viewMode === 'split') this.render();
      });
      modeEl.addEventListener('change', () => {
        beat.ttsMode = modeEl.value as TtsMode;
        this.callbacks.onProjectStateChange();
      });
      voiceEl.addEventListener('change', () => {
        beat.voiceName = voiceEl.value as VoiceName;
        this.callbacks.onProjectStateChange();
        if (this.viewMode === 'split') this.render();
      });
      styleEl.addEventListener('input', () => {
        beat.voiceStyle = styleEl.value;
        this.callbacks.onProjectStateChange();
      });
      explodeEl.addEventListener('input', () => {
        beat.explodeAmount = Number(explodeEl.value);
        this.callbacks.onExplodeChange(beat.explodeAmount);
        this.callbacks.onProjectStateChange();
      });
      audioClipEl?.addEventListener('change', () => {
        beat.audioAssetId = audioClipEl.value || undefined;
        const found = this.mediaAssets.find((a) => a.id === beat.audioAssetId);
        beat.audioLabel = found?.name;
        this.callbacks.onProjectStateChange();
      });
      scriptEl.addEventListener('input', () => {
        beat.script = scriptEl.value;
        this.callbacks.onProjectStateChange();
      });

      container.querySelector('#wsSpeakBeatBtn')?.addEventListener('click', () => {
        this.callbacks.onPreviewBeat(beat);
        void this.callbacks.onSpeakBeat(beat);
      });

      container.querySelector('#wsDeleteBeatBtn')?.addEventListener('click', () => {
        if (this.beats.length <= 1) return;
        this.beats.splice(this.activeBeatIndex, 1);
        this.activeBeatIndex = Math.max(0, this.activeBeatIndex - 1);
        this.callbacks.onProjectStateChange();
        this.render();
      });
    }
  }

  /** Independent object hierarchy and real selected-object properties; all edits dispatch to SceneryManager. */
  private renderObjectsPanel(container: HTMLElement): void {
    const selected = this.selectedDetails;
    const entries = this.sceneItems.filter(item => !this.sceneSearch ||
      `${item.label} ${item.kind}`.toLowerCase().includes(this.sceneSearch.toLowerCase()));
    const groups = [
      { title: 'Models & BIM', kinds: ['model','bim'] },
      { title: 'Media & Characters', kinds: ['image','video','character'] },
      { title: 'Stage Objects', kinds: SCENERY_PROP_OPTIONS.map(item => item.type) },
    ];
    const tree = groups.map(group => {
      const items = entries.filter(item => group.kinds.includes(item.kind));
      if (!items.length) return '';
      return `<div class="ws-object-group"><div class="ws-object-group-label"><span>▾ ${escapeHtml(group.title)}</span><small>${items.length}</small></div>
      ${items.map(item => `<div class="ws-object-entry ${selected?.id===item.id?'is-selected':''}" data-object-id="${escapeHtml(item.id)}">
        <button type="button" class="ws-object-select" data-scene-select="${escapeHtml(item.id)}" title="Select ${escapeHtml(item.label)}">
          <span class="ws-object-type">${item.kind==='model'?'⬡':item.kind==='bim'?'▥':item.kind==='video'?'▶':item.kind==='character'?'♟':'◇'}</span>
          <span class="ws-object-name">${escapeHtml(item.label)}</span>
          <small>${escapeHtml(item.kind)}</small>
        </button>
        <button type="button" class="ws-object-visibility" data-scene-visibility="${escapeHtml(item.id)}" title="${item.visible?'Hide':'Show'} ${escapeHtml(item.label)}" aria-label="${item.visible?'Hide':'Show'} ${escapeHtml(item.label)}">${item.visible?'◉':'◌'}</button>
      </div>`).join('')}</div>`;
    }).join('');
    container.innerHTML = `
      <div class="ws-objects-header"><div><strong>Scene Objects</strong><span>Hierarchy · ${this.sceneItems.length} editable objects</span></div>
        <button type="button" class="ws-mini-btn" id="wsObjectsRefreshBtn" title="Refresh scene hierarchy">↻</button>
      </div>
      <div class="ws-object-toolbar">
        <input id="wsObjectSearch" class="ws-input" type="search" placeholder="Find objects…" aria-label="Search scene objects" value="${escapeHtml(this.sceneSearch)}"/>
        <select id="wsObjectQuickAdd" class="ws-select" title="Create a stage object"><option value="">＋ Create</option>${SCENERY_PROP_OPTIONS.map(item=>`<option value="${item.type}">${escapeHtml(item.label)}</option>`).join('')}</select>
      </div>
      <section class="ws-object-tree" aria-label="Scene object hierarchy">${tree || '<div class="ws-objects-empty">No matching objects. Import a GLB, IFC, image or video in Assets, or create a stage object here.</div>'}</section>
      <section class="ws-object-properties">
        <div class="ws-objects-header"><div><strong>Properties</strong><span>${selected?escapeHtml(selected.label):'Select an object above or in the viewport'}</span></div>
          <span class="ws-object-selected-type">${selected?escapeHtml(selected.kind.toUpperCase()):'SCENE'}</span>
        </div>
        ${selected?`
          <div class="ws-object-property-heading">Transform <span>meters · degrees</span></div>
          <div class="ws-object-inspector-grid">
            ${[['X',selected.position[0]],['Y',selected.position[1]],['Z',selected.position[2]]].map(([axis,v])=>`<label>${axis}<input data-object-axis="${axis}" type="number" step="0.1" value="${v}" /></label>`).join('')}
          </div>
          <div class="ws-object-inspector-grid two-col">
            <label>Rotation Y°<input id="wsObjectRotation" type="number" step="15" value="${selected.rotationYDeg}" /></label>
            <label>Scale<input id="wsObjectScale" type="number" step="0.05" min="0.25" max="4" value="${selected.scale}" /></label>
          </div>
          <div class="ws-object-properties-row"><label><input type="checkbox" id="wsObjectVisible" ${selected.visible?'checked':''} /> Visible in scene</label><span>Object ID ${escapeHtml(selected.id.slice(0,9))}…</span></div>
          ${selected.animationClips?.length?`<div class="ws-object-property-heading">Animations <span>${selected.animationClips.length} GLB clips</span></div><div class="ws-object-hint">Use the Animation inspector in Stage to play a clip, or add it to the CoPro timeline.</div>`:''}
          ${selected.bimSummary?`<div class="ws-object-property-heading">BIM Classification</div><p class="ws-object-hint">${escapeHtml(selected.bimSummary.schema)} · ${selected.bimSummary.totalElements} elements</p>`:''}
          <div class="ws-objects-actions"><button type="button" id="wsObjectsFocus">◎ Focus</button><button type="button" id="wsObjectsRotate">↻ Rotate 45°</button><button type="button" class="is-danger" id="wsObjectsDelete">Delete</button></div>
        `:'<div class="ws-objects-empty">Click an object to edit its position, rotation, scale and visibility. Changes update the 3D viewport and project history.</div>'}
      </section>`;
    const search = container.querySelector('#wsObjectSearch') as HTMLInputElement;
    search?.addEventListener('input', () => {
      const cursor = search.selectionStart;
      this.sceneSearch = search.value;
      this.renderObjectsPanel(container);
      const next = container.querySelector('#wsObjectSearch') as HTMLInputElement;
      next?.focus();
      try { if(cursor!==null)next.setSelectionRange(cursor,cursor); } catch {}
    });
    container.querySelector('#wsObjectsRefreshBtn')?.addEventListener('click',()=>this.renderObjectsPanel(container));
    container.querySelector('#wsObjectQuickAdd')?.addEventListener('change',event=>{
      const type=(event.target as HTMLSelectElement).value as SceneryPropType;
      if(!type)return;
      this.callbacks.onArmProp(type);
      this.setArmedPlacement(SCENERY_PROP_OPTIONS.find(item=>item.type===type)?.label||type);
      (event.target as HTMLSelectElement).value='';
    });
    container.querySelectorAll<HTMLButtonElement>('[data-scene-select]').forEach(button=>button.addEventListener('click',()=>this.callbacks.onSelectSceneItem(button.dataset.sceneSelect||'')));
    container.querySelectorAll<HTMLButtonElement>('[data-scene-visibility]').forEach(button=>button.addEventListener('click',()=>{
      const item=this.sceneItems.find(entry=>entry.id===button.dataset.sceneVisibility);
      if(item)this.callbacks.onSetSceneItemVisibility(item.id,!item.visible);
    }));
    if(selected){
      container.querySelectorAll<HTMLInputElement>('[data-object-axis]').forEach(input=>input.addEventListener('change',()=>{
        const axis=input.dataset.objectAxis?.toLowerCase();
        if(!axis||!Number.isFinite(input.valueAsNumber))return;
        this.callbacks.onInspectorChange({ [axis]:input.valueAsNumber });
      }));
      (container.querySelector('#wsObjectRotation') as HTMLInputElement)?.addEventListener('change',event=>{
        const value=(event.target as HTMLInputElement).valueAsNumber;
        if(Number.isFinite(value))this.callbacks.onInspectorChange({rotationYDeg:value});
      });
      (container.querySelector('#wsObjectScale') as HTMLInputElement)?.addEventListener('change',event=>{
        const value=(event.target as HTMLInputElement).valueAsNumber;
        if(Number.isFinite(value)&&value>=.25&&value<=4)this.callbacks.onInspectorChange({scale:value});
      });
      (container.querySelector('#wsObjectVisible') as HTMLInputElement)?.addEventListener('change',event=>{
        this.callbacks.onInspectorChange({visible:(event.target as HTMLInputElement).checked});
      });
      container.querySelector('#wsObjectsFocus')?.addEventListener('click',()=>this.callbacks.onFocusSelectedProp());
      container.querySelector('#wsObjectsRotate')?.addEventListener('click',()=>this.callbacks.onRotateSelectedProp());
      container.querySelector('#wsObjectsDelete')?.addEventListener('click',()=>this.callbacks.onDeleteSelectedProp());
    }
  }

  private renderSceneryPanel(container: HTMLElement): void {
    const sel = this.selectedDetails;

    container.innerHTML = `
      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Environment Levels</span>
          <span class="ws-muted-note">Realistic 3D worlds</span>
        </div>
        <div class="ws-env-grid">
          ${ENVIRONMENT_LEVELS.map(
            (env) => `
              <button type="button" class="ws-env-card ${
                env.id === this.activeEnvironment ? 'is-active' : ''
              }" data-env-id="${env.id}" title="${escapeHtml(env.description)}">
                <div class="ws-env-card-head">
                  <span class="ws-swatch" style="background:${env.swatchHex}"></span>
                  ${escapeHtml(env.label)}
                </div>
                <span>${escapeHtml(env.subtitle)}</span>
              </button>
            `
          ).join('')}
        </div>
      </section>

      <section class="ws-card">
        <span class="ws-label">Centerpiece Subject</span>
        <div class="ws-chip-row">
          ${SUBJECT_LIST.map(
            (s) =>
              `<button type="button" class="ws-chip ${
                s.id === this.activeSubject ? 'is-active' : ''
              }" data-subject="${s.id}">${escapeHtml(s.label)}</button>`
          ).join('')}
        </div>
        <span class="ws-label">PBR Finish</span>
        <div class="ws-chip-row">
          ${FINISH_LIST.map(
            (f) =>
              `<button type="button" class="ws-chip ${
                f.id === this.activeFinish ? 'is-active' : ''
              }" data-finish="${f.id}">
                <span class="ws-swatch" style="background:${f.swatchHex}"></span>
                ${escapeHtml(f.label)}
              </button>`
          ).join('')}
        </div>
        <div class="ws-row-between">
          <span class="ws-label">Atmosphere Mood</span>
          <button type="button" class="ws-mini-btn" id="wsJumpLightingBtn">Dynamic Lighting ↗</button>
        </div>
        <div class="ws-chip-row">
          ${ATMOSPHERE_LIST.map(
            (m) =>
              `<button type="button" class="ws-chip ${
                m.id === this.activeMood ? 'is-active' : ''
              }" data-mood="${m.id}">
                <span class="ws-swatch" style="background:${m.swatchHex}"></span>
                ${escapeHtml(m.label)}
              </button>`
          ).join('')}
        </div>
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Object Inspector &amp; Scenery (${this.sceneryCount})</span>
          <span class="ws-muted-note">Click in 3D to drag • R rotate</span>
        </div>
        <div class="ws-grid-2">
          ${SCENERY_PROP_OPTIONS.map(
            (p) =>
              `<button type="button" class="ws-btn ws-btn-ghost" data-arm-prop="${p.type}" title="${escapeHtml(
                p.hint
              )}">+ ${escapeHtml(p.label)}</button>`
          ).join('')}
        </div>
        <div class="ws-selection-box">
          <div class="ws-row-between">
            <span class="ws-selection-text">${
              sel
                ? `${escapeHtml(sel.label)} (${sel.kind.toUpperCase()})`
                : 'Click any prop, model, video, or BIM object in 3D'
            }</span>
            ${
              sel
                ? `<label class="ws-muted-note" style="display:flex;align-items:center;gap:4px;cursor:pointer;">
                     <input type="checkbox" id="wsInspVisible" ${sel.visible ? 'checked' : ''} /> Visible
                   </label>`
                : ''
            }
          </div>
          ${
            sel
              ? `
            <div class="ws-inspector-grid">
              <label class="ws-num-field">X (m)<input type="number" step="0.1" id="wsInspX" value="${sel.position[0]}" /></label>
              <label class="ws-num-field">Y (m)<input type="number" step="0.1" id="wsInspY" value="${sel.position[1]}" /></label>
              <label class="ws-num-field">Z (m)<input type="number" step="0.1" id="wsInspZ" value="${sel.position[2]}" /></label>
              <label class="ws-num-field">Rot Y°<input type="number" step="15" id="wsInspRot" value="${sel.rotationYDeg}" /></label>
              <label class="ws-num-field">Scale<input type="number" step="0.1" min="0.25" max="4" id="wsInspScale" value="${sel.scale}" /></label>
            </div>
            ${
              sel.videoPlaying !== undefined
                ? `
              <div class="ws-row-gap">
                <button type="button" class="ws-mini-btn ws-mini-accent" id="wsInspVideoPlay">${
                  sel.videoPlaying ? 'Pause Video' : 'Play Video'
                }</button>
                <button type="button" class="ws-mini-btn" id="wsInspVideoMute">${
                  sel.videoMuted ? 'Unmute Video' : 'Mute Video'
                }</button>
              </div>
            `
                : ''
            }
            ${
              sel.animationClips && sel.animationClips.length > 0
                ? `
              <div class="ws-row-gap">
                <select class="ws-select ws-flex-1" id="wsInspAnimClip">
                  ${sel.animationClips
                    .map(
                      (name, idx) =>
                        `<option value="${idx}" ${
                          idx === sel.activeAnimationIndex ? 'selected' : ''
                        }>Clip: ${escapeHtml(name)}</option>`
                    )
                    .join('')}
                </select>
                <button type="button" class="ws-mini-btn ws-mini-accent" id="wsInspAnimToggle">${
                  sel.animationPlaying ? 'Pause Clip' : 'Play Clip'
                }</button>
              </div>
            `
                : ''
            }
            ${
              sel.bimSummary
                ? `
              <div class="ws-bim-box">
                <strong>BIM • ${escapeHtml(sel.bimSummary.schema)} — ${escapeHtml(
                  sel.bimSummary.buildingName
                )}</strong>
                <span>${sel.bimSummary.totalElements} elements • ${
                    sel.bimSummary.storeys.length
                  } storeys (${sel.bimSummary.boundingBoxMeters.join(' × ')} m)</span>
              </div>
            `
                : ''
            }
          `
              : ''
          }
          <div class="ws-row-gap">
            <button type="button" class="ws-mini-btn" id="wsFocusPropBtn" ${
              !sel ? 'disabled' : ''
            }>Focus</button>
            <button type="button" class="ws-mini-btn" id="wsRotatePropBtn" ${
              !sel ? 'disabled' : ''
            }>Rotate 45°</button>
            <button type="button" class="ws-mini-btn" id="wsDeletePropBtn" ${
              !sel ? 'disabled' : ''
            }>Delete</button>
            <button type="button" class="ws-mini-btn" id="wsClearSceneryBtn">Clear</button>
          </div>
        </div>
      </section>

      <section class="ws-card">
        <span class="ws-label">Stage Controls &amp; 3D Brush</span>
        <div class="ws-sliders-col">
          <label class="ws-slider-row">
            <span>Explode View</span>
            <input type="range" id="wsStageExplode" min="0" max="1" step="0.05" value="${this.stageExplode}" />
          </label>
          <label class="ws-slider-row">
            <span>Turntable Spin</span>
            <input type="range" id="wsStageSpin" min="0" max="1.4" step="0.05" value="${this.stageSpin}" />
          </label>
          <label class="ws-slider-row">
            <span>Key Light Orbit</span>
            <input type="range" id="wsStageLight" min="-1.5" max="2.5" step="0.1" value="${this.lightingState.keyAngle}" />
          </label>
        </div>
        <div class="ws-row-gap">
          <button type="button" class="ws-btn ws-flex-1 ${
            this.brushEnabled ? 'ws-btn-accent' : 'ws-btn-ghost'
          }" id="wsToggleBrushBtn">
            ${this.brushEnabled ? '3D Brush: ON (Drag canvas)' : '3D Brush: OFF'}
          </button>
          <button type="button" class="ws-btn ws-btn-ghost" id="wsClearBrushBtn">
            Clear (${this.strokeCount})
          </button>
        </div>
      </section>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-env-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSelectEnvironment(btn.dataset.envId as EnvironmentLevelId);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSelectSubject(btn.dataset.subject as StudioSubjectId);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-finish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSelectFinish(btn.dataset.finish as FinishId);
      });
    });

    container.querySelector('#wsJumpLightingBtn')?.addEventListener('click', () => {
      this.activeTab = 'lighting';
      if (this.viewMode === 'canvas') this.viewMode = 'split';
      this.render();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSelectMood(btn.dataset.mood as AtmosphereMoodId);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-arm-prop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.armProp as SceneryPropType;
        const label = SCENERY_PROP_OPTIONS.find((p) => p.type === type)?.label || type;
        this.callbacks.onArmProp(type);
        this.setArmedPlacement(label);
      });
    });

    if (sel) {
      const xIn = container.querySelector('#wsInspX') as HTMLInputElement;
      const yIn = container.querySelector('#wsInspY') as HTMLInputElement;
      const zIn = container.querySelector('#wsInspZ') as HTMLInputElement;
      const rIn = container.querySelector('#wsInspRot') as HTMLInputElement;
      const sIn = container.querySelector('#wsInspScale') as HTMLInputElement;
      const vIn = container.querySelector('#wsInspVisible') as HTMLInputElement;

      xIn?.addEventListener('change', () =>
        this.callbacks.onInspectorChange({ x: Number(xIn.value) })
      );
      yIn?.addEventListener('change', () =>
        this.callbacks.onInspectorChange({ y: Number(yIn.value) })
      );
      zIn?.addEventListener('change', () =>
        this.callbacks.onInspectorChange({ z: Number(zIn.value) })
      );
      rIn?.addEventListener('change', () =>
        this.callbacks.onInspectorChange({ rotationYDeg: Number(rIn.value) })
      );
      sIn?.addEventListener('change', () =>
        this.callbacks.onInspectorChange({ scale: Number(sIn.value) })
      );
      vIn?.addEventListener('change', () =>
        this.callbacks.onInspectorChange({ visible: vIn.checked })
      );

      container.querySelector('#wsInspVideoPlay')?.addEventListener('click', () => {
        this.callbacks.onToggleVideoPlay();
      });
      container.querySelector('#wsInspVideoMute')?.addEventListener('click', () => {
        this.callbacks.onToggleVideoMute();
      });

      const animSel = container.querySelector('#wsInspAnimClip') as HTMLSelectElement | null;
      animSel?.addEventListener('change', () => {
        this.callbacks.onSelectAnimClip(Number(animSel.value));
      });
      container.querySelector('#wsInspAnimToggle')?.addEventListener('click', () => {
        this.callbacks.onToggleAnimPlay();
      });
    }

    container.querySelector('#wsFocusPropBtn')?.addEventListener('click', () => {
      this.callbacks.onFocusSelectedProp();
    });
    container.querySelector('#wsRotatePropBtn')?.addEventListener('click', () => {
      this.callbacks.onRotateSelectedProp();
    });
    container.querySelector('#wsDeletePropBtn')?.addEventListener('click', () => {
      this.callbacks.onDeleteSelectedProp();
    });
    container.querySelector('#wsClearSceneryBtn')?.addEventListener('click', () => {
      this.callbacks.onClearScenery();
    });

    const explodeEl = container.querySelector('#wsStageExplode') as HTMLInputElement;
    const spinEl = container.querySelector('#wsStageSpin') as HTMLInputElement;
    const lightEl = container.querySelector('#wsStageLight') as HTMLInputElement;
    explodeEl.addEventListener('input', () => {
      this.stageExplode = Number(explodeEl.value);
      this.callbacks.onExplodeChange(this.stageExplode);
    });
    spinEl.addEventListener('input', () => {
      this.stageSpin = Number(spinEl.value);
      this.callbacks.onSpinChange(this.stageSpin);
    });
    lightEl.addEventListener('input', () => {
      this.lightingState.keyAngle = Number(lightEl.value);
      this.callbacks.onLightAngleChange(this.lightingState.keyAngle);
    });

    container.querySelector('#wsToggleBrushBtn')?.addEventListener('click', () => {
      this.brushEnabled = !this.brushEnabled;
      this.callbacks.onToggleBrush(this.brushEnabled);
      this.renderBody();
    });
    container.querySelector('#wsClearBrushBtn')?.addEventListener('click', () => {
      this.callbacks.onClearBrush();
    });
  }

  private renderMaterialsPanel(container: HTMLElement): void {
    const activePreset =
      PROCEDURAL_PBR_MATERIAL_MAP[this.activePbrPresetId] || PROCEDURAL_PBR_MATERIALS[0];
    const categories: Array<{ id: ProceduralPbrCategory; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'metal', label: 'Metals' },
      { id: 'stone', label: 'Stone' },
      { id: 'glass', label: 'Glass' },
      { id: 'organic', label: 'Organic' },
    ];

    const filtered = PROCEDURAL_PBR_MATERIALS.filter(
      (p) => this.pbrCategoryFilter === 'all' || p.category === this.pbrCategoryFilter
    );

    const cardsHtml = filtered
      .map((p) => {
        const isActive = p.id === this.activePbrPresetId;
        const flags: string[] = [];
        flags.push(`M ${Math.round(p.metalness * 100)}%`);
        flags.push(`R ${Math.round(p.roughness * 100)}%`);
        if (p.clearcoat > 0.4) flags.push('Coat');
        if (p.iridescence > 0.3) flags.push('Iridescent');
        if (p.transmission > 0.2) flags.push('Glass');

        return `
          <div class="ws-pbr-card ${isActive ? 'is-active' : ''}" draggable="true" data-pbr-id="${escapeHtml(
            p.id
          )}" title="Click to select for 3D Brush, or drag onto any sculpted stroke or 3D mesh">
            <div class="ws-pbr-sphere" style="background:${p.swatchGradient}"></div>
            <div class="ws-pbr-info">
              <strong>${escapeHtml(p.label)}</strong>
              <span class="ws-pbr-desc">${escapeHtml(p.description)}</span>
              <span class="ws-pbr-stats">${flags.join(' • ')}</span>
            </div>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Procedural PBR Material Library</span>
          <span class="ws-muted-note">Drag swatches onto 3D</span>
        </div>
        <div class="ws-context-bar">
          <span>Active Swatch: <strong>${escapeHtml(activePreset.label)}</strong></span>
          <span>• Sculpted Strokes: <strong>${this.strokeCount}</strong></span>
        </div>
        <div class="ws-row-gap">
          <button type="button" class="ws-btn ws-flex-1 ${
            this.brushEnabled ? 'ws-btn-accent' : 'ws-btn-primary'
          }" id="wsMatToggleBrush">
            ${this.brushEnabled ? '3D Brush: ON (Paint Canvas)' : 'Enable 3D Sculpt Brush'}
          </button>
          <button type="button" class="ws-btn ws-btn-ghost" id="wsMatAddSample" title="Create a 3D sculpted ribbon around the sculpture so you can drop materials onto it">
            + Sample Sculpt
          </button>
        </div>
        <div class="ws-row-gap">
          <button type="button" class="ws-mini-btn ws-mini-accent ws-flex-1" id="wsMatApplyStrokes">
            Apply to Strokes (${this.strokeCount})
          </button>
          <button type="button" class="ws-mini-btn ws-flex-1" id="wsMatApplySubject">
            Apply to Centerpiece
          </button>
          <button type="button" class="ws-mini-btn" id="wsMatClearStrokes" ${
            this.strokeCount === 0 ? 'disabled' : ''
          }>Clear</button>
        </div>
      </section>

      <section class="ws-card">
        <div class="ws-chip-row">
          ${categories
            .map(
              (c) =>
                `<button type="button" class="ws-chip ${
                  this.pbrCategoryFilter === c.id ? 'is-active' : ''
                }" data-pbr-cat="${c.id}">${c.label}</button>`
            )
            .join('')}
        </div>
        <div class="ws-pbr-grid">${cardsHtml}</div>
      </section>
    `;

    container.querySelector('#wsMatToggleBrush')?.addEventListener('click', () => {
      this.brushEnabled = !this.brushEnabled;
      this.callbacks.onToggleBrush(this.brushEnabled);
      this.renderBody();
    });

    container.querySelector('#wsMatAddSample')?.addEventListener('click', () => {
      this.callbacks.onAddSampleSculpt(this.activePbrPresetId);
    });

    container.querySelector('#wsMatApplyStrokes')?.addEventListener('click', () => {
      this.callbacks.onApplyPbrToAllStrokes(this.activePbrPresetId);
    });

    container.querySelector('#wsMatApplySubject')?.addEventListener('click', () => {
      this.callbacks.onApplyPbrToSubject(this.activePbrPresetId);
    });

    container.querySelector('#wsMatClearStrokes')?.addEventListener('click', () => {
      this.callbacks.onClearBrush();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-pbr-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.pbrCategoryFilter = btn.dataset.pbrCat as ProceduralPbrCategory;
        this.renderBody();
      });
    });

    container.querySelectorAll<HTMLDivElement>('[data-pbr-id]').forEach((card) => {
      const presetId = card.dataset.pbrId;
      if (!presetId) return;

      card.addEventListener('click', () => {
        this.activePbrPresetId = presetId;
        this.callbacks.onSelectBrushPbrPreset(presetId);
        this.renderBody();
      });

      card.addEventListener('dragstart', (e) => {
        this.activePbrPresetId = presetId;
        this.callbacks.onSelectBrushPbrPreset(presetId);
        this.callbacks.onStartPbrDrag(presetId);
        if (e.dataTransfer) {
          e.dataTransfer.setData('application/x-samscene-pbr', presetId);
          e.dataTransfer.setData('text/plain', presetId);
          e.dataTransfer.effectAllowed = 'copy';
        }
        card.classList.add('is-dragging');
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('is-dragging');
        this.callbacks.onStartPbrDrag(null);
      });
    });
  }

  private renderLightingPanel(container: HTMLElement): void {
    const s = this.lightingState;
    const sky = this.skyConfig;
    const angleDeg = Math.round((s.keyAngle * 180) / Math.PI);
    const satPct = Math.round(s.ambientSaturation * 100);
    const previewHex = `hsl(${s.ambientHue}, ${satPct}%, 72%)`;

    container.innerHTML = `
      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Sky Dome &amp; Galaxy Generator</span>
          <button type="button" class="ws-mini-btn ws-mini-accent" id="wsSaveSkyTplBtn">Save Template</button>
        </div>
        <div class="ws-sky-grid">
          ${SKY_PRESETS.map(
            (p) => `
            <button type="button" class="ws-env-card ${
              p.id === sky.presetId ? 'is-active' : ''
            }" data-sky-preset="${p.id}" title="${escapeHtml(p.description)}">
              <div class="ws-env-card-head">
                <span class="ws-swatch" style="background:${p.swatchHex}"></span>
                ${escapeHtml(p.label)}
              </div>
              <span>${escapeHtml(p.subtitle)}</span>
            </button>
          `
          ).join('')}
        </div>
        <div class="ws-row-between">
          <span class="ws-label">Interactive Trigger</span>
          <label class="ws-muted-note" style="display:flex;align-items:center;gap:4px;cursor:pointer;">
            <input type="checkbox" id="wsSkyImmersive" ${sky.immersiveSkyOnly ? 'checked' : ''} />
            Immersive 360° Sky
          </label>
        </div>
        <div class="ws-chip-row">
          ${SKY_TRIGGER_MODES.map(
            (m) => `
            <button type="button" class="ws-chip ${
              m.id === sky.triggerMode ? 'is-active' : ''
            }" data-sky-trigger="${m.id}" title="${escapeHtml(m.hint)}">${escapeHtml(
              m.label
            )}</button>
          `
          ).join('')}
        </div>
        <div class="ws-light-controls">
          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Sky Time / Phase</span>
              <span class="ws-light-value" id="wsValSkyProg">${Math.round(
                sky.progression * 100
              )}%</span>
            </div>
            <input type="range" class="ws-range" id="wsSkyProgRange" min="0" max="1" step="0.01" value="${
              sky.progression
            }" />
          </label>
          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Cloud Density</span>
              <span class="ws-light-value" id="wsValSkyCloud">${Math.round(
                sky.cloudDensity * 100
              )}%</span>
            </div>
            <input type="range" class="ws-range" id="wsSkyCloudRange" min="0" max="1" step="0.02" value="${
              sky.cloudDensity
            }" />
          </label>
          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Galaxy &amp; Nebula Core</span>
              <span class="ws-light-value" id="wsValSkyGalaxy">${Math.round(
                sky.galaxyIntensity * 100
              )}%</span>
            </div>
            <input type="range" class="ws-range" id="wsSkyGalaxyRange" min="0" max="1" step="0.02" value="${
              sky.galaxyIntensity
            }" />
          </label>
          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Polar Aurora</span>
              <span class="ws-light-value" id="wsValSkyAurora">${Math.round(
                sky.auroraIntensity * 100
              )}%</span>
            </div>
            <input type="range" class="ws-range" id="wsSkyAuroraRange" min="0" max="1" step="0.02" value="${
              sky.auroraIntensity
            }" />
          </label>
        </div>
        <button type="button" class="ws-btn ws-btn-ghost" id="wsExtractRefSkyBtn" ${
          this.isExtractingVideoPack ? 'disabled' : ''
        }>
          ${
            this.isExtractingVideoPack
              ? 'Generating Scene Pack...'
              : 'Generate Scene Pack from Reference Sky Video'
          }
        </button>
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Dynamic Lighting</span>
          <button type="button" class="ws-mini-btn" id="wsResetLightingBtn">Reset Lighting</button>
        </div>

        <div class="ws-light-controls">
          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Light Intensity</span>
              <span class="ws-light-value" id="wsValKeyIntensity">${s.keyIntensity.toFixed(2)}</span>
            </div>
            <input type="range" class="ws-range" id="wsLightIntensity" min="0" max="5" step="0.05" value="${s.keyIntensity}" />
          </label>

          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Ambient Color</span>
              <span class="ws-color-badge">
                <span class="ws-color-dot" id="wsAmbientSwatch" style="background:${previewHex}"></span>
                <span class="ws-light-value" id="wsValAmbientHue">${s.ambientHue}°</span>
              </span>
            </div>
            <input type="range" class="ws-range ws-hue-slider" id="wsAmbientHue" min="0" max="360" step="1" value="${s.ambientHue}" />
          </label>

          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Ambient Tint</span>
              <span class="ws-light-value" id="wsValAmbientSat">${satPct}%</span>
            </div>
            <input type="range" class="ws-range" id="wsAmbientSat" min="0" max="100" step="1" value="${satPct}" />
          </label>

          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Ambient Fill</span>
              <span class="ws-light-value" id="wsValAmbientFill">${s.ambientIntensity.toFixed(2)}</span>
            </div>
            <input type="range" class="ws-range" id="wsAmbientFill" min="0" max="2.5" step="0.05" value="${s.ambientIntensity}" />
          </label>

          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Shadow Softness</span>
              <span class="ws-light-value" id="wsValShadowSoftness">${s.shadowSoftness.toFixed(1)} px</span>
            </div>
            <input type="range" class="ws-range" id="wsShadowSoftness" min="0.5" max="10" step="0.25" value="${s.shadowSoftness}" />
          </label>

          <label class="ws-light-control">
            <div class="ws-light-head">
              <span>Key Light Angle</span>
              <span class="ws-light-value" id="wsValKeyAngle">${angleDeg}°</span>
            </div>
            <input type="range" class="ws-range" id="wsLightOrbit" min="-1.5" max="2.5" step="0.05" value="${s.keyAngle}" />
          </label>
        </div>
      </section>

      <section class="ws-card">
        <span class="ws-label">Atmosphere Mood Presets</span>
        <div class="ws-chip-row">
          ${ATMOSPHERE_LIST.map(
            (m) =>
              `<button type="button" class="ws-chip ${
                m.id === this.activeMood ? 'is-active' : ''
              }" data-light-mood="${m.id}">
                <span class="ws-swatch" style="background:${m.swatchHex}"></span>
                ${escapeHtml(m.label)}
              </button>`
          ).join('')}
        </div>
      </section>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-sky-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSelectSkyPreset(btn.dataset.skyPreset as SkyPresetId);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-sky-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSetSkyTriggerMode(btn.dataset.skyTrigger as SkyTriggerMode);
      });
    });

    container.querySelector('#wsSaveSkyTplBtn')?.addEventListener('click', () => {
      void this.callbacks.onSaveSkyTemplate();
    });

    const immersiveEl = container.querySelector('#wsSkyImmersive') as HTMLInputElement;
    immersiveEl?.addEventListener('change', () => {
      this.callbacks.onUpdateSkyConfig({ immersiveSkyOnly: immersiveEl.checked });
    });

    const skyProgIn = container.querySelector('#wsSkyProgRange') as HTMLInputElement;
    const skyProgVal = container.querySelector('#wsValSkyProg') as HTMLSpanElement;
    const skyCloudIn = container.querySelector('#wsSkyCloudRange') as HTMLInputElement;
    const skyCloudVal = container.querySelector('#wsValSkyCloud') as HTMLSpanElement;
    const skyGalIn = container.querySelector('#wsSkyGalaxyRange') as HTMLInputElement;
    const skyGalVal = container.querySelector('#wsValSkyGalaxy') as HTMLSpanElement;
    const skyAurIn = container.querySelector('#wsSkyAuroraRange') as HTMLInputElement;
    const skyAurVal = container.querySelector('#wsValSkyAurora') as HTMLSpanElement;

    skyProgIn?.addEventListener('input', () => {
      const val = Number(skyProgIn.value);
      skyProgVal.textContent = `${Math.round(val * 100)}%`;
      this.callbacks.onUpdateSkyConfig({ progression: val });
    });
    skyCloudIn?.addEventListener('input', () => {
      const val = Number(skyCloudIn.value);
      skyCloudVal.textContent = `${Math.round(val * 100)}%`;
      this.callbacks.onUpdateSkyConfig({ cloudDensity: val });
    });
    skyGalIn?.addEventListener('input', () => {
      const val = Number(skyGalIn.value);
      skyGalVal.textContent = `${Math.round(val * 100)}%`;
      this.callbacks.onUpdateSkyConfig({ galaxyIntensity: val });
    });
    skyAurIn?.addEventListener('input', () => {
      const val = Number(skyAurIn.value);
      skyAurVal.textContent = `${Math.round(val * 100)}%`;
      this.callbacks.onUpdateSkyConfig({ auroraIntensity: val });
    });

    container.querySelector('#wsExtractRefSkyBtn')?.addEventListener('click', () => {
      this.activeTab = 'assets';
      this.render();
      void this.callbacks.onExtractVideoScenePack({
        useReferenceVideo: true,
        prompt: 'Turn this diurnal and starry sky recording into an interactive scene pack',
        generateCoverArt: true,
        generateAnimationVideo: false,
      });
    });

    const keyIntInput = container.querySelector('#wsLightIntensity') as HTMLInputElement;
    const keyIntVal = container.querySelector('#wsValKeyIntensity') as HTMLSpanElement;
    const hueInput = container.querySelector('#wsAmbientHue') as HTMLInputElement;
    const hueVal = container.querySelector('#wsValAmbientHue') as HTMLSpanElement;
    const satInput = container.querySelector('#wsAmbientSat') as HTMLInputElement;
    const satVal = container.querySelector('#wsValAmbientSat') as HTMLSpanElement;
    const swatchEl = container.querySelector('#wsAmbientSwatch') as HTMLSpanElement;
    const fillInput = container.querySelector('#wsAmbientFill') as HTMLInputElement;
    const fillVal = container.querySelector('#wsValAmbientFill') as HTMLSpanElement;
    const shadowInput = container.querySelector('#wsShadowSoftness') as HTMLInputElement;
    const shadowVal = container.querySelector('#wsValShadowSoftness') as HTMLSpanElement;
    const orbitInput = container.querySelector('#wsLightOrbit') as HTMLInputElement;
    const orbitVal = container.querySelector('#wsValKeyAngle') as HTMLSpanElement;

    const updateAmbient = () => {
      const hue = Number(hueInput.value);
      const satPctVal = Number(satInput.value);
      const sat = satPctVal / 100;
      this.lightingState.ambientHue = hue;
      this.lightingState.ambientSaturation = sat;
      hueVal.textContent = `${hue}°`;
      satVal.textContent = `${satPctVal}%`;
      swatchEl.style.background = `hsl(${hue}, ${satPctVal}%, 72%)`;
      this.callbacks.onAmbientColorChange(hue, sat);
    };

    keyIntInput.addEventListener('input', () => {
      const val = Number(keyIntInput.value);
      this.lightingState.keyIntensity = val;
      keyIntVal.textContent = val.toFixed(2);
      this.callbacks.onKeyIntensityChange(val);
    });

    hueInput.addEventListener('input', updateAmbient);
    satInput.addEventListener('input', updateAmbient);

    fillInput.addEventListener('input', () => {
      const val = Number(fillInput.value);
      this.lightingState.ambientIntensity = val;
      fillVal.textContent = val.toFixed(2);
      this.callbacks.onAmbientIntensityChange(val);
    });

    shadowInput.addEventListener('input', () => {
      const val = Number(shadowInput.value);
      this.lightingState.shadowSoftness = val;
      shadowVal.textContent = `${val.toFixed(1)} px`;
      this.callbacks.onShadowSoftnessChange(val);
    });

    orbitInput.addEventListener('input', () => {
      const val = Number(orbitInput.value);
      this.lightingState.keyAngle = val;
      orbitVal.textContent = `${Math.round((val * 180) / Math.PI)}°`;
      this.callbacks.onLightAngleChange(val);
    });

    container.querySelector('#wsResetLightingBtn')?.addEventListener('click', () => {
      this.callbacks.onResetLighting();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-light-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onSelectMood(btn.dataset.lightMood as AtmosphereMoodId);
      });
    });
  }

  private renderWalkthroughPanel(container: HTMLElement): void {
    const volPct = Math.round(this.voiceVolume * 100);
    container.innerHTML = `
      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Camera Director</span>
          <select class="ws-select" id="wsManualTransition">
            ${TRANSITION_OPTIONS.map(
              (t) =>
                `<option value="${t.id}" ${
                  t.id === this.manualTransition ? 'selected' : ''
                }>${escapeHtml(t.label)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="ws-chip-row">
          ${CAMERA_SHOTS.map(
            (s) =>
              `<button type="button" class="ws-chip" data-shot="${s.id}">${escapeHtml(
                s.label
              )}</button>`
          ).join('')}
        </div>
        <div class="ws-row-gap">
          <button type="button" class="ws-btn ws-flex-1 ${
            this.autoTour ? 'ws-btn-accent' : 'ws-btn-ghost'
          }" id="wsAutoTourBtn">
            ${this.autoTour ? 'Auto-Orbit Tour: ON' : 'Auto-Orbit Tour: OFF'}
          </button>
          <button type="button" class="ws-btn ws-btn-ghost" id="wsResetViewBtn">
            Reset Studio
          </button>
        </div>
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">SamSpeak Studio</span>
          <span class="ws-muted-note" id="wsSamSpeakTime">Standby</span>
        </div>

        <div class="ws-waveform-box">
          <canvas id="wsSamSpeakCanvas" class="ws-waveform-canvas" width="320" height="36"></canvas>
          <div class="ws-row-between">
            <label class="ws-inline-slider" style="flex:1">
              <span>Gain ${volPct}%</span>
              <input type="range" id="wsVoiceVolume" min="0" max="1" step="0.02" value="${this.voiceVolume}" />
            </label>
            <button type="button" class="ws-mini-btn ${
              this.voiceMuted ? 'ws-btn-danger' : ''
            }" id="wsVoiceMuteBtn">${this.voiceMuted ? 'Muted' : 'Mute'}</button>
          </div>
        </div>

        <div class="ws-grid-2">
          <select class="ws-select" id="wsVoiceMode">
            <option value="single" ${this.voiceMode === 'single' ? 'selected' : ''}>Single Narrator</option>
            <option value="dual" ${this.voiceMode === 'dual' ? 'selected' : ''}>Dual (Alex &amp; Sam)</option>
          </select>
          <select class="ws-select" id="wsVoiceSelect">
            ${VOICE_OPTIONS.map(
              (v) =>
                `<option value="${v.name}" ${v.name === this.voiceName ? 'selected' : ''}>${
                  v.name
                } — ${v.tone}</option>`
            ).join('')}
          </select>
        </div>
        <div class="ws-row-gap">
          <select class="ws-select" id="wsStylePreset">
            <option value="">Preset...</option>
            ${DEFAULT_STYLE_PRESETS.map(
              (p) => `<option value="${escapeHtml(p.style)}">${escapeHtml(p.label)}</option>`
            ).join('')}
          </select>
          <input type="text" class="ws-input ws-flex-1" id="wsVoiceStyleInput" value="${escapeHtml(
            this.voiceStyle
          )}" placeholder="Voice style direction" />
        </div>
        <textarea class="ws-textarea" id="wsVoiceScriptInput" rows="3" placeholder="Write voiceover or dialogue script for SamSpeak...">${escapeHtml(
          this.voiceScript
        )}</textarea>
        <div class="ws-row-gap">
          <button type="button" class="ws-mini-btn" data-tag=" <breath> ">+&lt;breath&gt;</button>
          <button type="button" class="ws-mini-btn" data-tag=" <laugh> ">+&lt;laugh&gt;</button>
          <button type="button" class="ws-mini-btn" data-tag=" |yeah| ">+|yeah|</button>
          <button type="button" class="ws-mini-btn" id="wsAiWriteBtn">AI Write</button>
        </div>
        <div class="ws-row-gap">
          <button type="button" class="ws-btn ws-btn-primary ws-flex-1" id="wsSpeakStandaloneBtn" ${
            this.isSpeakingStandalone ? 'disabled' : ''
          }>${this.isSpeakingStandalone ? 'SamSpeaking...' : 'SamSpeak Scene'}</button>
          <button type="button" class="ws-btn ws-btn-ghost" id="wsStopStandaloneBtn" ${
            !this.isSpeakingStandalone ? 'disabled' : ''
          }>Stop</button>
          <button type="button" class="ws-btn ws-btn-ghost" id="wsDownloadWavBtn" ${
            !this.hasAudioDownload ? 'disabled' : ''
          }>.WAV</button>
        </div>
      </section>
    `;

    const transEl = container.querySelector('#wsManualTransition') as HTMLSelectElement;
    transEl.addEventListener('change', () => {
      this.manualTransition = transEl.value as TransitionType;
    });

    container.querySelectorAll<HTMLButtonElement>('[data-shot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.autoTour = false;
        this.callbacks.onCameraShot(btn.dataset.shot as CameraShotId, this.manualTransition);
        this.renderBody();
      });
    });

    container.querySelector('#wsAutoTourBtn')?.addEventListener('click', () => {
      this.autoTour = !this.autoTour;
      this.callbacks.onToggleAutoTour(this.autoTour);
      this.renderBody();
    });

    container.querySelector('#wsResetViewBtn')?.addEventListener('click', () => {
      this.autoTour = false;
      this.callbacks.onResetStudio();
      this.renderBody();
    });

    const volInput = container.querySelector('#wsVoiceVolume') as HTMLInputElement;
    volInput?.addEventListener('input', () => {
      this.voiceVolume = Number(volInput.value);
      this.callbacks.onVolumeChange(this.voiceVolume);
      const label = volInput.parentElement?.querySelector('span');
      if (label) label.textContent = `Gain ${Math.round(this.voiceVolume * 100)}%`;
    });

    container.querySelector('#wsVoiceMuteBtn')?.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    const modeEl = container.querySelector('#wsVoiceMode') as HTMLSelectElement;
    const voiceEl = container.querySelector('#wsVoiceSelect') as HTMLSelectElement;
    const presetEl = container.querySelector('#wsStylePreset') as HTMLSelectElement;
    const styleInput = container.querySelector('#wsVoiceStyleInput') as HTMLInputElement;
    const scriptInput = container.querySelector('#wsVoiceScriptInput') as HTMLTextAreaElement;

    modeEl.addEventListener('change', () => {
      this.voiceMode = modeEl.value as TtsMode;
      this.callbacks.onProjectStateChange();
    });
    voiceEl.addEventListener('change', () => {
      this.voiceName = voiceEl.value as VoiceName;
      this.callbacks.onProjectStateChange();
    });
    presetEl.addEventListener('change', () => {
      if (presetEl.value) {
        this.voiceStyle = presetEl.value;
        styleInput.value = presetEl.value;
        this.callbacks.onProjectStateChange();
      }
    });
    styleInput.addEventListener('input', () => {
      this.voiceStyle = styleInput.value;
      this.callbacks.onProjectStateChange();
    });
    scriptInput.addEventListener('input', () => {
      this.voiceScript = scriptInput.value;
      this.callbacks.onProjectStateChange();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.tag || '';
        this.voiceScript = (this.voiceScript + tag).trimStart();
        scriptInput.value = this.voiceScript;
        this.callbacks.onProjectStateChange();
      });
    });

    container.querySelector('#wsAiWriteBtn')?.addEventListener('click', async () => {
      try {
        const script = await this.callbacks.onAssistScript(this.voiceMode);
        this.voiceScript = script;
        scriptInput.value = script;
        this.callbacks.onProjectStateChange();
      } catch (err) {
        this.showToast(err instanceof Error ? err.message : 'AI write failed');
      }
    });

    container.querySelector('#wsSpeakStandaloneBtn')?.addEventListener('click', () => {
      const text = this.voiceScript.trim();
      if (!text) {
        this.showToast('Please enter a SamSpeak script first.');
        return;
      }
      if (this.voiceMode === 'dual') {
        void this.callbacks.onSynthesizeStandalone({
          mode: 'dual',
          text,
          speakerA: 'Alex',
          speakerB: 'Sam',
          voiceA: this.voiceName === 'Puck' ? 'Kore' : 'Puck',
          voiceB: this.voiceName,
          styleA: this.voiceStyle || 'Enthusiastic creative director',
          styleB: 'Curious spatial designer',
        });
      } else {
        void this.callbacks.onSynthesizeStandalone({
          mode: 'single',
          text,
          voiceName: this.voiceName,
          stylePrompt: this.voiceStyle,
        });
      }
    });

    container.querySelector('#wsStopStandaloneBtn')?.addEventListener('click', () => {
      this.callbacks.onStopAudio();
    });
    container.querySelector('#wsDownloadWavBtn')?.addEventListener('click', () => {
      this.callbacks.onDownloadAudio();
    });
  }

  private async importAssetsFromFiles(files: File[]): Promise<void> {
    if (!files.length || this.assetImportBusy) return;
    this.assetImportBusy = true;
    this.assetImportReport = null;
    this.assetImportPending = files.map(file => file.name);
    if (this.activeTab === 'assets') this.renderBody();
    try {
      this.assetImportReport = await this.callbacks.onImportToLibrary(files);
    } catch (error) {
      this.assetImportReport = {
        total: files.length,
        succeeded: [],
        failed: files.map(file => ({name: file.name, reason: error instanceof Error ? error.message : String(error)})),
      };
    } finally {
      this.assetImportPending = [];
      this.assetImportBusy = false;
      if (this.activeTab === 'assets') this.renderBody();
    }
  }

  private renderAssetsPanel(container: HTMLElement): void {
    const query = this.assetSearch.trim().toLowerCase();
    const filtered = this.mediaAssets.filter((a) => {
      if (this.assetFilter !== 'all' && a.category !== this.assetFilter) return false;
      if (query && !a.name.toLowerCase().includes(query)) return false;
      return true;
    });
    const videoAssets = this.mediaAssets.filter((a) => a.category === 'video');

    const filters: Array<{ id: AssetFilter; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'model', label: '3D Models' },
      { id: 'bim', label: 'BIM (.ifc)' },
      { id: 'video', label: 'Video' },
      { id: 'audio', label: 'Audio' },
      { id: 'transcript', label: 'Transcripts' },
      { id: 'image', label: 'Images' },
    ];

    const assetRowsHtml =
      filtered.length > 0
        ? filtered
            .map((a) => {
              let meta = `${a.category.toUpperCase()} • ${formatBytes(a.sizeBytes)}`;
              if (a.category === 'bim' && a.bimSummary) {
                meta = `BIM ${a.bimSummary.schema} • ${a.bimSummary.totalElements} elems • ${a.bimSummary.storeys.length} storeys`;
              } else if (a.category === 'model') {
                const fmt = a.modelStats?.format || '3D';
                const parts: string[] = [fmt];
                if (a.modelStats?.meshCount) parts.push(`${a.modelStats.meshCount} meshes`);
                if (a.animationClipNames?.length) {
                  parts.push(`${a.animationClipNames.length} anim clips`);
                }
                parts.push(formatBytes(a.sizeBytes));
                meta = parts.join(' • ');
              } else if (a.category === 'video') {
                meta = `VIDEO • ${a.width}×${a.height} • ${a.durationSec || 0}s • ${
                  a.extractedKeyframes?.length || 0
                } keyframes`;
              } else if (a.category === 'audio') {
                meta = `AUDIO • ${a.durationSec || 0}s • ${formatBytes(a.sizeBytes)}`;
              } else if (a.category === 'transcript') {
                meta = `TRANSCRIPT • ${a.transcriptCues?.length || 0} cues`;
              } else if (a.category === 'image') {
                meta = `IMAGE • ${a.width}×${a.height}`;
              }

              const keyframeStrip =
                a.category === 'video' && a.extractedKeyframes && a.extractedKeyframes.length > 0
                  ? `
                  <div class="ws-kf-strip">
                    ${a.extractedKeyframes
                      .map(
                        (kf) => `
                        <div class="ws-kf-frame" title="${kf.timestampSec}s (${kf.dominantHex})">
                          <img src="${kf.dataUrl}" alt="Keyframe ${kf.timestampSec}s" referrerpolicy="no-referrer" />
                          <span class="ws-kf-dot" style="background:${kf.dominantHex}"></span>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                `
                  : '';

              const actionBtns =
                a.category === 'audio'
                  ? `<button type="button" class="ws-mini-btn ws-mini-accent" data-asset-play="${escapeHtml(
                      a.id
                    )}">Play</button>`
                  : a.category === 'transcript'
                    ? `<button type="button" class="ws-mini-btn" data-asset-tr-voice="${escapeHtml(
                        a.id
                      )}">-> Voice</button>
                       <button type="button" class="ws-mini-btn ws-mini-accent" data-asset-tr-beats="${escapeHtml(
                         a.id
                       )}">-> Beats</button>`
                    : a.category === 'video'
                      ? `<button type="button" class="ws-mini-btn ws-mini-accent" data-video-pack-asset="${escapeHtml(
                          a.id
                        )}">Scene Pack</button>
                         <button type="button" class="ws-mini-btn" data-asset-place="${escapeHtml(
                           a.id
                         )}">3D Screen</button>`
                      : `<button type="button" class="ws-mini-btn ws-mini-accent" data-asset-place="${escapeHtml(
                          a.id
                        )}">Place 3D</button>`;

              const poster = a.category === 'video' ? a.extractedKeyframes?.[0]?.dataUrl :
                a.category === 'image' ? (a.dataUrl || a.objectUrl) : undefined;
              const icon = a.category==='model' || a.category==='bim' ? '⬡' : a.category==='audio' ? '♫' : a.category==='transcript' ? '≡' : '▣';
              return `
                <div class="ws-asset-row-wrap">
                  <div class="ws-asset-row">
                    <div class="ws-asset-thumb">${poster ? `<img src="${escapeHtml(poster)}" alt="" loading="lazy"/>` : `<span>${icon}</span>`}<small>${escapeHtml(a.category === 'model' ? '3D' : a.category.toUpperCase())}</small></div>
                    <div class="ws-asset-info">
                      <span class="ws-asset-name" title="${escapeHtml(a.name)}">${escapeHtml(
                        a.name
                      )}</span>
                      <span class="ws-asset-meta">${escapeHtml(meta)}</span>
                    </div>
                    <div class="ws-row-gap">
                      ${actionBtns}
                      <button type="button" class="ws-mini-btn" data-asset-del="${escapeHtml(
                        a.id
                      )}" title="Remove">×</button>
                    </div>
                  </div>
                  ${keyframeStrip}
                </div>
              `;
            })
            .join('')
        : `<div class="ws-assets-empty"><strong>${this.mediaAssets.length ? 'No matching media' : 'Your asset library is empty'}</strong><span>${this.mediaAssets.length ? 'Try a different search or filter.' : 'Import a file above to see covers, metadata and actions here.'}</span></div>`;

    const tplQuery = this.templateSearch.trim().toLowerCase();
    const filteredTemplates = this.studioTemplates.filter((t) => {
      if (this.templateKindFilter !== 'all' && t.resource_kind !== this.templateKindFilter) {
        return false;
      }
      if (tplQuery) {
        const hay = `${t.title} ${t.category} ${t.pack_title || ''} ${t.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(tplQuery)) return false;
      }
      return true;
    });

    const templatesHtml =
      filteredTemplates.length > 0
        ? filteredTemplates
            .map(
              (t) => `
              <div class="ws-template-row">
                <div class="ws-asset-info">
                  <span class="ws-asset-name" title="${escapeHtml(t.title)}">${escapeHtml(
                    t.title
                  )}</span>
                  <span class="ws-asset-meta">${escapeHtml(t.resource_kind)} • ${escapeHtml(
                    t.category
                  )}${t.sku ? ` • ${escapeHtml(t.sku)}` : ''}</span>
                </div>
                <div class="ws-row-gap">
                  <button type="button" class="ws-mini-btn ws-mini-accent" data-tpl-apply="${escapeHtml(
                    t.id
                  )}">Apply</button>
                  <button type="button" class="ws-mini-btn" data-tpl-del="${escapeHtml(
                    t.id
                  )}" title="Delete template">×</button>
                </div>
              </div>
            `
            )
            .join('')
        : `<span class="ws-muted-note">No matching records in studio_templates.</span>`;

    const slotsHtml =
      this.savedSlots.length > 0
        ? this.savedSlots
            .map(
              (s) => `
              <div class="ws-asset-row">
                <div class="ws-asset-info">
                  <span class="ws-asset-name">${escapeHtml(s.name)}</span>
                  <span class="ws-asset-meta">${s.manifest.beats.length} beats • ${new Date(
                    s.updatedAt
                  ).toLocaleTimeString()}</span>
                </div>
                <div class="ws-row-gap">
                  <button type="button" class="ws-mini-btn ws-mini-accent" data-slot-load="${escapeHtml(
                    s.id
                  )}">Open</button>
                  <button type="button" class="ws-mini-btn" data-slot-del="${escapeHtml(
                    s.id
                  )}">×</button>
                </div>
              </div>
            `
            )
            .join('')
        : `<span class="ws-muted-note">Save snapshots locally or export a portable .samscene.json bundle.</span>`;

    const ingestPct = this.ingestProgress ? Math.min(95, Math.max(12,
      Math.round((this.ingestProgress.completed + 0.5) / Math.max(this.ingestProgress.total, 1) * 100))) : 0;
    const dropzoneContent = this.assetImportBusy || this.ingestProgress?.active
      ? `
        <span class="ws-asset-drop-icon is-busy" aria-hidden="true"><span class="ws-spinner"></span></span>
        <span class="ws-dropzone-copy">
          <strong>${this.ingestProgress?.currentFile ? `Importing ${escapeHtml(this.ingestProgress.currentFile)}` : 'Preparing imported assets…'}</strong>
          <span>${this.ingestProgress ? `${escapeHtml(this.ingestProgress.stage)} · ${this.ingestProgress.completed + 1} / ${this.ingestProgress.total}` : `${this.assetImportPending.length} files queued`}</span>
        </span>
        <span class="ws-asset-drop-progress" aria-label="Import progress"><span style="width:${ingestPct}%"></span></span>
      `
      : `
        <span class="ws-asset-drop-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M20 16.58V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.42"/><path d="M5 13.25A5.5 5.5 0 0 1 6.65 4.4 7 7 0 0 1 19 9"/></svg>
        </span>
        <span class="ws-dropzone-copy">
          <strong>Bring your media into SamScene</strong>
          <span>Drop files here, or <span class="ws-asset-drop-browse">browse your device</span></span>
          <span class="ws-asset-drop-hint">Import to library first · Place in 3D or add to timeline when ready</span>
        </span>
        <span class="ws-asset-drop-formats" aria-hidden="true"><span>Video</span><span>Images</span><span>3D / GLB</span><span>BIM</span><span>Audio</span></span>
      `;
    const importFeedbackHtml = this.assetImportBusy
      ? `<div class="ws-asset-import-feedback is-pending" role="status" aria-live="polite"><strong>Importing ${this.assetImportPending.length} file${this.assetImportPending.length === 1 ? '' : 's'}</strong><span>${this.assetImportPending.slice(0,3).map(escapeHtml).join(' · ')}${this.assetImportPending.length>3?' · …':''}</span></div>`
      : this.assetImportReport
        ? `<div class="ws-asset-import-feedback ${this.assetImportReport.failed.length ? 'has-errors' : 'is-success'}" role="status" aria-live="polite">
            <div class="ws-row-between"><strong>${this.assetImportReport.failed.length ? `${this.assetImportReport.succeeded.length} imported · ${this.assetImportReport.failed.length} failed` : `${this.assetImportReport.succeeded.length} file${this.assetImportReport.succeeded.length === 1?'':'s'} imported`}</strong><button type="button" class="ws-mini-btn" id="wsDismissImportStatus" aria-label="Dismiss import results">×</button></div>
            ${this.assetImportReport.succeeded.length ? `<span>${this.assetImportReport.succeeded.slice(0,4).map(escapeHtml).join(' · ')}${this.assetImportReport.succeeded.length>4?' · …':''}</span>` : ''}
            ${this.assetImportReport.failed.length ? `<ul>${this.assetImportReport.failed.map(f=>`<li><strong>${escapeHtml(f.name)}</strong> ${escapeHtml(f.reason)}</li>`).join('')}</ul>` : ''}
           </div>`
        : '';

    const packHtml = this.latestScenePack
      ? `
      <div class="ws-scene-pack-box">
        <div class="ws-row-between">
          <strong>${escapeHtml(this.latestScenePack.packTitle)}</strong>
          <button type="button" class="ws-mini-btn ws-mini-accent" id="wsReapplyPackBtn">Re-Apply Pack</button>
        </div>
        <span class="ws-muted-note">${escapeHtml(this.latestScenePack.summary)}</span>
        ${
          this.latestScenePack.coverArtDataUrl
            ? `<img class="ws-pack-cover" src="${this.latestScenePack.coverArtDataUrl}" alt="Scene Pack Cover Art" referrerpolicy="no-referrer" />`
            : ''
        }
        ${
          this.latestScenePack.extractedTextures && this.latestScenePack.extractedTextures.length > 0
            ? `
          <div class="ws-chip-row">
            ${this.latestScenePack.extractedTextures
              .map(
                (t) =>
                  `<span class="ws-tag"><span class="ws-swatch" style="background:${t.primaryHex};display:inline-block;vertical-align:middle;margin-right:4px;"></span>${escapeHtml(
                    t.name
                  )}</span>`
              )
              .join('')}
          </div>
        `
            : ''
        }
        ${
          this.latestScenePack.cameraPath && this.latestScenePack.cameraPath.length > 0
            ? `
          <div class="ws-chip-row">
            ${this.latestScenePack.cameraPath
              .map(
                (kf, idx) =>
                  `<button type="button" class="ws-mini-btn" data-preview-kf="${idx}" title="${escapeHtml(
                    kf.motionNote
                  )}">Cam ${kf.timestampSec.toFixed(1)}s (${escapeHtml(kf.shotId)})</button>`
              )
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    `
      : '';

    container.innerHTML = `
      <section class="ws-card ws-asset-library-card">
        <div class="ws-row-between ws-asset-library-title">
          <div class="ws-asset-library-heading"><span class="ws-label">Asset Library</span><span class="ws-muted-note">${this.mediaAssets.length} imported · Editable source media</span></div>
          <label class="ws-mini-btn ws-mini-accent ws-asset-import-action ${this.assetImportBusy?'is-disabled':''}" style="cursor:pointer;">
            <input type="file" id="wsAssetLibInput" accept="${MULTI_FILE_ACCEPT}" multiple hidden ${this.assetImportBusy?'disabled':''} />
            + Import
          </label>
        </div>
        <div class="ws-dropzone ws-assets-dropzone ${this.assetImportBusy || this.ingestProgress?.active ? 'is-loading' : ''}" id="wsAssetsDropzone" role="button" tabindex="${this.assetImportBusy?'-1':'0'}" aria-disabled="${this.assetImportBusy}" aria-busy="${this.assetImportBusy}" aria-label="Import media to the asset library: drop files or press Enter to browse">
          ${dropzoneContent}
        </div>
        ${importFeedbackHtml}
        <input type="search" class="ws-input" id="wsAssetSearch" value="${escapeHtml(
          this.assetSearch
        )}" placeholder="Search models, BIM, audio, video, transcripts..." />
        <div class="ws-chip-row">
          ${filters
            .map(
              (f) =>
                `<button type="button" class="ws-chip ${
                  this.assetFilter === f.id ? 'is-active' : ''
                }" data-asset-filter="${f.id}">${f.label}</button>`
            )
            .join('')}
        </div>
        <div class="ws-asset-list">${assetRowsHtml}</div>
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">Video Keyframes → Scene Pack</span>
          <span class="ws-muted-note">Gemini Keyframe Parser</span>
        </div>
        <select class="ws-select" id="wsVideoPackSource">
          ${
            videoAssets.length > 0
              ? videoAssets
                  .map(
                    (v) =>
                      `<option value="${escapeHtml(v.id)}" ${
                        v.id === this.selectedVideoAssetId ? 'selected' : ''
                      }>Video: ${escapeHtml(v.name)} (${v.extractedKeyframes?.length || 0} kf)</option>`
                  )
                  .join('')
              : '<option value="">Upload a .mp4/.mov/.webm video above or use sample below</option>'
          }
        </select>
        <input type="text" class="ws-input" id="wsVideoPackPrompt" value="${escapeHtml(
          this.videoPackPrompt
        )}" placeholder="Direction (e.g., Extract galaxy sky, marble texture, camera arc, character pose)..." />
        <div class="ws-row-between">
          <label class="ws-muted-note" style="display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="wsPackCoverArt" ${this.videoGenCoverArt ? 'checked' : ''} />
            Cover Art (Image)
          </label>
          <label class="ws-muted-note" style="display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="wsPackAnimClip" ${this.videoGenAnimation ? 'checked' : ''} />
            Animated Clip
          </label>
        </div>
        <div class="ws-row-gap">
          <button type="button" class="ws-btn ws-btn-primary ws-flex-1" id="wsRunVideoPackBtn" ${
            this.isExtractingVideoPack || videoAssets.length === 0 ? 'disabled' : ''
          }>
            ${this.isExtractingVideoPack ? 'Parsing Keyframes...' : 'Extract Selected Video Pack'}
          </button>
          <button type="button" class="ws-btn ws-btn-ghost" id="wsRunRefVideoPackBtn" ${
            this.isExtractingVideoPack ? 'disabled' : ''
          }>
            Sample Sky Video
          </button>
        </div>
        ${packHtml}
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">studio_templates Registry (${filteredTemplates.length})</span>
          <button type="button" class="ws-mini-btn" id="wsExportSqlBtn">Export .SQL</button>
        </div>
        <div class="ws-row-gap">
          <input type="search" class="ws-input ws-flex-1" id="wsTplSearch" value="${escapeHtml(
            this.templateSearch
          )}" placeholder="Filter templates by tag or sky..." />
          <select class="ws-select" id="wsTplKindFilter" style="width:120px;">
            <option value="all" ${this.templateKindFilter === 'all' ? 'selected' : ''}>All Kinds</option>
            <option value="scene_pack" ${
              this.templateKindFilter === 'scene_pack' ? 'selected' : ''
            }>Scene Pack</option>
            <option value="sky_shader" ${
              this.templateKindFilter === 'sky_shader' ? 'selected' : ''
            }>Sky Shader</option>
            <option value="hover_scroll_scene" ${
              this.templateKindFilter === 'hover_scroll_scene' ? 'selected' : ''
            }>Hover/Scroll</option>
            <option value="character_actor" ${
              this.templateKindFilter === 'character_actor' ? 'selected' : ''
            }>Character</option>
          </select>
        </div>
        <div class="ws-asset-list">${templatesHtml}</div>
      </section>

      <section class="ws-card">
        <div class="ws-row-between">
          <span class="ws-label">SamScene Projects &amp; Reopen</span>
          <button type="button" class="ws-mini-btn" id="wsBundleExportBtn">.samscene.json</button>
        </div>
        <div class="ws-row-gap">
          <input type="text" class="ws-input ws-flex-1" id="wsProjectNameInput" value="${escapeHtml(
            this.movieTitle
          )}" placeholder="Project title..." />
          <button type="button" class="ws-btn ws-btn-primary" id="wsSaveSlotBtn">Save Slot</button>
        </div>
        <div class="ws-asset-list">${slotsHtml}</div>
      </section>
    `;

    const fileIn = container.querySelector('#wsAssetLibInput') as HTMLInputElement | null;
    fileIn?.addEventListener('change', () => {
      const files = Array.from(fileIn.files || []);
      fileIn.value = '';
      void this.importAssetsFromFiles(files);
    });

    container.querySelector('#wsDismissImportStatus')?.addEventListener('click', () => {
      this.assetImportReport = null;
      this.renderBody();
    });

    const dropzone = container.querySelector('#wsAssetsDropzone') as HTMLDivElement | null;
    const browse = () => { if (!this.assetImportBusy) fileIn?.click(); };
    dropzone?.addEventListener('click', browse);
    dropzone?.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); browse(); }
    });
    dropzone?.addEventListener('dragenter', event => {
      if (this.assetImportBusy || !event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      dropzone.classList.add('is-drag-over');
    });
    dropzone?.addEventListener('dragover', event => {
      if (this.assetImportBusy || !event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect='copy';
      dropzone.classList.add('is-drag-over');
    });
    dropzone?.addEventListener('dragleave', event => {
      if (!event.relatedTarget || !dropzone.contains(event.relatedTarget as Node)) dropzone.classList.remove('is-drag-over');
    });
    dropzone?.addEventListener('drop', event => {
      event.preventDefault(); event.stopPropagation();
      dropzone.classList.remove('is-drag-over');
      this.setDropOverlayVisible(false);
      void this.importAssetsFromFiles(Array.from(event.dataTransfer?.files || []));
    });

    const searchEl = container.querySelector('#wsAssetSearch') as HTMLInputElement;
    searchEl?.addEventListener('input', () => {
      this.assetSearch = searchEl.value;
      this.renderBody();
      const restored = this.sideBodyEl.querySelector('#wsAssetSearch') as HTMLInputElement | null;
      restored?.focus();
      restored?.setSelectionRange(this.assetSearch.length, this.assetSearch.length);
    });

    container.querySelectorAll<HTMLButtonElement>('[data-asset-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.assetFilter = btn.dataset.assetFilter as AssetFilter;
        this.renderBody();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-asset-place]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.assetPlace) this.callbacks.onPlaceMediaAsset(btn.dataset.assetPlace);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-video-pack-asset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const assetId = btn.dataset.videoPackAsset;
        if (!assetId) return;
        this.selectedVideoAssetId = assetId;
        void this.callbacks.onExtractVideoScenePack({
          assetId,
          prompt: this.videoPackPrompt.trim(),
          generateCoverArt: this.videoGenCoverArt,
          generateAnimationVideo: this.videoGenAnimation,
        });
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-asset-play]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.assetPlay) this.callbacks.onPlayMediaAudio(btn.dataset.assetPlay);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-asset-tr-voice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.assetTrVoice) this.callbacks.onApplyTranscript(btn.dataset.assetTrVoice, false);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-asset-tr-beats]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.assetTrBeats) this.callbacks.onApplyTranscript(btn.dataset.assetTrBeats, true);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-asset-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.assetDel) this.callbacks.onRemoveMediaAsset(btn.dataset.assetDel);
      });
    });

    const videoSourceEl = container.querySelector('#wsVideoPackSource') as HTMLSelectElement;
    const videoPromptEl = container.querySelector('#wsVideoPackPrompt') as HTMLInputElement;
    const packCoverEl = container.querySelector('#wsPackCoverArt') as HTMLInputElement;
    const packAnimEl = container.querySelector('#wsPackAnimClip') as HTMLInputElement;

    videoSourceEl?.addEventListener('change', () => {
      this.selectedVideoAssetId = videoSourceEl.value;
    });
    videoPromptEl?.addEventListener('input', () => {
      this.videoPackPrompt = videoPromptEl.value;
    });
    packCoverEl?.addEventListener('change', () => {
      this.videoGenCoverArt = packCoverEl.checked;
    });
    packAnimEl?.addEventListener('change', () => {
      this.videoGenAnimation = packAnimEl.checked;
    });

    container.querySelector('#wsRunVideoPackBtn')?.addEventListener('click', () => {
      if (!this.selectedVideoAssetId) return;
      void this.callbacks.onExtractVideoScenePack({
        assetId: this.selectedVideoAssetId,
        prompt: this.videoPackPrompt.trim(),
        generateCoverArt: this.videoGenCoverArt,
        generateAnimationVideo: this.videoGenAnimation,
      });
    });

    container.querySelector('#wsRunRefVideoPackBtn')?.addEventListener('click', () => {
      void this.callbacks.onExtractVideoScenePack({
        useReferenceVideo: true,
        prompt:
          this.videoPackPrompt.trim() ||
          'Extract dynamic sky, lighting, camera trajectory, and procedural textures',
        generateCoverArt: this.videoGenCoverArt,
        generateAnimationVideo: this.videoGenAnimation,
      });
    });

    container.querySelector('#wsReapplyPackBtn')?.addEventListener('click', () => {
      if (this.latestScenePack) this.callbacks.onApplyScenePack(this.latestScenePack);
    });

    container.querySelectorAll<HTMLButtonElement>('[data-preview-kf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.previewKf);
        const kf = this.latestScenePack?.cameraPath?.[idx];
        if (kf) this.callbacks.onPreviewCameraKeyframe(kf);
      });
    });

    const tplSearchEl = container.querySelector('#wsTplSearch') as HTMLInputElement;
    tplSearchEl?.addEventListener('input', () => {
      this.templateSearch = tplSearchEl.value;
      this.renderBody();
      const restored = this.sideBodyEl.querySelector('#wsTplSearch') as HTMLInputElement | null;
      restored?.focus();
      restored?.setSelectionRange(this.templateSearch.length, this.templateSearch.length);
    });

    const tplKindEl = container.querySelector('#wsTplKindFilter') as HTMLSelectElement;
    tplKindEl?.addEventListener('change', () => {
      this.templateKindFilter = tplKindEl.value;
      this.renderBody();
    });

    container.querySelector('#wsExportSqlBtn')?.addEventListener('click', () => {
      void this.callbacks.onExportTemplatesSql();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-tpl-apply]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = this.studioTemplates.find((t) => t.id === btn.dataset.tplApply);
        if (found) this.callbacks.onApplyTemplateRecord(found);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-tpl-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tplDel) void this.callbacks.onDeleteTemplateRecord(btn.dataset.tplDel);
      });
    });

    const projNameInput = container.querySelector('#wsProjectNameInput') as HTMLInputElement;
    projNameInput?.addEventListener('input', () => {
      this.movieTitle = projNameInput.value;
      this.renderHeaderState();
    });

    container.querySelector('#wsSaveSlotBtn')?.addEventListener('click', () => {
      this.callbacks.onSaveProjectSlot(this.movieTitle);
    });

    container.querySelector('#wsBundleExportBtn')?.addEventListener('click', () => {
      this.callbacks.onExportProjectBundle();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-slot-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.slotLoad) this.callbacks.onLoadProjectSlot(btn.dataset.slotLoad);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-slot-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.slotDel) this.callbacks.onDeleteProjectSlot(btn.dataset.slotDel);
      });
    });
  }

  private moveBeat(index: number, direction: -1 | 1): void {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= this.beats.length) return;
    const [moved] = this.beats.splice(index, 1);
    this.beats.splice(nextIdx, 0, moved);
    this.activeBeatIndex = nextIdx;
    this.callbacks.onProjectStateChange();
    this.render();
  }

  private appendBlankBeat(): void {
    const nextNum = this.beats.length + 1;
    const newBeat: MovieBeat = {
      id: `beat-${Date.now()}`,
      title: `${String(nextNum).padStart(2, '0')} • New Scene`,
      script: 'Gliding into the next chapter of our SamScene spatial story.',
      ttsMode: 'single',
      voiceName: this.voiceName,
      voiceStyle: 'Warm cinematic narrator',
      cameraShot: 'hero',
      transitionType: 'glide',
      mood: this.activeMood,
      explodeAmount: 0,
      durationSec: 4,
    };
    this.beats.push(newBeat);
    this.activeBeatIndex = this.beats.length - 1;
    this.callbacks.onProjectStateChange();
    this.render();
  }

  public dispose(): void {
    this.cleanupListeners.forEach((fn) => fn());
    this.cleanupListeners = [];
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.root.remove();
  }
}
