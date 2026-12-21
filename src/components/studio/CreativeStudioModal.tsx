import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDown,
  ArrowUp,
  BookMarked,
  Box,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  Heart,
  ImagePlus,
  Layers,
  Lock,
  Mic,
  MicOff,
  Palette,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Sparkles,
  Square,
  Star,
  Trash2,
  Type,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import { CHRISTMAS_SONGS } from '../../game/audio';
import {
  AI_PROMPT_SUGGESTIONS,
  createProjectFromTemplate,
  createProjectFromVariation,
  generateAiDesignVariations,
} from '../../studio/aiDesigner';
import {
  BACKGROUND_PRESETS,
  CARD_SIZES,
  COLLAGE_LAYOUTS,
  DEFAULT_FILTERS,
  FILTER_PRESETS,
  getCardSizeDef,
  getOccasionDef,
  OCCASIONS,
  STARTER_TEMPLATES,
  STICKER_PACKS,
  STUDIO_FONTS,
} from '../../studio/data';
import { exportProjectToBlob, getCollageSlotRects } from '../../studio/renderer';
import { DEFAULT_LIBRARY, loadStudioLibrary, saveStudioLibrary } from '../../studio/storage';
import {
  AiDesignVariation,
  CardEffectId,
  CardLayer,
  CardSizeId,
  FrameStyleId,
  OccasionId,
  PhotoFilters,
  StudioFontId,
  StudioLibraryState,
  StudioProject,
  VideoSlide,
  VideoTransitionId,
} from '../../studio/types';
import { exportGreetingVideo } from '../../studio/videoExporter';
import { SignaturePad } from './SignaturePad';
import { StudioCanvas } from './StudioCanvas';

type StudioTab = 'ai' | 'templates' | 'photo' | 'tools' | 'video' | 'library' | 'export';

interface CreativeStudioModalProps {
  onNotify: (msg: string) => void;
  onClose: () => void;
}

const FRAME_OPTIONS: { id: FrameStyleId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'gold_royal', label: 'Royal Gold' },
  { id: 'frost_crystal', label: 'Frost Crystal' },
  { id: 'festive_ribbon', label: 'Festive Ribbon' },
  { id: 'polaroid_white', label: 'Polaroid' },
  { id: 'floral_arch', label: 'Floral Arch' },
  { id: 'modern_sleek', label: 'Modern Sleek' },
];

const EFFECT_OPTIONS: { id: CardEffectId; label: string; emoji: string }[] = [
  { id: 'none', label: 'None', emoji: '○' },
  { id: 'snow', label: 'Snow', emoji: '❄️' },
  { id: 'sparkles', label: 'Sparkles', emoji: '✨' },
  { id: 'confetti', label: 'Confetti', emoji: '🎊' },
  { id: 'hearts', label: 'Hearts', emoji: '💖' },
  { id: 'diyas', label: 'Diya Glow', emoji: '🪔' },
  { id: 'petals', label: 'Petals', emoji: '🌸' },
];

const TEXT_COLORS = [
  '#ffffff',
  '#fff9ec',
  '#fde047',
  '#fbbf24',
  '#fda4af',
  '#7dd3fc',
  '#86efac',
  '#0f172a',
];

const COLLECTION_EMOJIS = ['⭐', '👨‍👩‍👧‍👦', '🪔', '🎄', '💼', '💖', '🎂', '🎉'];

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

function buildDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function CreativeStudioModal({ onNotify, onClose }: CreativeStudioModalProps) {
  const [tab, setTab] = useState<StudioTab>('ai');
  const [project, setProject] = useState<StudioProject>(() =>
    createProjectFromTemplate(STARTER_TEMPLATES[0])
  );
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [tilt3d, setTilt3d] = useState(true);
  const [library, setLibrary] = useState<StudioLibraryState>(DEFAULT_LIBRARY);
  const [libraryLoaded, setLibraryLoaded] = useState(false);

  // AI Designer state
  const [aiPrompt, setAiPrompt] = useState('Royal gold Christmas card for family');
  const [aiVariations, setAiVariations] = useState<AiDesignVariation[]>(() =>
    generateAiDesignVariations('Royal gold Christmas card for family')
  );

  // Templates tab state
  const [tplOccasionFilter, setTplOccasionFilter] = useState<OccasionId | 'all'>('all');

  // Photo & Collage tab state
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);

  // Tools tab state
  const [msgLang, setMsgLang] = useState<'en' | 'hi'>('en');
  const [stickerCat, setStickerCat] = useState(STICKER_PACKS[0].category);
  const [qrInput, setQrInput] = useState('Merry Christmas! Wishing you joy and happiness.');
  const [qrBusy, setQrBusy] = useState(false);

  // Video & Voice tab state
  const [videoSlides, setVideoSlides] = useState<VideoSlide[]>(() => [
    {
      id: makeId('slide'),
      imageDataUrl: null,
      caption: 'Wishing you warmth & festive joy!',
      durationSec: 2.5,
      bgGradient: ['#0c1c3b', '#8f1d2c'],
    },
    {
      id: makeId('slide'),
      imageDataUrl: null,
      caption: 'Cheers to love, laughter & bright memories!',
      durationSec: 2.5,
      bgGradient: ['#0d3b2e', '#1e5b44'],
    },
  ]);
  const [videoTransition, setVideoTransition] = useState<VideoTransitionId>('fade');
  const [videoSongIdx, setVideoSongIdx] = useState(0);
  const [videoEffect, setVideoEffect] = useState<CardEffectId>('snow');
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoResult, setVideoResult] = useState<{
    url: string;
    blob: Blob;
    ext: string;
    mimeType: string;
  } | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);

  // Library tab state
  const [libFilter, setLibFilter] = useState<string>('all');
  const [newColName, setNewColName] = useState('');
  const [newColEmoji, setNewColEmoji] = useState('🎉');

  // Export tab state
  const [exportPreview, setExportPreview] = useState<{
    dataUrl: string;
    blob: Blob;
    width: number;
    height: number;
    printMarks: boolean;
  } | null>(null);
  const [exportBusy, setExportBusy] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadStudioLibrary().then((loaded) => {
      if (!active) return;
      setLibrary(loaded);
      setLibraryLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (voiceUrl) URL.revokeObjectURL(voiceUrl);
      if (videoResult?.url) URL.revokeObjectURL(videoResult.url);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [voiceUrl, videoResult]);

  const persistLibrary = (next: StudioLibraryState) => {
    setLibrary(next);
    void saveStudioLibrary(next);
  };

  const selectedLayer = useMemo(
    () => project.layers.find((l) => l.id === selectedLayerId) ?? null,
    [project.layers, selectedLayerId]
  );

  const currentOccasion = useMemo(() => getOccasionDef(project.occasion), [project.occasion]);
  const currentSize = useMemo(() => getCardSizeDef(project.sizeId), [project.sizeId]);
  const activeSlotCount = useMemo(
    () => getCollageSlotRects(project.collageLayout).length,
    [project.collageLayout]
  );

  const updateProject = (patch: Partial<StudioProject>) => {
    const updatedAt = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    setProject((prev) => ({ ...prev, ...patch, updatedAt }));
  };

  const updateLayer = (id: string, patch: Partial<CardLayer>) => {
    const updatedAt = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    setProject((prev) => ({
      ...prev,
      updatedAt,
      layers: prev.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const addLayer = (layer: CardLayer) => {
    setProject((prev) => ({
      ...prev,
      layers: [...prev.layers, layer],
    }));
    setSelectedLayerId(layer.id);
  };

  const deleteLayer = (id: string) => {
    setProject((prev) => ({
      ...prev,
      layers: prev.layers.filter((l) => l.id !== id),
    }));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  const duplicateLayer = (id: string) => {
    const src = project.layers.find((l) => l.id === id);
    if (!src) return;
    const copy: CardLayer = {
      ...src,
      id: makeId('lay'),
      x: Math.min(0.92, src.x + 0.04),
      y: Math.min(0.92, src.y + 0.04),
    };
    addLayer(copy);
  };

  const reorderLayer = (id: string, dir: 1 | -1) => {
    setProject((prev) => {
      const idx = prev.layers.findIndex((l) => l.id === id);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.layers.length) return prev;
      const next = [...prev.layers];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, layers: next };
    });
  };

  const saveCurrentProject = (asDraft: boolean) => {
    const now = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const record: StudioProject = {
      ...project,
      isDraft: asDraft,
      updatedAt: now,
    };
    setProject(record);
    const exists = library.projects.some((p) => p.id === record.id);
    const nextProjects = exists
      ? library.projects.map((p) => (p.id === record.id ? record : p))
      : [record, ...library.projects];
    persistLibrary({ ...library, projects: nextProjects });
    onNotify(asDraft ? 'Draft saved privately on your device!' : 'Card saved to My Library!');
  };

  const toggleFavoriteTemplate = (tplId: string) => {
    const has = library.favoriteTemplateIds.includes(tplId);
    const nextFavs = has
      ? library.favoriteTemplateIds.filter((id) => id !== tplId)
      : [...library.favoriteTemplateIds, tplId];
    persistLibrary({ ...library, favoriteTemplateIds: nextFavs });
  };

  const handleGenerateAi = () => {
    const vars = generateAiDesignVariations(aiPrompt);
    setAiVariations(vars);
    onNotify('Generated 4 fresh design variations!');
  };

  const handleApplyVariation = (v: AiDesignVariation) => {
    const next = createProjectFromVariation(v);
    setProject(next);
    setSelectedLayerId(null);
    setExportPreview(null);
    onNotify(`Applied "${v.label}" design!`);
  };

  const handleSlotUpload = async (slotIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setProject((prev) => {
        const slots = prev.collageSlots.map((s, i) =>
          i === slotIdx ? { ...s, imageDataUrl: dataUrl, offsetX: 0, offsetY: 0, zoom: 1 } : s
        );
        return { ...prev, collageSlots: slots };
      });
      setActiveSlotIdx(slotIdx);
      onNotify(`Added private photo to Slot ${slotIdx + 1}`);
    } catch {
      onNotify('Could not load that image file.');
    }
  };

  const handleBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      updateProject({ bgImageDataUrl: dataUrl, bgDim: Math.max(project.bgDim, 0.25) });
      onNotify('Custom background photo applied!');
    } catch {
      onNotify('Could not load that background image.');
    }
  };

  const updateFilter = (key: keyof PhotoFilters, val: number) => {
    setProject((prev) => ({
      ...prev,
      photoFilters: { ...prev.photoFilters, [key]: val },
    }));
  };

  const handleAddText = (textValue?: string) => {
    const body =
      textValue ?? (msgLang === 'hi' ? currentOccasion.messagesHi[0] : 'Double-click or edit text');
    addLayer({
      id: makeId('lay_txt'),
      kind: 'text',
      x: 0.5,
      y: 0.5,
      w: 0.78,
      h: 0.14,
      rotation: 0,
      opacity: 1,
      text: body,
      font: msgLang === 'hi' ? 'Noto Sans Devanagari' : 'Fraunces',
      fontSize: 40,
      color: '#fff9ec',
      shadow: true,
      align: 'center',
      fontWeight: '700',
    });
  };

  const handleAddSticker = (emoji: string) => {
    addLayer({
      id: makeId('lay_stk'),
      kind: 'sticker',
      x: 0.5,
      y: 0.48,
      w: 0.14,
      h: 0.14,
      rotation: 0,
      opacity: 1,
      content: emoji,
      fontSize: 78,
    });
  };

  const handleAddSignature = (dataUrl: string) => {
    addLayer({
      id: makeId('lay_sig'),
      kind: 'signature',
      x: 0.5,
      y: 0.84,
      w: 0.36,
      h: 0.11,
      rotation: 0,
      opacity: 0.96,
      content: dataUrl,
    });
    onNotify('Signature added! Drag to position.');
  };

  const handleAddQrCode = async () => {
    const value = qrInput.trim();
    if (!value) {
      onNotify('Enter text, a link, or a UPI ID for the QR code.');
      return;
    }
    setQrBusy(true);
    try {
      const qrDataUrl = await QRCode.toDataURL(value, {
        width: 320,
        margin: 1,
        color: { dark: '#0c1830', light: '#ffffff' },
      });
      addLayer({
        id: makeId('lay_qr'),
        kind: 'qr',
        x: 0.82,
        y: 0.82,
        w: 0.22,
        h: 0.22,
        rotation: 0,
        opacity: 1,
        content: value,
        qrDataUrl,
      });
      onNotify('Scannable QR code added to your card!');
    } catch {
      onNotify('Could not generate QR code for that text.');
    } finally {
      setQrBusy(false);
    }
  };

  // Video & Voice handlers
  const handleAddSlide = () => {
    if (videoSlides.length >= 4) return;
    setVideoSlides((prev) => [
      ...prev,
      {
        id: makeId('slide'),
        imageDataUrl: null,
        caption: 'Sending warmest wishes!',
        durationSec: 2.5,
        bgGradient: project.bgGradient,
      },
    ]);
  };

  const handleSlidePhoto = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setVideoSlides((prev) =>
        prev.map((s, i) => (i === idx ? { ...s, imageDataUrl: dataUrl } : s))
      );
    } catch {
      onNotify('Could not load slide photo.');
    }
  };

  const handleImportCardSnapshot = async () => {
    try {
      const out = await exportProjectToBlob(project, { mimeType: 'image/png' });
      setVideoSlides((prev) => {
        const next = [...prev];
        if (next.length > 0) {
          next[0] = { ...next[0], imageDataUrl: out.dataUrl, caption: project.title };
        }
        return next;
      });
      onNotify('Imported current card into Slide 1!');
    } catch {
      onNotify('Could not capture card snapshot.');
    }
  };

  const startVoiceRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        setVoiceBlob(blob);
        if (voiceUrl) URL.revokeObjectURL(voiceUrl);
        setVoiceUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        setIsRecording(false);
      };
      mr.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone access was blocked or unavailable on this device.');
      setIsRecording(false);
    }
  };

  const stopVoiceRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const clearVoiceRecording = () => {
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    setVoiceUrl(null);
    setVoiceBlob(null);
  };

  const handleGenerateVideo = async () => {
    setVideoError(null);
    setVideoBusy(true);
    setVideoProgress(0);
    if (videoResult?.url) {
      URL.revokeObjectURL(videoResult.url);
      setVideoResult(null);
    }
    try {
      const out = await exportGreetingVideo({
        slides: videoSlides,
        transition: videoTransition,
        effect: videoEffect,
        songIndex: videoSongIdx,
        voiceAudioBlob: voiceBlob,
        onProgress: setVideoProgress,
      });
      const url = URL.createObjectURL(out.blob);
      setVideoResult({ url, blob: out.blob, ext: out.ext, mimeType: out.mimeType });
      onNotify(`Greeting video ready (.${out.ext})!`);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Video export failed in this browser.');
    } finally {
      setVideoBusy(false);
    }
  };

  const handleShareVideo = async () => {
    if (!videoResult) return;
    const file = new File([videoResult.blob], `greeting-video.${videoResult.ext}`, {
      type: videoResult.mimeType,
    });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: project.title,
          text: 'Sending you a special greeting video!',
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    buildDownload(videoResult.url, `greeting-video.${videoResult.ext}`);
    onNotify('Video downloaded so you can share it anywhere!');
  };

  // Export & Share handlers
  const handleBuildPreview = async (printMarks: boolean) => {
    setExportBusy(true);
    setShareNote(null);
    try {
      const res = await exportProjectToBlob(project, { printMarks, mimeType: 'image/png' });
      setExportPreview({ ...res, printMarks });
    } catch {
      onNotify('Could not render HD export preview.');
    } finally {
      setExportBusy(false);
    }
  };

  const handleDownloadExport = async (printMarks: boolean) => {
    setExportBusy(true);
    try {
      const res = await exportProjectToBlob(project, { printMarks, mimeType: 'image/png' });
      setExportPreview({ ...res, printMarks });
      const safeName = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'greeting-card';
      buildDownload(res.dataUrl, `${safeName}${printMarks ? '-print-ready' : '-hd'}.png`);
      onNotify(printMarks ? 'Downloaded print-ready PNG with crop guides!' : 'Downloaded HD PNG card!');
    } catch {
      onNotify('Export failed.');
    } finally {
      setExportBusy(false);
    }
  };

  const handleNativeShare = async () => {
    setShareNote(null);
    try {
      const res =
        exportPreview ?? (await exportProjectToBlob(project, { printMarks: false, mimeType: 'image/png' }));
      const file = new File([res.blob], 'greeting-card.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: project.title,
          text: `Sending you warm wishes — ${project.title}`,
        });
        setShareNote('Shared via your device share sheet!');
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: project.title,
          text: `${project.title} — ${currentOccasion.messagesEn[0]}`,
        });
        setShareNote('Shared greeting text!');
        return;
      }
      setShareNote('Direct file share is not available in this desktop browser. Download the HD PNG or use WhatsApp share below.');
    } catch {
      setShareNote('Share cancelled or unavailable.');
    }
  };

  const shareSummaryText = `${project.title}\n${
    project.layers.find((l) => l.kind === 'text' && l.text)?.text ?? currentOccasion.messagesEn[0]
  }`;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareSummaryText);
      onNotify('Greeting message copied!');
    } catch {
      onNotify('Copy unavailable in this browser.');
    }
  };

  const handleCreateCollection = () => {
    const clean = newColName.trim();
    if (!clean) return;
    const col = {
      id: makeId('col'),
      name: clean,
      emoji: newColEmoji,
      createdAt: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    };
    persistLibrary({ ...library, collections: [...library.collections, col] });
    setNewColName('');
    setLibFilter(col.id);
    onNotify(`Created collection "${col.name}"`);
  };

  const filteredTemplates =
    tplOccasionFilter === 'all'
      ? STARTER_TEMPLATES
      : STARTER_TEMPLATES.filter((t) => t.occasion === tplOccasionFilter);

  const filteredProjects = library.projects.filter((p) => {
    if (libFilter === 'all') return true;
    if (libFilter === 'drafts') return p.isDraft;
    if (libFilter === 'favorites') return Boolean(p.isFavorite);
    return p.collectionId === libFilter;
  });

  const TABS: { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'ai', label: 'AI Designer', icon: Wand2 },
    { id: 'templates', label: 'Templates', icon: Palette },
    { id: 'photo', label: 'Photo & Collage', icon: ImagePlus },
    { id: 'tools', label: 'Text & Tools', icon: Type },
    { id: 'video', label: 'Video & Voice', icon: Video },
    { id: 'library', label: 'My Library', icon: BookMarked },
    { id: 'export', label: 'Export & Share', icon: Download },
  ];

  const activeStickerItems =
    STICKER_PACKS.find((p) => p.category === stickerCat)?.items ?? STICKER_PACKS[0].items;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040a18]/82 p-2 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-heading"
        className="game-panel flex h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-amber-300/35"
      >
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b162b]/90 px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-rose-600 text-white shadow">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="studio-heading" className="sr-only">
                Creative Greeting &amp; Photo Studio
              </h2>
              <input
                type="text"
                value={project.title}
                onChange={(e) => updateProject({ title: e.target.value })}
                aria-label="Project title"
                className="w-full max-w-xs bg-transparent font-display text-sm sm:text-base font-extrabold text-white focus:outline-none focus:underline"
              />
              <div className="flex items-center gap-2 text-[10px] font-semibold text-emerald-300">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">Private On-Device · Free Local Studio</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTilt3d((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                tilt3d
                  ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                  : 'border-white/15 bg-white/5 text-frost'
              }`}
              title="Toggle 3D tilt hover effect"
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">3D Tilt</span>
            </button>
            <button
              type="button"
              onClick={() => saveCurrentProject(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-300/40 bg-sky-900/50 px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-sky-800/70 transition"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Creative Studio"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-snow hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tab Bar */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-[#0c1830]/95 px-3 py-2 sm:px-4">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-studio-tab={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                  active
                    ? 'bg-[#e5a93c] text-[#0c1830] shadow-[0_2px_0_#925f0c]'
                    : 'bg-white/5 text-frost hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Main Workspace Split */}
        <div className="flex flex-1 min-h-0 flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* Left / Top Live Canvas Preview + Quick Layer Bar */}
          <div className="flex shrink-0 flex-col items-center justify-between border-b border-white/10 bg-[radial-gradient(circle_at_center,#1a2f56_0%,#081226_100%)] p-2.5 lg:w-[54%] lg:border-b-0 lg:border-r">
            <div className="flex w-full items-center justify-between px-1 text-[11px] font-semibold text-frost/80">
              <span>
                {currentOccasion.emoji} {currentOccasion.label} · {currentSize.label} ({currentSize.ratioLabel})
              </span>
              <span className="tabular-nums text-amber-200">
                {project.layers.length} layers
              </span>
            </div>

            <StudioCanvas
              project={project}
              selectedLayerId={selectedLayerId}
              tilt3d={tilt3d}
              onSelectLayer={setSelectedLayerId}
              onUpdateLayer={updateLayer}
            />

            {/* Quick Selected Layer Controls */}
            <div className="flex w-full flex-wrap items-center justify-center gap-1.5 pt-1">
              {selectedLayer ? (
                <>
                  <button
                    type="button"
                    onClick={() => updateLayer(selectedLayer.id, { rotation: selectedLayer.rotation - 15 })}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20"
                    title="Rotate left 15°"
                  >
                    <RotateCcw className="h-3 w-3" /> -15°
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLayer(selectedLayer.id, { rotation: selectedLayer.rotation + 15 })}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20"
                    title="Rotate right 15°"
                  >
                    <RotateCw className="h-3 w-3" /> +15°
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderLayer(selectedLayer.id, 1)}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20"
                    title="Bring forward"
                  >
                    <ArrowUp className="h-3 w-3" /> Front
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderLayer(selectedLayer.id, -1)}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20"
                    title="Send backward"
                  >
                    <ArrowDown className="h-3 w-3" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateLayer(selectedLayer.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20"
                    title="Duplicate layer"
                  >
                    <Layers className="h-3 w-3" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLayer(selectedLayer.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-700/80 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-600"
                    title="Delete selected layer"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-frost/65">
                  Tip: Tap any text, sticker, QR or signature on the card to drag, resize or rotate it.
                </span>
              )}
            </div>
          </div>

          {/* Right / Bottom Inspector Panel */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-4">
            {/* TAB 1: AI DESIGNER */}
            {tab === 'ai' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white">
                    AI Card Designer
                  </h3>
                  <p className="text-xs text-frost/80">
                    Describe your occasion, mood, language (English or हिंदी), recipient or collage size to generate 4 instant editable layouts.
                  </p>
                </div>

                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. Royal gold Diwali card for family WhatsApp status"
                    aria-label="Design prompt"
                    className="w-full rounded-xl border border-white/15 bg-[#0c1830] p-3 text-sm text-white placeholder:text-frost/45 focus:border-amber-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    data-testid="generate-ai-btn"
                    onClick={handleGenerateAi}
                    className="festive-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white"
                  >
                    <Wand2 className="h-4 w-4" aria-hidden="true" />
                    Generate 4 Designs
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {AI_PROMPT_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setAiPrompt(s);
                        setAiVariations(generateAiDesignVariations(s));
                      }}
                      className="rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-frost hover:border-amber-300/60 hover:text-white transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {aiVariations.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      data-testid="ai-variation-card"
                      onClick={() => handleApplyVariation(v)}
                      className="group overflow-hidden rounded-xl border border-white/15 bg-[#0c1830]/80 text-left transition hover:border-amber-300"
                    >
                      <div
                        className="flex h-20 flex-col items-center justify-center px-3 text-center"
                        style={{
                          background: `linear-gradient(135deg, ${v.bgGradient[0]}, ${v.bgGradient[1]})`,
                        }}
                      >
                        <span className="text-xs font-extrabold drop-shadow" style={{ color: v.accentColor }}>
                          {v.headline}
                        </span>
                        <span className="mt-0.5 text-[10px] text-white/85 truncate max-w-full">
                          {v.subline}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-3 py-2">
                        <div>
                          <div className="text-xs font-bold text-white group-hover:text-amber-200">
                            {v.label}
                          </div>
                          <div className="text-[10px] text-frost/70">
                            {v.styleTag} · {v.font}
                          </div>
                        </div>
                        <span className="text-xs font-bold text-amber-300">Use →</span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/35 p-3 text-[11px] text-emerald-100">
                  <strong>Free-First Notice:</strong> The built-in AI Designer runs 100% locally in your browser at zero cost with no login required. Optional photorealistic cloud AI image generation requires an external paid AI API service.
                </div>
              </div>
            )}

            {/* TAB 2: TEMPLATES & OCCASIONS */}
            {tab === 'templates' && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTplOccasionFilter('all')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      tplOccasionFilter === 'all'
                        ? 'bg-[#e5a93c] text-[#0c1830]'
                        : 'bg-white/8 text-frost hover:bg-white/15'
                    }`}
                  >
                    All ({STARTER_TEMPLATES.length})
                  </button>
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => setTplOccasionFilter(occ.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        tplOccasionFilter === occ.id
                          ? 'bg-[#e5a93c] text-[#0c1830]'
                          : 'bg-white/8 text-frost hover:bg-white/15'
                      }`}
                    >
                      <span>{occ.emoji}</span>
                      <span>{occ.label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {filteredTemplates.map((tpl) => {
                    const isFav = library.favoriteTemplateIds.includes(tpl.id);
                    const occ = getOccasionDef(tpl.occasion);
                    return (
                      <div
                        key={tpl.id}
                        className="overflow-hidden rounded-xl border border-white/15 bg-[#0c1830]/85"
                      >
                        <div
                          className="relative flex h-24 flex-col items-center justify-center px-3 text-center"
                          style={{
                            background: `linear-gradient(135deg, ${tpl.bgGradient[0]}, ${tpl.bgGradient[1]})`,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => toggleFavoriteTemplate(tpl.id)}
                            aria-label={isFav ? 'Remove favorite template' : 'Favorite template'}
                            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 text-amber-300 hover:bg-black/55"
                          >
                            <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-300' : ''}`} />
                          </button>
                          <span className="text-sm font-extrabold" style={{ color: tpl.accentColor }}>
                            {tpl.headline}
                          </span>
                          <span className="text-[10px] text-white/85">{tpl.subline}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 p-2.5">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">{tpl.name}</div>
                            <div className="text-[10px] text-frost/70">
                              {occ.emoji} {occ.hindiLabel} · {tpl.collageLayout !== 'single' ? 'Collage' : 'Card'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setProject(createProjectFromTemplate(tpl));
                              setSelectedLayerId(null);
                              setExportPreview(null);
                              onNotify(`Loaded "${tpl.name}"`);
                            }}
                            className="festive-btn-secondary shrink-0 rounded-lg px-3 py-1 text-[11px] font-bold text-white"
                          >
                            Use
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: PHOTO & COLLAGE */}
            {tab === 'photo' && (
              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Collage Layout
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {COLLAGE_LAYOUTS.map((layout) => (
                      <button
                        key={layout.id}
                        type="button"
                        data-collage-layout={layout.id}
                        onClick={() => {
                          updateProject({ collageLayout: layout.id });
                          setActiveSlotIdx(0);
                        }}
                        className={`flex flex-col items-center rounded-lg border py-2 px-1 text-[11px] font-bold transition ${
                          project.collageLayout === layout.id
                            ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                            : 'border-white/10 bg-[#0c1830]/75 text-frost hover:bg-white/10'
                        }`}
                      >
                        <span className="text-base leading-none">{layout.icon}</span>
                        <span className="mt-1 truncate max-w-full">{layout.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Slot Photo Uploaders */}
                <div className="space-y-2 rounded-xl border border-white/12 bg-[#0c1830]/75 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Private Photo Slots (Stored On-Device)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Array.from({ length: activeSlotCount }, (_, idx) => {
                      const slot = project.collageSlots[idx];
                      const active = activeSlotIdx === idx;
                      return (
                        <div
                          key={slot.id}
                          onClick={() => setActiveSlotIdx(idx)}
                          className={`flex flex-col gap-1.5 rounded-lg border p-2 cursor-pointer ${
                            active ? 'border-amber-300 bg-white/10' : 'border-white/10 bg-white/5'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold text-white">
                            <span>Slot {idx + 1}</span>
                            {slot.imageDataUrl && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setProject((prev) => ({
                                    ...prev,
                                    collageSlots: prev.collageSlots.map((s, i) =>
                                      i === idx ? { ...s, imageDataUrl: null } : s
                                    ),
                                  }));
                                }}
                                className="text-rose-300 hover:text-rose-200"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <label className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md bg-sky-800/80 px-2 py-1.5 text-[11px] font-bold text-white hover:bg-sky-700">
                            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                            {slot.imageDataUrl ? 'Replace Photo' : 'Upload Photo'}
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => void handleSlotUpload(idx, e)}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  {project.collageSlots[activeSlotIdx]?.imageDataUrl && (
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[10px] font-bold text-frost/85">
                      <label className="space-y-1">
                        <span>Zoom ({project.collageSlots[activeSlotIdx].zoom.toFixed(1)}×)</span>
                        <input
                          type="range"
                          min={1}
                          max={2.4}
                          step={0.05}
                          value={project.collageSlots[activeSlotIdx].zoom}
                          onChange={(e) =>
                            setProject((prev) => ({
                              ...prev,
                              collageSlots: prev.collageSlots.map((s, i) =>
                                i === activeSlotIdx ? { ...s, zoom: Number(e.target.value) } : s
                              ),
                            }))
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Pan X</span>
                        <input
                          type="range"
                          min={-0.45}
                          max={0.45}
                          step={0.05}
                          value={project.collageSlots[activeSlotIdx].offsetX}
                          onChange={(e) =>
                            setProject((prev) => ({
                              ...prev,
                              collageSlots: prev.collageSlots.map((s, i) =>
                                i === activeSlotIdx ? { ...s, offsetX: Number(e.target.value) } : s
                              ),
                            }))
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Pan Y</span>
                        <input
                          type="range"
                          min={-0.45}
                          max={0.45}
                          step={0.05}
                          value={project.collageSlots[activeSlotIdx].offsetY}
                          onChange={(e) =>
                            setProject((prev) => ({
                              ...prev,
                              collageSlots: prev.collageSlots.map((s, i) =>
                                i === activeSlotIdx ? { ...s, offsetY: Number(e.target.value) } : s
                              ),
                            }))
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Background & Custom Photo */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Background
                    </span>
                    <div className="flex gap-1.5">
                      <label className="cursor-pointer rounded-md bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/20">
                        Upload BG Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => void handleBgUpload(e)}
                        />
                      </label>
                      {project.bgImageDataUrl && (
                        <button
                          type="button"
                          onClick={() => updateProject({ bgImageDataUrl: null })}
                          className="rounded-md bg-rose-900/70 px-2 py-1 text-[10px] font-bold text-rose-100"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                    {BACKGROUND_PRESETS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => updateProject({ bgGradient: bg.colors })}
                        title={bg.label}
                        className="h-8 rounded-lg border border-white/25 transition hover:scale-105"
                        style={{ background: `linear-gradient(135deg, ${bg.colors[0]}, ${bg.colors[1]})` }}
                      />
                    ))}
                  </div>
                  {project.bgImageDataUrl && (
                    <label className="block text-[11px] font-bold text-frost/85">
                      Background Dim ({Math.round(project.bgDim * 100)}%)
                      <input
                        type="range"
                        min={0}
                        max={0.75}
                        step={0.05}
                        value={project.bgDim}
                        onChange={(e) => updateProject({ bgDim: Number(e.target.value) })}
                        className="mt-1 w-full accent-amber-400"
                      />
                    </label>
                  )}
                </div>

                {/* Frames */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Photo Frame Style
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {FRAME_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateProject({ frameStyle: f.id })}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          project.frameStyle === f.id
                            ? 'bg-[#e5a93c] text-[#0c1830]'
                            : 'bg-white/8 text-frost hover:bg-white/15'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Photo Filters */}
                <div className="space-y-2.5 rounded-xl border border-white/12 bg-[#0c1830]/75 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Photo Filters
                    </span>
                    <button
                      type="button"
                      onClick={() => updateProject({ photoFilters: { ...DEFAULT_FILTERS } })}
                      className="text-[10px] font-bold text-sky-300 hover:underline"
                    >
                      Reset Filters
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {FILTER_PRESETS.map((fp) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => updateProject({ photoFilters: { ...fp.filters } })}
                        className="rounded-md border border-white/12 bg-white/8 px-2.5 py-1 text-[11px] font-bold text-white hover:border-amber-300/60"
                      >
                        {fp.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[10px] font-bold text-frost/85">
                    {(
                      [
                        ['brightness', 'Brightness', 50, 150, '%'],
                        ['contrast', 'Contrast', 50, 160, '%'],
                        ['saturation', 'Saturation', 0, 200, '%'],
                        ['blur', 'Blur', 0, 10, 'px'],
                        ['sepia', 'Sepia', 0, 100, '%'],
                        ['grayscale', 'Grayscale', 0, 100, '%'],
                      ] as const
                    ).map(([key, label, min, max, unit]) => (
                      <label key={key} className="space-y-0.5">
                        <div className="flex justify-between">
                          <span>{label}</span>
                          <span className="tabular-nums text-amber-200">
                            {project.photoFilters[key]}
                            {unit}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={project.photoFilters[key]}
                          onChange={(e) => updateFilter(key, Number(e.target.value))}
                          className="w-full accent-amber-400"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TEXT & TOOLS */}
            {tab === 'tools' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddText()}
                    className="festive-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Text Layer
                  </button>
                </div>

                {/* Selected Text Inspector */}
                {selectedLayer?.kind === 'text' && (
                  <div className="space-y-2.5 rounded-xl border border-amber-300/40 bg-[#0c1830]/90 p-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Edit Selected Text
                    </div>
                    <textarea
                      rows={2}
                      value={selectedLayer.text ?? ''}
                      onChange={(e) => updateLayer(selectedLayer.id, { text: e.target.value })}
                      className="w-full rounded-lg border border-white/15 bg-[#122240] p-2 text-xs text-white focus:border-amber-300 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={selectedLayer.font ?? 'Fraunces'}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { font: e.target.value as StudioFontId })
                        }
                        aria-label="Font family"
                        className="rounded-lg border border-white/15 bg-[#122240] px-2 py-1.5 text-xs text-white"
                      >
                        {STUDIO_FONTS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-frost">
                        <span>Size</span>
                        <input
                          type="range"
                          min={18}
                          max={120}
                          value={selectedLayer.fontSize ?? 44}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })
                          }
                          className="flex-1 accent-amber-400"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {TEXT_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateLayer(selectedLayer.id, { color: c })}
                          className={`h-6 w-6 rounded-full border-2 ${
                            selectedLayer.color === c ? 'border-amber-300 scale-110' : 'border-white/25'
                          }`}
                          style={{ backgroundColor: c }}
                          aria-label={`Color ${c}`}
                        />
                      ))}
                      <input
                        type="color"
                        value={selectedLayer.color ?? '#ffffff'}
                        onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                        aria-label="Custom text color"
                        className="h-6 w-8 cursor-pointer rounded bg-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => updateLayer(selectedLayer.id, { shadow: !selectedLayer.shadow })}
                        className={`ml-auto rounded-md px-2 py-1 text-[10px] font-bold ${
                          selectedLayer.shadow ? 'bg-amber-400/25 text-amber-200' : 'bg-white/10 text-frost'
                        }`}
                      >
                        Shadow
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-frost/85">
                      <label className="space-y-0.5">
                        <span>Opacity ({Math.round(selectedLayer.opacity * 100)}%)</span>
                        <input
                          type="range"
                          min={0.15}
                          max={1}
                          step={0.05}
                          value={selectedLayer.opacity}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                      <label className="space-y-0.5">
                        <span>Align</span>
                        <div className="grid grid-cols-3 gap-1">
                          {(['left', 'center', 'right'] as const).map((al) => (
                            <button
                              key={al}
                              type="button"
                              onClick={() => updateLayer(selectedLayer.id, { align: al })}
                              className={`rounded py-1 text-[10px] capitalize ${
                                (selectedLayer.align ?? 'center') === al
                                  ? 'bg-[#e5a93c] text-[#0c1830]'
                                  : 'bg-white/10 text-frost'
                              }`}
                            >
                              {al}
                            </button>
                          ))}
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                {/* Bilingual Ready-Made Messages */}
                <div className="space-y-2 rounded-xl border border-white/12 bg-[#0c1830]/75 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Ready-Made Messages ({currentOccasion.label})
                    </span>
                    <div className="flex rounded-md bg-white/10 p-0.5 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setMsgLang('en')}
                        className={`rounded px-2 py-0.5 ${
                          msgLang === 'en' ? 'bg-[#e5a93c] text-[#0c1830]' : 'text-frost'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => setMsgLang('hi')}
                        className={`rounded px-2 py-0.5 ${
                          msgLang === 'hi' ? 'bg-[#e5a93c] text-[#0c1830]' : 'text-frost'
                        }`}
                      >
                        हिंदी
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {(msgLang === 'hi' ? currentOccasion.messagesHi : currentOccasion.messagesEn).map(
                      (msg, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (selectedLayer?.kind === 'text') {
                              updateLayer(selectedLayer.id, {
                                text: msg,
                                font: msgLang === 'hi' ? 'Noto Sans Devanagari' : selectedLayer.font,
                              });
                            } else {
                              handleAddText(msg);
                            }
                            onNotify(msgLang === 'hi' ? 'Hindi message added!' : 'Message added!');
                          }}
                          className="block w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white hover:border-amber-300/60 hover:bg-white/10 transition"
                        >
                          {msg}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Stickers & Animated Effects */}
                <div className="space-y-2 rounded-xl border border-white/12 bg-[#0c1830]/75 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Animated Effects
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {EFFECT_OPTIONS.map((ef) => (
                      <button
                        key={ef.id}
                        type="button"
                        onClick={() => updateProject({ effect: ef.id })}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold ${
                          project.effect === ef.id
                            ? 'bg-[#e5a93c] text-[#0c1830]'
                            : 'bg-white/8 text-frost hover:bg-white/15'
                        }`}
                      >
                        <span>{ef.emoji}</span>
                        <span>{ef.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap gap-1">
                    {STICKER_PACKS.map((p) => (
                      <button
                        key={p.category}
                        type="button"
                        onClick={() => setStickerCat(p.category)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          stickerCat === p.category
                            ? 'bg-sky-400/25 text-sky-200 border border-sky-300/40'
                            : 'bg-white/5 text-frost/80'
                        }`}
                      >
                        {p.category}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {activeStickerItems.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleAddSticker(emoji)}
                        className="flex h-10 items-center justify-center rounded-lg bg-white/5 text-2xl hover:bg-white/15 hover:scale-105 transition"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Personal Signature Pad */}
                <SignaturePad onSaveSignature={handleAddSignature} />

                {/* Real QR Code Generator */}
                <div className="space-y-2 rounded-xl border border-white/12 bg-[#0c1830]/75 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                    Scannable QR Code Generator
                  </div>
                  <input
                    type="text"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    placeholder="Enter URL, message, phone, or UPI ID"
                    aria-label="QR code text"
                    className="w-full rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-xs text-white focus:border-amber-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={qrBusy}
                    data-testid="add-qr-btn"
                    onClick={() => void handleAddQrCode()}
                    className="festive-btn-secondary w-full rounded-lg py-2 text-xs font-bold text-white"
                  >
                    {qrBusy ? 'Generating…' : 'Generate & Add QR Code'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: VIDEO & VOICE GREETINGS */}
            {tab === 'video' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-white">
                      Animated Video Greetings
                    </h3>
                    <p className="text-[11px] text-frost/80">
                      Build a short slideshow video with music and your recorded voice right in your browser.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleImportCardSnapshot()}
                    className="shrink-0 rounded-lg border border-amber-300/45 bg-amber-400/15 px-2.5 py-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-400/25"
                  >
                    Use Current Card
                  </button>
                </div>

                {/* Slide Editor */}
                <div className="space-y-2">
                  {videoSlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="rounded-xl border border-white/12 bg-[#0c1830]/80 p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
                        <span>Slide {idx + 1}</span>
                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer rounded bg-sky-800/80 px-2 py-0.5 text-[10px] text-white">
                            {slide.imageDataUrl ? 'Change Photo' : 'Add Photo'}
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => void handleSlidePhoto(idx, e)}
                            />
                          </label>
                          {videoSlides.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setVideoSlides((p) => p.filter((s) => s.id !== slide.id))}
                              className="text-rose-300 hover:text-rose-200"
                              aria-label={`Remove slide ${idx + 1}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={slide.caption}
                        onChange={(e) =>
                          setVideoSlides((prev) =>
                            prev.map((s) => (s.id === slide.id ? { ...s, caption: e.target.value } : s))
                          )
                        }
                        placeholder="Caption text..."
                        className="w-full rounded-lg border border-white/15 bg-[#122240] px-2.5 py-1.5 text-xs text-white"
                      />
                      <label className="flex items-center justify-between gap-2 text-[10px] font-bold text-frost">
                        <span>Duration: {slide.durationSec.toFixed(1)}s</span>
                        <input
                          type="range"
                          min={2}
                          max={5}
                          step={0.5}
                          value={slide.durationSec}
                          onChange={(e) =>
                            setVideoSlides((prev) =>
                              prev.map((s) =>
                                s.id === slide.id ? { ...s, durationSec: Number(e.target.value) } : s
                              )
                            )
                          }
                          className="w-36 accent-amber-400"
                        />
                      </label>
                    </div>
                  ))}
                  {videoSlides.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddSlide}
                      className="w-full rounded-lg border border-dashed border-white/25 py-1.5 text-[11px] font-bold text-frost hover:border-amber-300/60 hover:text-white"
                    >
                      + Add Slide ({videoSlides.length}/4)
                    </button>
                  )}
                </div>

                {/* Transitions, Effect & Music */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-[11px] font-bold text-frost">
                  <label className="space-y-1">
                    <span>Transition</span>
                    <select
                      value={videoTransition}
                      onChange={(e) => setVideoTransition(e.target.value as VideoTransitionId)}
                      className="w-full rounded-lg border border-white/15 bg-[#0c1830] px-2 py-1.5 text-xs text-white"
                    >
                      <option value="fade">Fade</option>
                      <option value="zoom">Zoom</option>
                      <option value="slide">Slide</option>
                      <option value="sparkle">Sparkle</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span>Effect</span>
                    <select
                      value={videoEffect}
                      onChange={(e) => setVideoEffect(e.target.value as CardEffectId)}
                      className="w-full rounded-lg border border-white/15 bg-[#0c1830] px-2 py-1.5 text-xs text-white"
                    >
                      {EFFECT_OPTIONS.map((ef) => (
                        <option key={ef.id} value={ef.id}>
                          {ef.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span>Music</span>
                    <select
                      value={videoSongIdx}
                      onChange={(e) => setVideoSongIdx(Number(e.target.value))}
                      className="w-full rounded-lg border border-white/15 bg-[#0c1830] px-2 py-1.5 text-xs text-white"
                    >
                      <option value={-1}>Silent</option>
                      {CHRISTMAS_SONGS.map((song, idx) => (
                        <option key={song.id} value={idx}>
                          {song.shortTitle}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Microphone Voice Message Recorder */}
                <div className="space-y-2 rounded-xl border border-white/12 bg-[#0c1830]/80 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Personal Voice Message
                    </span>
                    {voiceUrl && (
                      <button
                        type="button"
                        onClick={clearVoiceRecording}
                        className="text-[10px] font-bold text-rose-300 hover:underline"
                      >
                        Clear Audio
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!isRecording ? (
                      <button
                        type="button"
                        onClick={() => void startVoiceRecording()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-600"
                      >
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                        Record Voice Message
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopVoiceRecording}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#0c1830]"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        Stop Recording
                      </button>
                    )}
                  </div>
                  {micError && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-200">
                      <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {micError}
                    </div>
                  )}
                  {voiceUrl && <audio controls src={voiceUrl} className="w-full h-9" />}
                </div>

                {/* Export Button & Preview */}
                <button
                  type="button"
                  disabled={videoBusy}
                  onClick={() => void handleGenerateVideo()}
                  className="festive-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  {videoBusy
                    ? `Rendering Video… ${Math.round(videoProgress * 100)}%`
                    : 'Generate & Preview Video'}
                </button>
                {videoBusy && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-[width]"
                      style={{ width: `${Math.round(videoProgress * 100)}%` }}
                    />
                  </div>
                )}
                {videoError && (
                  <div className="rounded-lg border border-rose-400/50 bg-rose-950/60 p-2.5 text-xs text-rose-100">
                    {videoError}
                  </div>
                )}
                {videoResult && (
                  <div className="space-y-2 rounded-xl border border-emerald-400/40 bg-[#0c1830]/90 p-3">
                    <video
                      controls
                      playsInline
                      src={videoResult.url}
                      className="mx-auto max-h-60 rounded-lg border border-white/15"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          buildDownload(videoResult.url, `greeting-video.${videoResult.ext}`)
                        }
                        className="festive-btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download (.{videoResult.ext})
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShareVideo()}
                        className="festive-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold text-white"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Share Video
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: MY LIBRARY */}
            {tab === 'library' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-testid="save-card-btn"
                    onClick={() => saveCurrentProject(false)}
                    className="festive-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Card
                  </button>
                  <button
                    type="button"
                    data-testid="save-draft-btn"
                    onClick={() => saveCurrentProject(true)}
                    className="festive-btn-secondary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white"
                  >
                    Save as Draft
                  </button>
                </div>

                {/* New Collection */}
                <div className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0c1830]/75 p-2.5">
                  <select
                    value={newColEmoji}
                    onChange={(e) => setNewColEmoji(e.target.value)}
                    aria-label="Collection emoji"
                    className="rounded-lg bg-[#122240] px-1.5 py-1.5 text-sm"
                  >
                    {COLLECTION_EMOJIS.map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => setNewColName(e.target.value)}
                    placeholder="New collection name…"
                    className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#122240] px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCollection}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/30"
                  >
                    <FolderPlus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: `All (${library.projects.length})` },
                    { id: 'drafts', label: 'Drafts' },
                    { id: 'favorites', label: 'Favorites' },
                    ...library.collections.map((c) => ({ id: c.id, label: `${c.emoji} ${c.name}` })),
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLibFilter(f.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        libFilter === f.id ? 'bg-[#e5a93c] text-[#0c1830]' : 'bg-white/8 text-frost'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Saved Projects */}
                <div className="space-y-2">
                  {!libraryLoaded ? (
                    <div className="text-xs text-frost/70">Loading your private library…</div>
                  ) : filteredProjects.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#0c1830]/60 p-4 text-center text-xs text-frost/75">
                      No saved cards in this view yet. Click <strong>Save Card</strong> or <strong>Save as Draft</strong> to keep your designs privately on this device.
                    </div>
                  ) : (
                    filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col gap-2 rounded-xl border border-white/15 bg-[#0c1830]/85 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-extrabold text-white">{p.title}</div>
                            <div className="text-[10px] text-frost/70">
                              {p.isDraft ? 'Draft' : 'Saved'} · Updated {p.updatedAt}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const nextProjects = library.projects.map((x) =>
                                x.id === p.id ? { ...x, isFavorite: !x.isFavorite } : x
                              );
                              persistLibrary({ ...library, projects: nextProjects });
                            }}
                            aria-label="Toggle favorite card"
                            className="text-rose-300"
                          >
                            <Heart className={`h-4 w-4 ${p.isFavorite ? 'fill-rose-400' : ''}`} />
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setProject(p);
                              setSelectedLayerId(null);
                              setExportPreview(null);
                              onNotify(`Opened "${p.title}"`);
                            }}
                            className="rounded-md bg-amber-400/20 px-2.5 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-400/30"
                          >
                            Open &amp; Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const dup: StudioProject = {
                                ...p,
                                id: makeId('proj'),
                                title: `${p.title} (Copy)`,
                              };
                              persistLibrary({ ...library, projects: [dup, ...library.projects] });
                            }}
                            className="rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white"
                          >
                            Duplicate
                          </button>
                          <select
                            value={p.collectionId}
                            onChange={(e) => {
                              const nextProjects = library.projects.map((x) =>
                                x.id === p.id ? { ...x, collectionId: e.target.value } : x
                              );
                              persistLibrary({ ...library, projects: nextProjects });
                            }}
                            aria-label="Move to collection"
                            className="rounded-md bg-[#122240] px-1.5 py-1 text-[10px] text-white"
                          >
                            {library.collections.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.emoji} {c.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              persistLibrary({
                                ...library,
                                projects: library.projects.filter((x) => x.id !== p.id),
                              })
                            }
                            className="ml-auto rounded-md bg-rose-900/70 px-2 py-1 text-[10px] font-bold text-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Favorite Templates */}
                {library.favoriteTemplateIds.length > 0 && (
                  <div className="space-y-1.5 border-t border-white/10 pt-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Favorite Templates
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STARTER_TEMPLATES.filter((t) =>
                        library.favoriteTemplateIds.includes(t.id)
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setProject(createProjectFromTemplate(t));
                            setSelectedLayerId(null);
                            onNotify(`Loaded favorite "${t.name}"`);
                          }}
                          className="rounded-lg border border-amber-300/40 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-100"
                        >
                          ⭐ {t.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 7: EXPORT & SHARE */}
            {tab === 'export' && (
              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Card Size Preset
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CARD_SIZES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          updateProject({ sizeId: s.id as CardSizeId });
                          setExportPreview(null);
                        }}
                        className={`rounded-lg border p-2 text-left transition ${
                          project.sizeId === s.id
                            ? 'border-amber-300 bg-amber-400/20'
                            : 'border-white/10 bg-[#0c1830]/75 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{s.label}</div>
                        <div className="text-[10px] text-frost/75 tabular-nums">
                          {s.width}×{s.height} · {s.ratioLabel}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview & Export Actions */}
                <div className="space-y-2">
                  <button
                    type="button"
                    data-testid="export-preview-btn"
                    disabled={exportBusy}
                    onClick={() => void handleBuildPreview(false)}
                    className="festive-btn-secondary w-full rounded-xl py-2 text-xs font-bold text-white"
                  >
                    {exportBusy ? 'Rendering HD Preview…' : 'Preview Before Download'}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={exportBusy}
                      onClick={() => void handleDownloadExport(false)}
                      className="festive-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold text-white"
                    >
                      <Download className="h-3.5 w-3.5" /> Download HD PNG
                    </button>
                    <button
                      type="button"
                      disabled={exportBusy}
                      onClick={() => void handleDownloadExport(true)}
                      className="festive-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold text-amber-200"
                    >
                      <Printer className="h-3.5 w-3.5" /> Print-Ready PNG
                    </button>
                  </div>
                </div>

                {exportPreview && (
                  <div className="space-y-1.5 rounded-xl border border-amber-300/40 bg-[#0c1830]/85 p-3 text-center">
                    <img
                      src={exportPreview.dataUrl}
                      alt="Export preview"
                      data-testid="export-preview-img"
                      className="mx-auto max-h-56 rounded-lg border border-white/15 object-contain"
                    />
                    <div className="text-[10px] font-bold text-frost/80 tabular-nums">
                      Ready: {exportPreview.width}×{exportPreview.height}px PNG
                      {exportPreview.printMarks ? ' · With Print Crop Guides' : ''}
                    </div>
                  </div>
                )}

                {/* Social Sharing */}
                <div className="space-y-2 rounded-xl border border-white/12 bg-[#0c1830]/75 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Share Your Creation
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleNativeShare()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-700 py-2 text-xs font-bold text-white hover:bg-sky-600"
                    >
                      <Share2 className="h-3.5 w-3.5" /> Native Share
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(shareSummaryText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> WhatsApp
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyMessage()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 py-1.5 text-[11px] font-bold text-frost hover:bg-white/10"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Greeting Message
                  </button>
                  {shareNote && <div className="text-[11px] text-amber-200">{shareNote}</div>}
                </div>

                {/* Honest Free-First Services Breakdown */}
                <div className="rounded-xl border border-sky-400/30 bg-sky-950/35 p-3 text-[11px] text-sky-100 space-y-1">
                  <div className="font-bold text-amber-200">Free Local vs Optional Paid Services</div>
                  <p>
                    <strong>100% Free in Browser:</strong> AI Design Variations, 11 Occasions, EN/HI messages, Photo Collages, Filters, Signatures, Scannable QR Codes, Video &amp; Voice Export, HD/Print PNG Download, and Private On-Device Library.
                  </p>
                  <p className="text-sky-200/85">
                    <strong>Requires External Paid Services (Not Included):</strong> Cloud photo backup/cross-device sync, photorealistic cloud AI image generation APIs, and automated SMS/payment gateway verification.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
