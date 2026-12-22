import { useEffect, useRef, useState } from 'react';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { CustomLevelModal } from './components/CustomLevelModal';
import { DailyRewardsModal } from './components/DailyRewardsModal';
import { GameHud } from './components/GameHud';
import { GreetingsCenterModal } from './components/GreetingsCenterModal';
import { HolidayHubModal } from './components/HolidayHubModal';
import { HomeDashboard } from './components/HomeDashboard';
import { LanguageTranslateWidget } from './components/LanguageTranslateWidget';
import { LuckySpinModal } from './components/LuckySpinModal';
import { ProfileModal } from './components/ProfileModal';
import { RewardsInventoryModal } from './components/RewardsInventoryModal';
import { ScannerModal } from './components/ScannerModal';
import { SecretPuzzleModal } from './components/SecretPuzzleModal';
import { ShopWalletModal } from './components/ShopWalletModal';
import { SocialModal } from './components/SocialModal';
import { OutcomeModal, PauseModal } from './components/StatusModals';
import { StoryIntroModal } from './components/StoryIntroModal';
import { CreativeStudioModal } from './components/studio/CreativeStudioModal';
import { UpiQrInviteModal } from './components/UpiQrInviteModal';
import { WardrobeModal } from './components/WardrobeModal';
import { CHRISTMAS_SONGS, FestiveAudio } from './game/audio';
import { MAX_HEARTS } from './game/data';
import { GameEngine } from './game/engine';
import { SentReceivedCard } from './game/greetingsData';
import { decodeSharedCardFromParam, payloadToSentReceivedCard } from './game/posterShare';
import {
  applyReferralCode,
  canClaimBonusGift,
  claimAchievement,
  claimBonusGift,
  claimDailyReward,
  claimMissionReward,
  countClaimableMissions,
  equipCharacter,
  equipTrail,
  getChildrenForLevel,
  getDailyRewardStatus,
  getLevelById,
  loadProgress,
  logUpiPaymentOrRequest,
  purchaseShopItem,
  redeemGiftCard,
  redeemPromoCode,
  saveProgress,
  sellInventoryItem,
  sendStickerToFriend,
  subscribeHolidayAlerts,
  toggleGiftCardStock,
  unlockAvatarFrame,
  unlockCharacter,
  unlockNextLevelForced,
  unlockSticker,
  unlockTrail,
  updatePlayerProfile,
  updatePlayerUpi,
  updateWithdrawalStatus,
} from './game/rules';
import { AvatarFrameId, CharacterId, HudSnapshot, PlayerProfile, PlayerProgress, TrailId, WithdrawalRequest } from './game/types';

function createInitialHud(progress: PlayerProgress, levelId: number): HudSnapshot {
  const lvl = getLevelById(levelId);
  return {
    phase: 'title',
    gameMode: 'story',
    levelId: lvl.id,
    levelName: lvl.name,
    theme: lvl.theme,
    isEndless: Boolean(lvl.endless),
    score: 0,
    highScore: progress.highScore,
    coins: 0,
    gems: progress.gems ?? 0,
    timeRemaining: 0,
    gifts: 0,
    targetGifts: lvl.targetGifts,
    distance: 0,
    targetDistance: lvl.targetDistance,
    candyCanes: 0,
    combo: 0,
    comboTimerRatio: 0,
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    childrenRescued: 0,
    childrenTarget: lvl.childrenCount,
    levelChildren: getChildrenForLevel(lvl.id).map((k) => ({
      id: k.id,
      name: k.name,
      emoji: k.emoji,
      rescued: false,
    })),
    lastRescuedName: null,
    enemiesDefeated: 0,
    checkpointReached: false,
    attackCooldownRatio: 0,
    bossActive: false,
    bossName: lvl.bossName ?? '',
    bossHp: 0,
    bossMaxHp: lvl.bossHp ?? 0,
    magnetTime: 0,
    shieldActive: false,
    boostTime: 0,
    damageFlash: 0,
    summary: null,
    soundEnabled: progress.soundEnabled,
    isHurtBeat: false,
    activePuzzle: null,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const audioRef = useRef<FestiveAudio | null>(null);

  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud(loadProgress(), 1));
  const [activeModal, setActiveModal] = useState<
    | 'none'
    | 'wardrobe'
    | 'daily'
    | 'hub'
    | 'profile'
    | 'social'
    | 'shop'
    | 'story'
    | 'admin'
    | 'upi_share'
    | 'studio'
    | 'rewards_inventory'
    | 'scanner'
    | 'custom_level'
    | 'lucky_spin'
    | 'greetings_center'
  >(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'none' : 'greetings_center';
  });
  const [lastClaimBanner, setLastClaimBanner] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [sharedCardFromUrl, setSharedCardFromUrl] = useState<SentReceivedCard | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const persistAndSync = (next: PlayerProgress) => {
    setProgress(next);
    saveProgress(next);
    engineRef.current?.setProgress(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initial = loadProgress();
    setProgress(initial);

    const audio = new FestiveAudio();
    audio.setEnabled(initial.soundEnabled);
    audio.onTrackChange = (idx, playing) => {
      setCurrentSongIndex(idx);
      setIsMusicPlaying(playing);
    };
    audioRef.current = audio;

    // Start the festive Christmas song automatically on the first tap or key gesture
    const detachAutoUnlock = () => {
      window.removeEventListener('pointerdown', autoUnlockSong);
      window.removeEventListener('keydown', autoUnlockSong);
    };
    const autoUnlockSong = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-music-control]')) {
        detachAutoUnlock();
        return;
      }
      if (audio.isEnabled()) {
        audio.unlock();
        audio.startMusic();
      }
      detachAutoUnlock();
    };
    window.addEventListener('pointerdown', autoUnlockSong, { passive: true });
    window.addEventListener('keydown', autoUnlockSong, { passive: true });

    const engine = new GameEngine(
      canvas,
      audio,
      initial,
      (snapshot) => setHud(snapshot),
      (updatedProgress) => {
        setProgress(updatedProgress);
        saveProgress(updatedProgress);
      }
    );
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startRun(1);
    }
    const cardParam = params.get('card');
    if (cardParam) {
      const decoded = decodeSharedCardFromParam(cardParam);
      if (decoded) {
        setSharedCardFromUrl(payloadToSentReceivedCard(decoded));
        setActiveModal('greetings_center');
      }
    }

    return () => {
      window.removeEventListener('pointerdown', autoUnlockSong);
      window.removeEventListener('keydown', autoUnlockSong);
      audio.onTrackChange = null;
      engine.destroy();
      engineRef.current = null;
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setInputBlocked(activeModal !== 'none' || hud.phase === 'puzzle');
  }, [activeModal, hud.phase]);

  const dailyStatus = getDailyRewardStatus(progress);
  const bonusReady = canClaimBonusGift(progress);
  const hubReadyCount = countClaimableMissions(progress) + (progress.redeemedCodes.length === 0 ? 1 : 0);

  const handleSelectLevel = (levelId: number) => {
    audioRef.current?.playClick();
    setSelectedLevelId(levelId);
    engineRef.current?.setSelectedLevel(levelId);
  };

  const handleStart = () => {
    audioRef.current?.playClick();
    if (!progress.storySeen) {
      persistAndSync({ ...progress, storySeen: true });
    }
    setActiveModal('none');
    engineRef.current?.startRun(selectedLevelId);
  };

  const handleBeginAdventure = () => {
    audioRef.current?.playClick();
    const updated = { ...progress, storySeen: true };
    persistAndSync(updated);
    setActiveModal('none');
    engineRef.current?.startRun(selectedLevelId);
  };

  const handleNextLevel = (nextLevelId: number) => {
    audioRef.current?.playClick();
    const updated = unlockNextLevelForced(progress, nextLevelId);
    persistAndSync(updated);
    setSelectedLevelId(nextLevelId);
    setActiveModal('none');
    engineRef.current?.startRun(nextLevelId, 'story');
  };

  const handlePlayAgain = () => {
    audioRef.current?.playClick();
    setActiveModal('none');
    engineRef.current?.startRun(hud.levelId);
  };

  const handleTitle = () => {
    audioRef.current?.playClick();
    setActiveModal('none');
    engineRef.current?.goToTitle();
  };

  const handleToggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const playing = audio.toggleMusic();
    setIsMusicPlaying(playing);
    const title = audio.getCurrentTrack().title;
    showToast(playing ? `Playing: ${title}` : 'Christmas song paused');
  };

  const handleNextSong = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.nextTrack();
    const next = audio.getCurrentTrack();
    setCurrentSongIndex(audio.getCurrentTrackIndex());
    setIsMusicPlaying(true);
    showToast(`Now Playing: ${next.title}`);
  };

  const handleSelectSong = (index: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.selectTrack(index);
    const song = audio.getCurrentTrack();
    setCurrentSongIndex(index);
    setIsMusicPlaying(true);
    showToast(`Now Playing: ${song.title}`);
  };

  const currentSongMeta = CHRISTMAS_SONGS[currentSongIndex] ?? CHRISTMAS_SONGS[0];

  const handleUnlockCharacter = (id: CharacterId) => {
    const res = unlockCharacter(progress, id);
    if (!res.ok) return;
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
  };

  const handleEquipCharacter = (id: CharacterId) => {
    audioRef.current?.playClick();
    persistAndSync(equipCharacter(progress, id));
  };

  const handleUnlockTrail = (id: TrailId) => {
    const res = unlockTrail(progress, id);
    if (!res.ok) return;
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
  };

  const handleEquipTrail = (id: TrailId) => {
    audioRef.current?.playClick();
    persistAndSync(equipTrail(progress, id));
  };

  const handleClaimDaily = () => {
    const res = claimDailyReward(progress);
    if (!res.reward) return;
    audioRef.current?.playGift();
    persistAndSync(res.progress);
    const shieldNote = res.reward.startShield ? ' + Starting Shield' : '';
    setLastClaimBanner(`Day ${res.reward.day}: +${res.reward.coins} Coins & +${res.reward.gifts} Gifts${shieldNote}!`);
  };

  const handleClaimBonusGift = () => {
    const res = claimBonusGift(progress);
    if (res.coinsAwarded <= 0) return;
    audioRef.current?.playVictory();
    persistAndSync(res.progress);
    const shieldNote = res.grantedShield ? ' + Starting Shield' : '';
    setLastClaimBanner(`Bonus Gift Opened: +${res.coinsAwarded} Coins${shieldNote}!`);
  };

  const handleClaimMission = (missionId: string) => {
    const res = claimMissionReward(progress, missionId);
    if (!res.ok) return;
    audioRef.current?.playGift();
    persistAndSync(res.progress);
    const giftNote = res.giftsAwarded > 0 ? ` & +${res.giftsAwarded} Gifts` : '';
    showToast(`Mission Complete! +${res.coinsAwarded} Coins${giftNote}`);
  };

  const handleRedeemCode = (rawCode: string): { ok: boolean; message: string } => {
    const res = redeemPromoCode(progress, rawCode);
    if (!res.ok) {
      if (res.reason === 'empty') return { ok: false, message: 'Please enter a gift code first.' };
      if (res.reason === 'already') return { ok: false, message: 'You already redeemed this gift code!' };
      return { ok: false, message: 'Code not recognized. Try SANTA50 or XMAS2026!' };
    }
    audioRef.current?.playVictory();
    persistAndSync(res.progress);
    const r = res.reward!;
    const shieldNote = r.startShield ? ' + Starting Shield' : '';
    const msg = `Unlocked ${r.label}: +${r.coins} Coins & +${r.gifts} Gifts${shieldNote}!`;
    showToast(msg);
    return { ok: true, message: msg };
  };

  const handleSubscribeAlerts = (
    contact: string,
    channel: 'sms' | 'email'
  ): { ok: boolean; message: string } => {
    const res = subscribeHolidayAlerts(progress, contact, channel);
    if (!res.ok) {
      return {
        ok: false,
        message:
          channel === 'sms'
            ? 'Please enter a valid mobile number (8–15 digits).'
            : 'Please enter a valid email address.',
      };
    }
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
    showToast('Welcome SMS delivered! Check your North Pole inbox.');
    return {
      ok: true,
      message: 'Connected! Your Welcome SMS with code XMAS2026 is ready below.',
    };
  };

  const handleUpdateProfile = (
    patch: Partial<
      Pick<
        PlayerProfile,
        'nickname' | 'avatarId' | 'customPhotoDataUrl' | 'frameId' | 'favoriteStickerId' | 'bio'
      >
    >
  ) => {
    persistAndSync(updatePlayerProfile(progress, patch));
    showToast('Profile saved on this device!');
  };

  const handleUpdateUpi = (patch: { upiId?: string; upiQrDataUrl?: string | null }) => {
    const res = updatePlayerUpi(progress, patch);
    if (!res.ok) return { ok: false, message: res.message };
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
    showToast(res.message);
    return { ok: true, message: res.message };
  };

  const handleUnlockFrame = (frameId: AvatarFrameId) => {
    const res = unlockAvatarFrame(progress, frameId);
    if (!res.ok) {
      showToast('Not enough coins to unlock this frame yet!');
      return;
    }
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
  };

  const handleUnlockSticker = (stickerId: string) => {
    const res = unlockSticker(progress, stickerId);
    if (!res.ok) {
      showToast('Not enough coins for this sticker yet!');
      return;
    }
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
    showToast('Sticker unlocked!');
  };

  const handleClaimAchievement = (achId: string) => {
    const res = claimAchievement(progress, achId);
    if (!res.ok) return;
    audioRef.current?.playVictory();
    persistAndSync(res.progress);
    showToast(`Badge claimed! +${res.coinsAwarded} Coins & +${res.pointsAwarded} Pts`);
  };

  const handleSendSticker = (params: {
    friendName: string;
    stickerId?: string;
    inventoryItemId?: string;
    reaction: string;
  }): { ok: boolean; message: string } => {
    const res = sendStickerToFriend(progress, params);
    if (!res.ok) return { ok: false, message: 'Could not send gift right now.' };
    audioRef.current?.playGift();
    persistAndSync(res.progress);
    return { ok: true, message: `Sent festive cheer to ${params.friendName}!` };
  };

  const handleApplyReferral = (code: string, friendName: string): { ok: boolean; message: string } => {
    const res = applyReferralCode(progress, code, friendName);
    if (!res.ok) {
      if (res.reason === 'self') {
        persistAndSync(res.progress);
        return { ok: false, message: 'Blocked: You cannot use your own referral code.' };
      }
      if (res.reason === 'duplicate') {
        persistAndSync(res.progress);
        return { ok: false, message: 'Blocked: This referral code was already used.' };
      }
      if (res.reason === 'limit') {
        return { ok: false, message: 'Guest limit reached (10 local referrals).' };
      }
      if (res.reason === 'empty') return { ok: false, message: 'Enter a referral code first.' };
      return { ok: false, message: 'Invalid format. Use codes like AARAV-4821.' };
    }
    audioRef.current?.playVictory();
    persistAndSync(res.progress);
    showToast(`Referral applied! +${res.coinsAwarded} Coins & +${res.pointsAwarded} Pts`);
    return { ok: true, message: `Success! +${res.coinsAwarded} Coins & +${res.pointsAwarded} Pts added.` };
  };

  const handleBuyShopItem = (itemId: string): { ok: boolean; message: string } => {
    const res = purchaseShopItem(progress, itemId);
    if (!res.ok) return { ok: false, message: res.message };
    audioRef.current?.playGift();
    persistAndSync(res.progress);
    showToast(res.message);
    return { ok: true, message: res.message };
  };

  const handleRedeemGiftCard = (cardId: string): { ok: boolean; message: string } => {
    const res = redeemGiftCard(progress, cardId);
    if (!res.ok) return { ok: false, message: res.message };
    audioRef.current?.playPowerUp();
    persistAndSync(res.progress);
    showToast(res.message);
    return { ok: true, message: res.message };
  };

  const handleSellInventoryItem = (inventoryItemId: string): { ok: boolean; message: string } => {
    const res = sellInventoryItem(progress, inventoryItemId);
    if (!res.ok) return { ok: false, message: res.message };
    audioRef.current?.playCoin();
    persistAndSync(res.progress);
    showToast(res.message);
    return { ok: true, message: res.message };
  };

  const handleLogUpi = (params: {
    kind: 'payment_sent' | 'request';
    upiId: string;
    amountInr: number;
    note?: string;
  }): { ok: boolean; message: string } => {
    const res = logUpiPaymentOrRequest(progress, params);
    if (!res.ok) return { ok: false, message: res.message };
    audioRef.current?.playClick();
    persistAndSync(res.progress);
    showToast(res.message);
    return { ok: true, message: res.message };
  };

  const handleUpdateWithdrawalStatus = (requestId: string, status: WithdrawalRequest['status']) => {
    persistAndSync(updateWithdrawalStatus(progress, requestId, status));
    showToast('Updated request status (local preview).');
  };

  const handleToggleGiftCardStock = (cardId: string) => {
    persistAndSync(toggleGiftCardStock(progress, cardId));
  };

  return (
    <main className="relative h-full w-full overflow-hidden bg-midnight select-none">
      {/* Isolated full-viewport Canvas2D host */}
      <div className="fixed inset-0 z-0">
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          className="block h-full w-full touch-none"
          aria-label="Santa's Christmas Adventure game scene"
        />
      </div>

      {/* Cartoon Home Dashboard (No Login Required - Pure Guest Mode) */}
      {hud.phase === 'title' && activeModal === 'none' && (
        <HomeDashboard
          progress={progress}
          selectedLevelId={selectedLevelId}
          dailyReady={dailyStatus.canClaim}
          hubReadyCount={hubReadyCount}
          currentSongTitle={currentSongMeta.title}
          isMusicPlaying={isMusicPlaying}
          onSelectLevel={handleSelectLevel}
          onStartRun={(levelId, mode = 'story') => {
            audioRef.current?.playClick();
            const updated = unlockNextLevelForced({ ...progress, storySeen: true }, levelId);
            persistAndSync(updated);
            setSelectedLevelId(levelId);
            setActiveModal('none');
            if (mode === 'endless') {
              engineRef.current?.startRun(7, 'endless');
            } else {
              engineRef.current?.startRun(levelId, mode);
            }
          }}
          onOpenWardrobe={() => {
            audioRef.current?.playClick();
            setActiveModal('wardrobe');
          }}
          onOpenDaily={() => {
            audioRef.current?.playClick();
            setLastClaimBanner(null);
            setActiveModal('daily');
          }}
          onOpenHub={() => {
            audioRef.current?.playClick();
            setActiveModal('hub');
          }}
          onOpenProfile={() => {
            audioRef.current?.playClick();
            setActiveModal('profile');
          }}
          onOpenSocial={() => {
            audioRef.current?.playClick();
            setActiveModal('social');
          }}
          onOpenShop={() => {
            audioRef.current?.playClick();
            setActiveModal('shop');
          }}
          onOpenStory={() => {
            audioRef.current?.playClick();
            setActiveModal('story');
          }}
          onOpenAdmin={() => {
            audioRef.current?.playClick();
            setActiveModal('admin');
          }}
          onOpenUpiShare={() => {
            audioRef.current?.playClick();
            setActiveModal('upi_share');
          }}
          onOpenStudio={() => {
            audioRef.current?.playClick();
            setActiveModal('greetings_center');
          }}
          onOpenRewardsInventory={() => {
            audioRef.current?.playClick();
            setActiveModal('rewards_inventory');
          }}
          onOpenScanner={() => {
            audioRef.current?.playClick();
            setActiveModal('scanner');
          }}
          onOpenCustomLevel={() => {
            audioRef.current?.playClick();
            setActiveModal('custom_level');
          }}
          onOpenLuckySpin={() => {
            audioRef.current?.playClick();
            setActiveModal('lucky_spin');
          }}
          onToggleMusic={handleToggleMusic}
          onToggleSound={() => engineRef.current?.toggleSound()}
        />
      )}

      {/* Active Gameplay HUD */}
      {hud.phase === 'playing' && (
        <GameHud
          hud={hud}
          currentSongTitle={currentSongMeta.title}
          onToggleSound={() => engineRef.current?.toggleSound()}
          onNextSong={handleNextSong}
          onPause={() => engineRef.current?.pause()}
          onRestart={() => engineRef.current?.startRun(hud.levelId, hud.gameMode)}
          onJumpPress={() => engineRef.current?.triggerJumpInput()}
          onJumpRelease={() => engineRef.current?.releaseJumpInput()}
          onSlidePress={() => engineRef.current?.triggerSlideInput()}
          onSlideRelease={() => engineRef.current?.releaseSlideInput()}
          onAttackPress={() => engineRef.current?.triggerAttackInput()}
          onLeftPress={() => engineRef.current?.triggerLeftInput()}
          onRightPress={() => engineRef.current?.triggerRightInput()}
          onNextLevel={handleNextLevel}
        />
      )}

      {/* Secret Room Puzzle Modal */}
      {hud.phase === 'puzzle' && hud.activePuzzle && (
        <SecretPuzzleModal
          puzzle={hud.activePuzzle}
          onResolve={(solved) => engineRef.current?.resolveSecretPuzzle(solved)}
        />
      )}

      {/* Pause Modal */}
      {hud.phase === 'paused' && activeModal === 'none' && (
        <PauseModal
          levelName={hud.levelName}
          score={hud.score}
          songs={CHRISTMAS_SONGS.map(({ id, title, shortTitle, mood, bpm }) => ({
            id,
            title,
            shortTitle,
            mood,
            bpm,
          }))}
          currentSongIndex={currentSongIndex}
          onSelectSong={handleSelectSong}
          onResume={() => engineRef.current?.resume()}
          onRestart={() => engineRef.current?.startRun(hud.levelId, hud.gameMode)}
          onNextLevel={handleNextLevel}
          levelId={hud.levelId}
          onOpenWardrobe={() => {
            audioRef.current?.playClick();
            setActiveModal('wardrobe');
          }}
          onTitle={handleTitle}
        />
      )}

      {/* Level Complete / Game Over Modal */}
      {(hud.phase === 'victory' || hud.phase === 'gameover') &&
        hud.summary &&
        activeModal === 'none' && (
          <OutcomeModal
            summary={hud.summary}
            onPlayAgain={handlePlayAgain}
            onNextLevel={handleNextLevel}
            onOpenStory={() => {
              audioRef.current?.playClick();
              setActiveModal('story');
            }}
            onOpenWardrobe={() => {
              audioRef.current?.playClick();
              setActiveModal('wardrobe');
            }}
            onTitle={handleTitle}
          />
        )}

      {/* Character & Trail Wardrobe */}
      {activeModal === 'wardrobe' && (
        <WardrobeModal
          progress={progress}
          onUnlockCharacter={handleUnlockCharacter}
          onEquipCharacter={handleEquipCharacter}
          onUnlockTrail={handleUnlockTrail}
          onEquipTrail={handleEquipTrail}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {/* Daily Rewards & Bonus Gifts */}
      {activeModal === 'daily' && (
        <DailyRewardsModal
          progress={progress}
          lastClaimBanner={lastClaimBanner}
          onClaimDaily={handleClaimDaily}
          onClaimBonusGift={handleClaimBonusGift}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {/* Holiday Hub: Missions, North Pole SMS & Gift Codes */}
      {activeModal === 'hub' && (
        <HolidayHubModal
          progress={progress}
          onClaimMission={handleClaimMission}
          onRedeemCode={handleRedeemCode}
          onSubscribeAlerts={handleSubscribeAlerts}
          onNotify={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'story' && (
        <StoryIntroModal
          highestUnlockedLevel={progress.highestUnlockedLevel}
          rescuedChildIds={progress.rescuedChildIds}
          onStartWorld={(levelId) => {
            audioRef.current?.playClick();
            const updated = { ...progress, storySeen: true };
            persistAndSync(updated);
            setSelectedLevelId(levelId);
            setActiveModal('none');
            engineRef.current?.startRun(levelId);
          }}
          onStartAdventure={handleBeginAdventure}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'profile' && (
        <ProfileModal
          progress={progress}
          onUpdateProfile={handleUpdateProfile}
          onUnlockFrame={handleUnlockFrame}
          onUnlockSticker={handleUnlockSticker}
          onClaimAchievement={handleClaimAchievement}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'social' && (
        <SocialModal
          progress={progress}
          onUnlockSticker={handleUnlockSticker}
          onSendSticker={handleSendSticker}
          onApplyReferral={handleApplyReferral}
          onNotify={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'shop' && (
        <ShopWalletModal
          progress={progress}
          onBuyShopItem={handleBuyShopItem}
          onSellInventoryItem={handleSellInventoryItem}
          onRedeemGiftCard={handleRedeemGiftCard}
          onLogUpi={handleLogUpi}
          onNotify={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'admin' && (
        <AdminDashboardModal
          progress={progress}
          onUpdateWithdrawalStatus={handleUpdateWithdrawalStatus}
          onToggleGiftCardStock={handleToggleGiftCardStock}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'upi_share' && (
        <UpiQrInviteModal
          progress={progress}
          onUpdateUpi={handleUpdateUpi}
          onNotify={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'studio' && (
        <CreativeStudioModal
          onNotify={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('greetings_center');
          }}
        />
      )}

      {activeModal === 'greetings_center' && (
        <GreetingsCenterModal
          progress={progress}
          onUpdateProgress={persistAndSync}
          initialSharedCard={sharedCardFromUrl}
          onClearSharedCard={() => {
            setSharedCardFromUrl(null);
            if (window.location.search.includes('card=')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('card');
              window.history.replaceState({}, '', url.pathname + url.search + url.hash);
            }
          }}
          onOpenFullStudio={() => {
            audioRef.current?.playClick();
            setActiveModal('studio');
          }}
          onPlayGame={() => {
            audioRef.current?.playClick();
            setSharedCardFromUrl(null);
            setActiveModal('none');
          }}
          onNotify={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setSharedCardFromUrl(null);
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'rewards_inventory' && (
        <RewardsInventoryModal
          progress={progress}
          onUpdateProgress={persistAndSync}
          onShowToast={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'scanner' && (
        <ScannerModal
          progress={progress}
          onUpdateProgress={persistAndSync}
          onShowToast={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'custom_level' && (
        <CustomLevelModal
          progress={progress}
          onUpdateProgress={persistAndSync}
          onShowToast={showToast}
          onPlayCustomLevel={(lvl) => {
            audioRef.current?.playClick();
            setActiveModal('none');
            const targetId = lvl.difficulty === 'Easy' ? 1 : lvl.difficulty === 'Medium' ? 3 : 5;
            setSelectedLevelId(targetId);
            engineRef.current?.startRun(targetId, 'custom');
            showToast(`Playing "${lvl.name}"!`);
          }}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'lucky_spin' && (
        <LuckySpinModal
          progress={progress}
          onUpdateProgress={persistAndSync}
          onShowToast={showToast}
          onClose={() => {
            audioRef.current?.playClick();
            setActiveModal('none');
          }}
        />
      )}

      {/* Always-available Any-Language Screen Translator (hidden during active gameplay) */}
      {hud.phase !== 'playing' && <LanguageTranslateWidget onNotify={showToast} />}

      {/* Non-blocking festive toast banner */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-xl bg-[#164a35] border-2 border-[#fde047] px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(4,10,24,0.65)] whitespace-nowrap max-w-[92vw] truncate"
        >
          {toastMsg}
        </div>
      )}
    </main>
  );
}
