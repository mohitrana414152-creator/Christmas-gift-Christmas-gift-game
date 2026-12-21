// Procedural festive Web Audio API Christmas Jukebox & sound effects engine.
// Multi-instrument arrangement with layered celesta/bell lead, warm holiday chord pads,
// plucked bass, sleigh-bell groove, soft kick & tambourine, plus crisp gameplay SFX.

export type NoteTuple = [midi: number, beats: number];

export interface ChordEvent {
  beat: number;
  notes: number[];
  duration: number;
}

export interface ChristmasSong {
  id: string;
  title: string;
  shortTitle: string;
  mood: 'upbeat' | 'cozy' | 'dreamy';
  bpm: number;
  beatsPerBar: number;
  pickupBeats: number;
  sleighDensity: 'eighth' | 'quarter' | 'soft';
  melody: NoteTuple[];
  chords: ChordEvent[];
}

export interface ChristmasSongMeta {
  id: string;
  title: string;
  shortTitle: string;
  mood: 'upbeat' | 'cozy' | 'dreamy';
  bpm: number;
}

// Helper to build regular chord progressions cleanly
function bars(beatsPerBar: number, offset: number, list: number[][]): ChordEvent[] {
  return list.map((notes, i) => ({
    beat: offset + i * beatsPerBar,
    notes,
    duration: beatsPerBar,
  }));
}

// Classic triads & sevenths (octave 3–4 warm register)
const C = [48, 52, 55, 60];
const C7 = [48, 52, 55, 58];
const F = [41, 48, 53, 57];
const Fmaj = [45, 53, 57, 60];
const G = [43, 50, 55, 59];
const G7 = [43, 50, 55, 59, 65];
const D = [50, 54, 57, 62];
const D7 = [50, 54, 57, 60];
const Am = [45, 52, 57, 60];
const Em = [40, 47, 52, 55];
const Dm = [50, 53, 57, 62];
const A7 = [45, 52, 55, 61];
const B7 = [47, 51, 54, 57];

export const CHRISTMAS_SONGS: ChristmasSong[] = [
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    shortTitle: 'Jingle Bells',
    mood: 'upbeat',
    bpm: 136,
    beatsPerBar: 4,
    pickupBeats: 0,
    sleighDensity: 'eighth',
    melody: [
      // Chorus 1: Jingle bells, jingle bells, jingle all the way
      [64, 1], [64, 1], [64, 2],
      [64, 1], [64, 1], [64, 2],
      [64, 1], [67, 1], [60, 1.5], [62, 0.5],
      [64, 4],
      // Oh what fun it is to ride in a one-horse open sleigh
      [65, 1], [65, 1], [65, 1.5], [65, 0.5],
      [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [64, 1], [62, 1], [62, 1], [64, 1],
      [62, 2], [67, 2],
      // Chorus 2
      [64, 1], [64, 1], [64, 2],
      [64, 1], [64, 1], [64, 2],
      [64, 1], [67, 1], [60, 1.5], [62, 0.5],
      [64, 4],
      [65, 1], [65, 1], [65, 1.5], [65, 0.5],
      [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [67, 1], [67, 1], [65, 1], [62, 1],
      [60, 4],
      // Verse: Dashing through the snow
      [55, 1], [64, 1], [62, 1], [60, 1],
      [55, 3], [55, 0.5], [55, 0.5],
      [55, 1], [64, 1], [62, 1], [60, 1],
      [57, 4],
      [57, 1], [65, 1], [64, 1], [62, 1],
      [59, 4],
      [67, 1], [67, 1], [65, 1], [62, 1],
      [64, 4],
      [55, 1], [64, 1], [62, 1], [60, 1],
      [55, 4],
      [55, 1], [64, 1], [62, 1], [60, 1],
      [57, 3], [57, 1],
      [57, 1], [65, 1], [64, 1], [62, 1],
      [67, 1], [67, 1], [67, 1], [67, 1],
      [69, 1], [67, 1], [65, 1], [62, 1],
      [60, 2], [67, 2],
    ],
    chords: bars(4, 0, [
      // Chorus 1 (8 bars)
      C, C, C, C, F, C, D7, G7,
      // Chorus 2 (8 bars)
      C, C, C, C, F, C, G7, C,
      // Verse (16 bars)
      C, C, C, F, Dm, G7, G7, C,
      C, C, C, F, Dm, G7, G7, C,
    ]),
  },
  {
    id: 'deck-the-halls',
    title: 'Deck the Halls',
    shortTitle: 'Deck the Halls',
    mood: 'upbeat',
    bpm: 126,
    beatsPerBar: 4,
    pickupBeats: 0,
    sleighDensity: 'eighth',
    melody: [
      // Deck the halls with boughs of holly
      [67, 1.5], [65, 0.5], [64, 1], [62, 1],
      [60, 1], [62, 1], [64, 1], [60, 1],
      [62, 0.5], [64, 0.5], [65, 0.5], [62, 0.5], [64, 1.5], [62, 0.5],
      [60, 1], [59, 1], [60, 2],
      // 'Tis the season to be jolly
      [67, 1.5], [65, 0.5], [64, 1], [62, 1],
      [60, 1], [62, 1], [64, 1], [60, 1],
      [62, 0.5], [64, 0.5], [65, 0.5], [62, 0.5], [64, 1.5], [62, 0.5],
      [60, 1], [59, 1], [60, 2],
      // Don we now our gay apparel
      [62, 1.5], [64, 0.5], [65, 1], [62, 1],
      [64, 1.5], [65, 0.5], [67, 1], [62, 1],
      [64, 0.5], [66, 0.5], [67, 1], [69, 0.5], [71, 0.5], [72, 1],
      [71, 1], [69, 1], [67, 2],
      // Troll the ancient Yuletide carol
      [67, 1.5], [65, 0.5], [64, 1], [62, 1],
      [60, 1], [62, 1], [64, 1], [60, 1],
      [69, 0.5], [69, 0.5], [69, 0.5], [69, 0.5], [67, 1.5], [65, 0.5],
      [64, 1], [62, 1], [60, 2],
    ],
    chords: bars(4, 0, [
      C, C, G7, C,
      C, C, G7, C,
      G7, C, D7, G,
      C, C, F, C,
    ]),
  },
  {
    id: 'we-wish-you',
    title: 'We Wish You a Merry Christmas',
    shortTitle: 'Merry Christmas',
    mood: 'upbeat',
    bpm: 132,
    beatsPerBar: 3,
    pickupBeats: 1,
    sleighDensity: 'quarter',
    melody: [
      [62, 1],
      [67, 1], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5],
      [64, 1], [64, 1], [64, 1],
      [69, 1], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5],
      [66, 1], [62, 1], [62, 1],
      [71, 1], [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5],
      [67, 1], [64, 1], [62, 0.5], [62, 0.5],
      [64, 1], [69, 1], [66, 1],
      [67, 2], [62, 1],
      // Good tidings we bring to you and your kin
      [67, 1], [67, 1], [67, 1],
      [66, 2], [66, 1],
      [67, 1], [66, 1], [64, 1],
      [62, 2], [69, 1],
      [71, 1], [69, 0.5], [69, 0.5], [67, 1],
      [74, 1], [62, 1], [62, 0.5], [62, 0.5],
      [64, 1], [69, 1], [66, 1],
      [67, 2], [0, 1],
    ],
    chords: bars(3, 1, [
      G, C, A7, D,
      B7, Em, C, G,
      G, D, Em, D,
      G, D, C, G,
    ]),
  },
  {
    id: 'o-christmas-tree',
    title: 'O Christmas Tree',
    shortTitle: 'O Christmas Tree',
    mood: 'cozy',
    bpm: 112,
    beatsPerBar: 3,
    pickupBeats: 1,
    sleighDensity: 'quarter',
    melody: [
      [62, 1],
      [67, 0.75], [67, 0.25], [67, 1], [69, 1],
      [71, 0.75], [71, 0.25], [71, 1.5], [71, 0.5],
      [69, 0.5], [71, 0.5], [72, 1], [66, 1],
      [69, 1], [67, 1], [62, 1],
      // Second phrase
      [67, 0.75], [67, 0.25], [67, 1], [69, 1],
      [71, 0.75], [71, 0.25], [71, 1.5], [71, 0.5],
      [69, 0.5], [71, 0.5], [72, 1], [66, 1],
      [69, 1], [67, 1], [74, 0.5], [74, 0.5],
      // Bridge
      [74, 1], [71, 1], [76, 1],
      [74, 0.75], [74, 0.25], [72, 1], [72, 1],
      [72, 0.5], [72, 0.5], [69, 1], [74, 1],
      [72, 0.75], [72, 0.25], [71, 1], [62, 1],
      // Reprise
      [67, 0.75], [67, 0.25], [67, 1], [69, 1],
      [71, 0.75], [71, 0.25], [71, 1.5], [71, 0.5],
      [69, 0.5], [71, 0.5], [72, 1], [66, 1],
      [69, 1], [67, 2],
    ],
    chords: bars(3, 1, [
      G, Em, C, G,
      G, Em, C, G,
      G, C, D7, G,
      G, Em, D7, G,
    ]),
  },
  {
    id: 'silent-night',
    title: 'Silent Night',
    shortTitle: 'Silent Night',
    mood: 'dreamy',
    bpm: 96,
    beatsPerBar: 3,
    pickupBeats: 0,
    sleighDensity: 'soft',
    melody: [
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [74, 2], [74, 1], [71, 3],
      [72, 2], [72, 1], [67, 3],
      [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
      [67, 1.5], [69, 0.5], [67, 1], [64, 3],
      [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1],
      [72, 3], [76, 3],
      [72, 1], [67, 1], [64, 1], [67, 1.5], [65, 0.5], [62, 1],
      [60, 3], [60, 2], [0, 1],
    ],
    chords: bars(3, 0, [
      C, C, C, C,
      G7, G7, C, C,
      Fmaj, Fmaj, C, C,
      Fmaj, Fmaj, C, C,
      G7, G7, C, C7,
      C, G7, C, C,
    ]),
  },
];

// Keep reference used for clean tree-shaking awareness
void Am;
void F;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class FestiveAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private enabled = true;
  private musicMuted = false;
  private musicTimer: number | null = null;
  private isPlayingMusic = false;
  private wantsMusic = true;
  private songIndex = 0;
  private noteIndex = 0;
  private chordIndex = 0;
  private currentSongBeat = 0;
  private nextNoteTime = 0;
  private nextBeatTime = 0;
  private scheduledBeatIndex = 0;
  private noiseBuffer: AudioBuffer | null = null;

  public onTrackChange: ((trackIndex: number, isPlaying: boolean) => void) | null = null;

  public getTracks(): ChristmasSongMeta[] {
    return CHRISTMAS_SONGS.map(({ id, title, shortTitle, mood, bpm }) => ({
      id,
      title,
      shortTitle,
      mood,
      bpm,
    }));
  }

  public getCurrentTrackIndex(): number {
    return this.songIndex;
  }

  public getCurrentTrack(): ChristmasSongMeta {
    const s = CHRISTMAS_SONGS[this.songIndex];
    return { id: s.id, title: s.title, shortTitle: s.shortTitle, mood: s.mood, bpm: s.bpm };
  }

  public isMusicPlaying(): boolean {
    return this.enabled && !this.musicMuted && this.isPlayingMusic;
  }

  private emitTrackState(): void {
    this.onTrackChange?.(this.songIndex, this.enabled && !this.musicMuted && this.isPlayingMusic);
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(enabled ? 0.72 : 0, this.ctx.currentTime, 0.04);
    }
    if (!enabled) {
      this.stopSchedulerOnly();
    } else if (this.wantsMusic && !this.musicMuted) {
      this.startMusic();
    }
    this.emitTrackState();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.72 : 0;
      this.masterGain.connect(this.ctx.destination);

      // Gentle master warm compressor to keep multi-voice chords lush & clipping-free
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.2;
      compressor.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : 0.78;
      this.musicGain.connect(compressor);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(compressor);

      this.buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          if (this.wantsMusic && this.enabled && !this.musicMuted) {
            this.startMusic();
          }
        })
        .catch(() => {});
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  public startMusic(): void {
    this.wantsMusic = true;
    if (!this.enabled || this.musicMuted) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!this.musicGain || this.isPlayingMusic) return;

    this.isPlayingMusic = true;
    const now = this.ctx.currentTime + 0.06;
    this.nextNoteTime = now;
    this.nextBeatTime = now;
    this.emitTrackState();

    const scheduler = () => {
      if (
        !this.isPlayingMusic ||
        !this.ctx ||
        !this.enabled ||
        this.musicMuted ||
        this.ctx.state !== 'running'
      ) {
        this.isPlayingMusic = false;
        this.emitTrackState();
        return;
      }
      const lookahead = this.ctx.currentTime + 0.36;
      while (this.nextNoteTime < lookahead) {
        this.scheduleCurrentNote();
      }
      while (this.nextBeatTime < lookahead) {
        this.scheduleBeatGroove();
      }
      this.musicTimer = window.setTimeout(scheduler, 75);
    };
    scheduler();
  }

  private stopSchedulerOnly(): void {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public stopMusic(): void {
    this.wantsMusic = false;
    this.stopSchedulerOnly();
    this.emitTrackState();
  }

  public selectTrack(index: number): void {
    const safeIdx = ((index % CHRISTMAS_SONGS.length) + CHRISTMAS_SONGS.length) % CHRISTMAS_SONGS.length;
    this.songIndex = safeIdx;
    this.noteIndex = 0;
    this.chordIndex = 0;
    this.currentSongBeat = 0;
    this.scheduledBeatIndex = 0;
    this.musicMuted = false;
    this.wantsMusic = true;
    this.stopSchedulerOnly();
    this.unlock();
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0.78, this.ctx.currentTime, 0.04);
    }
    this.startMusic();
    this.emitTrackState();
  }

  public nextTrack(): void {
    this.selectTrack(this.songIndex + 1);
  }

  public toggleMusic(): boolean {
    this.unlock();
    if (!this.enabled) {
      this.setEnabled(true);
      this.musicMuted = false;
      this.wantsMusic = true;
      this.startMusic();
      return true;
    }
    if (!this.isPlayingMusic && !this.musicMuted) {
      this.wantsMusic = true;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0.78, this.ctx.currentTime, 0.04);
      }
      this.startMusic();
      this.emitTrackState();
      return true;
    }
    this.musicMuted = !this.musicMuted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.78, this.ctx.currentTime, 0.04);
    }
    if (this.musicMuted) {
      this.stopSchedulerOnly();
    } else {
      this.wantsMusic = true;
      this.startMusic();
    }
    this.emitTrackState();
    return !this.musicMuted;
  }

  private beatSeconds(song: ChristmasSong): number {
    return 60 / song.bpm;
  }

  private scheduleCurrentNote(): void {
    if (!this.ctx || !this.musicGain) return;
    const song = CHRISTMAS_SONGS[this.songIndex];
    const spb = this.beatSeconds(song);
    const [midi, beats] = song.melody[this.noteIndex];
    const t = this.nextNoteTime;
    const dur = beats * spb;

    // Schedule any chord events whose beat falls on/before current note beat
    while (
      this.chordIndex < song.chords.length &&
      song.chords[this.chordIndex].beat <= this.currentSongBeat + 0.02
    ) {
      const ch = song.chords[this.chordIndex];
      const chDur = ch.duration * spb;
      const isDreamy = song.mood === 'dreamy';
      this.playChordPad(ch.notes, t, chDur * 1.05, isDreamy ? 0.055 : 0.046, isDreamy);
      // Warm acoustic bass root + subtle fifth bounce
      const rootMidi = ch.notes[0];
      this.playWarmBass(midiToFreq(rootMidi), t, chDur * 0.55, 0.14);
      if (song.mood !== 'dreamy' && ch.duration >= 3) {
        this.playWarmBass(midiToFreq(rootMidi + 7), t + chDur * 0.5, chDur * 0.45, 0.09);
      }
      // Sparkling harp arpeggio in cozy/dreamy songs
      if (song.mood !== 'upbeat') {
        ch.notes.slice(1, 4).forEach((note, idx) => {
          this.playHarpPluck(midiToFreq(note + 12), t + idx * spb * 0.5, spb * 1.3, 0.032);
        });
      }
      this.chordIndex += 1;
    }

    // Play rich multi-harmonic melody lead
    if (midi > 0) {
      const leadVol = song.mood === 'dreamy' ? 0.13 : 0.15;
      this.playFestiveLead(midiToFreq(midi), t, dur * 1.08, leadVol, song.mood);
      // Delicate glockenspiel sparkle an octave higher on stronger notes
      if (beats >= 0.75) {
        this.playBellChime(midiToFreq(midi + 12), t, Math.min(0.65, dur * 0.9), 0.048);
      }
    }

    this.nextNoteTime += dur;
    this.currentSongBeat += beats;
    this.noteIndex += 1;

    if (this.noteIndex >= song.melody.length) {
      this.noteIndex = 0;
      this.chordIndex = 0;
      this.currentSongBeat = 0;
      this.scheduledBeatIndex = 0;
      this.songIndex = (this.songIndex + 1) % CHRISTMAS_SONGS.length;
      // Add a tiny pleasant 1-beat breath between songs
      this.nextNoteTime += spb * 1.2;
      this.nextBeatTime = this.nextNoteTime;
      this.emitTrackState();
    }
  }

  private scheduleBeatGroove(): void {
    if (!this.ctx || !this.musicGain) return;
    const song = CHRISTMAS_SONGS[this.songIndex];
    const spb = this.beatSeconds(song);
    const t = this.nextBeatTime;
    const barPos = this.scheduledBeatIndex % song.beatsPerBar;

    if (song.sleighDensity === 'eighth') {
      // Lively classic sleigh bells on every eighth note
      this.playSleighBellTick(t, barPos === 0 ? 0.08 : 0.052);
      this.playSleighBellTick(t + spb * 0.5, 0.032);
      // Cozy soft holiday kick + tambourine backbeat
      if (barPos === 0 || barPos === 2) {
        this.playSoftKick(t, 0.14);
      }
      if (barPos === 1 || barPos === 3) {
        this.playTambourine(t, 0.045);
      }
    } else if (song.sleighDensity === 'quarter') {
      // Gentle waltz sleigh bell pulse
      this.playSleighBellTick(t, barPos === 0 ? 0.068 : 0.036);
      if (barPos === 0) {
        this.playSoftKick(t, 0.095);
      }
    } else {
      // Soft starry shimmer on beat 1 of each bar for Silent Night
      if (barPos === 0) {
        this.playSleighBellTick(t, 0.028);
      }
    }

    this.scheduledBeatIndex += 1;
    this.nextBeatTime += spb;
  }

  private playFestiveLead(
    freq: number,
    startTime: number,
    duration: number,
    vol: number,
    mood: 'upbeat' | 'cozy' | 'dreamy'
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const end = startTime + Math.max(0.22, duration + 0.08);

    // Body voice (warm triangle)
    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = mood === 'dreamy' ? 'sine' : 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    g1.gain.setValueAtTime(0.0001, startTime);
    g1.gain.linearRampToValueAtTime(vol, startTime + 0.016);
    g1.gain.exponentialRampToValueAtTime(vol * 0.52, startTime + Math.max(0.09, duration * 0.4));
    g1.gain.exponentialRampToValueAtTime(0.0001, end);
    osc1.connect(g1);
    g1.connect(this.musicGain);
    osc1.start(startTime);
    osc1.stop(end + 0.03);

    // Warm slightly-detuned singing overtone for lush celesta feel
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.003, startTime);
    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(vol * 0.42, startTime + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.0001, end);
    osc2.connect(g2);
    g2.connect(this.musicGain);
    osc2.start(startTime);
    osc2.stop(end + 0.03);
  }

  private playBellChime(freq: number, startTime: number, duration: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.16, duration));
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.18, duration + 0.04));
  }

  private playHarpPluck(freq: number, startTime: number, duration: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.25, duration));
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.28, duration + 0.05));
  }

  private playChordPad(
    midiNotes: number[],
    startTime: number,
    duration: number,
    vol: number,
    isDreamy: boolean
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isDreamy ? 950 : 1250;
    filter.Q.value = 0.7;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + (isDreamy ? 0.16 : 0.06));
    env.gain.setValueAtTime(vol * 0.85, startTime + Math.max(0.12, duration * 0.7));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.12);

    filter.connect(env);
    env.connect(this.musicGain);

    midiNotes.forEach((m) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = isDreamy ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(m), startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.16);
    });
  }

  private playWarmBass(freq: number, startTime: number, duration: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.26, duration));
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.3, duration + 0.05));
  }

  private playSoftKick(startTime: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, startTime);
    osc.frequency.exponentialRampToValueAtTime(48, startTime + 0.12);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + 0.16);
  }

  private playTambourine(startTime: number, vol: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 4800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(startTime);
    src.stop(startTime + 0.09);
  }

  private playSleighBellTick(startTime: number, vol: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 6900;
    filter.Q.value = 4.2;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(vol * 0.45, startTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(startTime);
    src.stop(startTime + 0.13);
  }

  private playSfxBell(freq: number, startTime: number, duration: number, vol: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.16, duration));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.18, duration + 0.04));
  }

  private jitter(base: number): number {
    return base * (0.92 + Math.random() * 0.16);
  }

  public playJump(isDouble = false): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isDouble ? 'sine' : 'triangle';
    const startFreq = this.jitter(isDouble ? 420 : 250);
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 2.0, now + 0.14);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
    if (isDouble) {
      this.playSfxBell(this.jitter(880), now + 0.04, 0.25, 0.1);
    }
  }

  public playLand(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.1);
  }

  public playSlide(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    filter.Q.value = 1.6;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.19);
  }

  public playCoin(combo = 1): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running' || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const semitoneBoost = Math.min(8, combo - 1);
    const freq = midiToFreq(79 + semitoneBoost) * (0.98 + Math.random() * 0.04);
    this.playSfxBell(freq, now, 0.22, 0.15);
    this.playSfxBell(freq * 1.5, now + 0.04, 0.25, 0.08);
  }

  public playGift(): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running' || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [67, 72, 76, 79].forEach((m, i) => {
      this.playSfxBell(midiToFreq(m), now + i * 0.045, 0.34, 0.14);
    });
    this.playSleighBellTick(now + 0.02, 0.08);
  }

  public playCandyCane(): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running' || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playSfxBell(this.jitter(660), now, 0.18, 0.13);
    this.playSfxBell(this.jitter(990), now + 0.05, 0.26, 0.11);
  }

  public playPowerUp(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [60, 64, 67, 72, 76].forEach((m, i) => {
      this.playSfxBell(midiToFreq(m), now + i * 0.055, 0.45, 0.15);
    });
  }

  public playTelegraph(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.2);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playHit(shielded = false): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    if (shielded) {
      [880, 1175, 1480].forEach((f, i) => {
        this.playSfxBell(f, now + i * 0.025, 0.28, 0.13);
      });
      return;
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.22);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      src.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.18);
    }
  }

  public playVictory(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes: [number, number][] = [
      [60, 0.0],
      [64, 0.11],
      [67, 0.22],
      [72, 0.35],
      [76, 0.5],
      [79, 0.65],
    ];
    notes.forEach(([m, delay]) => {
      this.playSfxBell(midiToFreq(m), now + delay, 0.55, 0.17);
    });
    this.playSleighBellTick(now + 0.35, 0.11);
    this.playSleighBellTick(now + 0.65, 0.13);
  }

  public playGameOver(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [67, 64, 62, 55].forEach((m, i) => {
      this.playSfxBell(midiToFreq(m), now + i * 0.14, 0.48, 0.13);
    });
  }

  public playClick(): void {
    if (!this.enabled) return;
    this.unlock();
    if (this.wantsMusic && !this.musicMuted) {
      this.startMusic();
    }
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playSfxBell(720, now, 0.09, 0.09);
  }

  public playAttack(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.jitter(680), now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.09);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playEnemyDefeat(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [523, 659, 784].forEach((f, i) => {
      this.playSfxBell(f, now + i * 0.035, 0.2, 0.12);
    });
  }

  public playRescue(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [587, 740, 880, 1175].forEach((f, i) => {
      this.playSfxBell(f, now + i * 0.055, 0.36, 0.14);
    });
    this.playSleighBellTick(now + 0.06, 0.09);
  }

  public playCheckpoint(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [523, 659, 784, 1046].forEach((f, i) => {
      this.playSfxBell(f, now + i * 0.06, 0.42, 0.13);
    });
  }

  public playSecretUnlock(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [659, 784, 988, 1318, 1568].forEach((f, i) => {
      this.playSfxBell(f, now + i * 0.05, 0.48, 0.14);
    });
  }

  public playBossHit(): void {
    if (!this.enabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.16);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
    this.playSfxBell(988, now + 0.02, 0.18, 0.08);
  }
}
