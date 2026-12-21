import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Award, Check, Crop, Lock, Trash2, Upload, User, X } from 'lucide-react';
import { getAchievementValue } from '../game/rules';
import { ACHIEVEMENTS, AVATAR_FRAMES, PRESET_AVATARS, STICKERS, WORLD_CHILDREN } from '../game/socialData';
import { AvatarFrameId, PlayerProfile, PlayerProgress } from '../game/types';
import { CoinIcon } from './GameIcons';

interface ProfileModalProps {
  progress: PlayerProgress;
  onUpdateProfile: (
    patch: Partial<
      Pick<
        PlayerProfile,
        'nickname' | 'avatarId' | 'customPhotoDataUrl' | 'frameId' | 'favoriteStickerId' | 'bio'
      >
    >
  ) => void;
  onUnlockFrame: (frameId: AvatarFrameId) => void;
  onUnlockSticker: (stickerId: string) => void;
  onClaimAchievement: (achId: string) => void;
  onClose: () => void;
}

export function ProfileModal({
  progress,
  onUpdateProfile,
  onUnlockFrame,
  onUnlockSticker,
  onClaimAchievement,
  onClose,
}: ProfileModalProps) {
  const [tab, setTab] = useState<'profile' | 'frames' | 'achievements'>('profile');
  const [nickname, setNickname] = useState(progress.profile.nickname);
  const [bio, setBio] = useState(progress.profile.bio);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState(false);

  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const currentFrame = AVATAR_FRAMES.find((f) => f.id === progress.profile.frameId) ?? AVATAR_FRAMES[0];
  const currentAvatar =
    PRESET_AVATARS.find((a) => a.id === progress.profile.avatarId) ?? PRESET_AVATARS[0];
  const favSticker = STICKERS.find((s) => s.id === progress.profile.favoriteStickerId);

  const drawCropPreview = () => {
    const canvas = cropCanvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0c1830';
    ctx.fillRect(0, 0, size, size);

    const baseScale = Math.max(size / img.width, size / img.height);
    const drawW = img.width * baseScale * zoom;
    const drawH = img.height * baseScale * zoom;
    const dx = (size - drawW) / 2 + panX * (size * 0.35);
    const dy = (size - drawH) / 2 + panY * (size * 0.35);
    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Subtle circle crop guide
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 204, 92, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  useEffect(() => {
    if (!cropSrc) {
      loadedImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      loadedImgRef.current = img;
      drawCropPreview();
    };
    img.src = cropSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropSrc]);

  useEffect(() => {
    if (cropSrc && loadedImgRef.current) drawCropPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, panX, panY]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please pick a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setZoom(1.1);
      setPanX(0);
      setPanY(0);
      setCropSrc(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCrop = () => {
    const img = loadedImgRef.current;
    if (!img) return;
    const out = document.createElement('canvas');
    out.width = 160;
    out.height = 160;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    const size = 160;
    const baseScale = Math.max(size / img.width, size / img.height);
    const drawW = img.width * baseScale * zoom;
    const drawH = img.height * baseScale * zoom;
    const dx = (size - drawW) / 2 + panX * (size * 0.35);
    const dy = (size - drawH) / 2 + panY * (size * 0.35);
    ctx.drawImage(img, dx, dy, drawW, drawH);
    const dataUrl = out.toDataURL('image/jpeg', 0.86);
    onUpdateProfile({ customPhotoDataUrl: dataUrl });
    setCropSrc(null);
  };

  const handleSaveText = () => {
    onUpdateProfile({ nickname, bio });
    setSavedNote(true);
    window.setTimeout(() => setSavedNote(false), 1800);
  };

  const claimableCount = ACHIEVEMENTS.filter(
    (a) =>
      getAchievementValue(progress, a.metric) >= a.target &&
      !progress.claimedAchievements.includes(a.id)
  ).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060d1c]/75 p-3 sm:p-5">
      <div
        className="game-panel flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br overflow-hidden"
              style={{
                boxShadow: `0 0 0 3px ${currentFrame.ringColor}, 0 0 12px ${currentFrame.accentColor}66`,
              }}
            >
              {progress.profile.customPhotoDataUrl ? (
                <img
                  src={progress.profile.customPhotoDataUrl}
                  alt={progress.profile.nickname}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${currentAvatar.bg} text-2xl`}>
                  {currentAvatar.emoji}
                </span>
              )}
              {favSticker && (
                <span
                  className={`absolute -bottom-0.5 -right-0.5 text-sm ${
                    favSticker.anim === 'bounce' ? 'stk-bounce' : 'stk-pulse'
                  }`}
                  aria-hidden="true"
                >
                  {favSticker.emoji}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 id="profile-modal-title" className="font-display truncate text-xl font-extrabold text-white">
                {progress.profile.nickname}
              </h2>
              <div className="flex items-center gap-2 text-xs text-frost/85">
                <span>Guest Hero</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-300 tabular-nums">
                  <CoinIcon className="h-3.5 w-3.5" />
                  {progress.totalCoins}
                </span>
                <span>·</span>
                <span className="text-sky-300 font-bold tabular-nums">{progress.rewardPoints} pts</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-snow hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 border-b border-white/10 bg-[#0b162b]/60 px-4 py-2.5">
          {[
            { id: 'profile' as const, label: 'Profile & Photo', icon: User },
            { id: 'frames' as const, label: 'Frames & Stickers', icon: Crop },
            { id: 'achievements' as const, label: `Badges${claimableCount > 0 ? ` (${claimableCount})` : ''}`, icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                  active
                    ? 'bg-[#e5a93c] text-[#0c1830]'
                    : 'bg-white/5 text-frost hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {tab === 'profile' && (
            <>
              {/* Quick stats row */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-[#0c1830]/80 border border-white/10 p-2">
                  <div className="font-display text-lg font-extrabold text-white tabular-nums">
                    {progress.rescuedChildIds.length}/{WORLD_CHILDREN.length}
                  </div>
                  <div className="text-[10px] text-frost/80">Kids Saved</div>
                </div>
                <div className="rounded-xl bg-[#0c1830]/80 border border-white/10 p-2">
                  <div className="font-display text-lg font-extrabold text-amber-300 tabular-nums">{progress.bossesDefeated.length}/6</div>
                  <div className="text-[10px] text-frost/80">Bosses</div>
                </div>
                <div className="rounded-xl bg-[#0c1830]/80 border border-white/10 p-2">
                  <div className="font-display text-lg font-extrabold text-sky-300 tabular-nums">{progress.enemiesDefeatedTotal}</div>
                  <div className="text-[10px] text-frost/80">Monsters</div>
                </div>
                <div className="rounded-xl bg-[#0c1830]/80 border border-white/10 p-2">
                  <div className="font-display text-lg font-extrabold text-emerald-300 tabular-nums">{progress.secretsSolvedTotal}</div>
                  <div className="text-[10px] text-frost/80">Secrets</div>
                </div>
              </div>

              {/* Nickname & Bio */}
              <div className="rounded-xl border border-white/10 bg-[#0c1830]/75 p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Identity (No Login Required)
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-frost">
                    Nickname
                    <input
                      type="text"
                      value={nickname}
                      maxLength={22}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Santa Hero"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-frost">
                    Bio / Holiday Greeting
                    <input
                      type="text"
                      value={bio}
                      maxLength={90}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Saving Christmas!"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#122240] px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-frost/75">Saved automatically on your device</span>
                  <button
                    type="button"
                    onClick={handleSaveText}
                    className="festive-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    {savedNote ? 'Saved!' : 'Save Name'}
                  </button>
                </div>
              </div>

              {/* Custom Photo Upload & Interactive Cropper */}
              <div className="rounded-xl border border-amber-300/30 bg-[#0c1830]/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Custom Profile Photo
                    </div>
                    <div className="text-[11px] text-frost/80">Upload any photo, zoom & crop locally in your browser.</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="festive-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-snow">
                      <Upload className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      Upload Photo
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    {progress.profile.customPhotoDataUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateProfile({ customPhotoDataUrl: null })}
                        aria-label="Remove custom photo"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-900/60 text-rose-200 hover:bg-rose-800/80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {uploadError && <div className="text-xs font-bold text-rose-300">{uploadError}</div>}

                {cropSrc && (
                  <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#081224] p-4 sm:flex-row">
                    <canvas
                      ref={cropCanvasRef}
                      width={160}
                      height={160}
                      className="h-36 w-36 shrink-0 rounded-full border-2 border-amber-300/70 bg-[#0c1830]"
                    />
                    <div className="w-full space-y-2 text-xs">
                      <label className="block text-frost">
                        Zoom ({zoom.toFixed(1)}x)
                        <input
                          type="range"
                          min="1"
                          max="3"
                          step="0.05"
                          value={zoom}
                          onChange={(e) => setZoom(Number(e.target.value))}
                          className="mt-1 w-full accent-amber-400"
                        />
                      </label>
                      <label className="block text-frost">
                        Horizontal Position
                        <input
                          type="range"
                          min="-1"
                          max="1"
                          step="0.05"
                          value={panX}
                          onChange={(e) => setPanX(Number(e.target.value))}
                          className="mt-1 w-full accent-amber-400"
                        />
                      </label>
                      <label className="block text-frost">
                        Vertical Position
                        <input
                          type="range"
                          min="-1"
                          max="1"
                          step="0.05"
                          value={panY}
                          onChange={(e) => setPanY(Number(e.target.value))}
                          className="mt-1 w-full accent-amber-400"
                        />
                      </label>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleApplyCrop}
                          className="festive-btn-primary rounded-lg px-4 py-1.5 text-xs font-bold text-white"
                        >
                          Save Cropped Photo
                        </button>
                        <button
                          type="button"
                          onClick={() => setCropSrc(null)}
                          className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-snow"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Preset Avatars */}
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Preset Festive Avatars
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_AVATARS.map((av) => {
                    const selected = !progress.profile.customPhotoDataUrl && progress.profile.avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => onUpdateProfile({ avatarId: av.id, customPhotoDataUrl: null })}
                        className={`flex flex-col items-center rounded-xl border p-2.5 transition ${
                          selected
                            ? 'border-amber-300 bg-amber-400/15'
                            : 'border-white/10 bg-[#0c1830]/70 hover:border-amber-300/50'
                        }`}
                      >
                        <span className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${av.bg} text-2xl`}>
                          {av.emoji}
                        </span>
                        <span className="mt-1 text-[11px] font-bold text-snow">{av.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'frames' && (
            <>
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Christmas Avatar Frames
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {AVATAR_FRAMES.map((frame) => {
                    const unlocked = progress.profile.unlockedFrames.includes(frame.id);
                    const equipped = progress.profile.frameId === frame.id;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => onUnlockFrame(frame.id)}
                        className={`flex flex-col items-center rounded-xl border p-3 transition ${
                          equipped
                            ? 'border-amber-300 bg-amber-400/15'
                            : 'border-white/10 bg-[#0c1830]/75 hover:border-amber-300/50'
                        }`}
                      >
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1b2f52] text-xl"
                          style={{
                            boxShadow: `0 0 0 4px ${frame.ringColor}, 0 0 10px ${frame.accentColor}66`,
                          }}
                        >
                          {currentAvatar.emoji}
                        </div>
                        <div className="mt-2 text-xs font-bold text-white">{frame.name}</div>
                        <div className="mt-0.5 text-[11px] font-bold text-amber-300">
                          {equipped ? 'Equipped' : unlocked ? 'Equip' : (
                            <span className="inline-flex items-center gap-1">
                              <Lock className="h-3 w-3" /> {frame.cost} coins
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Favorite Profile Sticker Badge
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {STICKERS.slice(0, 12).map((stk) => {
                    const unlocked = progress.profile.unlockedStickers.includes(stk.id);
                    const equipped = progress.profile.favoriteStickerId === stk.id;
                    return (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() =>
                          unlocked
                            ? onUpdateProfile({ favoriteStickerId: stk.id })
                            : onUnlockSticker(stk.id)
                        }
                        className={`flex flex-col items-center rounded-xl border p-2 transition ${
                          equipped ? 'border-amber-300 bg-amber-400/15' : 'border-white/10 bg-[#0c1830]/70'
                        }`}
                      >
                        <span className={`text-2xl stk-${stk.anim}`} aria-hidden="true">{stk.emoji}</span>
                        <span className="mt-1 truncate w-full text-center text-[10px] font-semibold text-snow">
                          {unlocked ? (equipped ? 'Active' : stk.name) : `${stk.unlockCost}c`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'achievements' && (
            <div className="space-y-2.5">
              {ACHIEVEMENTS.map((ach) => {
                const val = getAchievementValue(progress, ach.metric);
                const pct = Math.min(100, Math.round((val / ach.target) * 100));
                const claimed = progress.claimedAchievements.includes(ach.id);
                const ready = val >= ach.target && !claimed;
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                      ready
                        ? 'border-amber-300 bg-amber-400/10'
                        : 'border-white/10 bg-[#0c1830]/75'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="text-2xl shrink-0" aria-hidden="true">{ach.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-white truncate">{ach.title}</div>
                        <div className="text-[11px] text-frost/80">{ach.desc}</div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-frost tabular-nums">
                            {Math.min(val, ach.target)}/{ach.target}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => onClaimAchievement(ach.id)}
                      className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap ${
                        claimed
                          ? 'bg-emerald-900/50 text-emerald-300 cursor-default'
                          : ready
                          ? 'festive-btn-primary text-white'
                          : 'bg-white/10 text-frost/60 cursor-not-allowed'
                      }`}
                    >
                      {claimed ? 'Claimed' : `+${ach.rewardCoins}c / +${ach.rewardPoints}p`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
