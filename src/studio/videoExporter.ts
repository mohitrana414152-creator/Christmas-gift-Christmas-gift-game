import { CHRISTMAS_SONGS } from '../game/audio';
import { drawCoverImage, drawEffectParticles, loadImage } from './renderer';
import { CardEffectId, VideoSlide, VideoTransitionId } from './types';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export async function exportGreetingVideo(params: {
  slides: VideoSlide[];
  transition: VideoTransitionId;
  effect: CardEffectId;
  songIndex: number; // -1 = silent, 0..n = CHRISTMAS_SONGS
  voiceAudioBlob: Blob | null;
  width?: number;
  height?: number;
  onProgress?: (ratio: number) => void;
}): Promise<{ blob: Blob; mimeType: string; ext: string }> {
  const { slides, transition, effect, songIndex, voiceAudioBlob } = params;
  const width = params.width ?? 720;
  const height = params.height ?? 1280;

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video export is not supported in this browser.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const loadedImgs = await Promise.all(
    slides.map((s) => (s.imageDataUrl ? loadImage(s.imageDataUrl) : Promise.resolve(null)))
  );

  // Pick mobile-friendly codec
  const candidates = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  const chosen =
    candidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) ?? { mime: 'video/webm', ext: 'webm' };

  const videoStream = canvas.captureStream(30);
  const combinedStream = new MediaStream();
  videoStream.getVideoTracks().forEach((t) => combinedStream.addTrack(t));

  // Optional Web Audio mixing (procedural melody + recorded voice message)
  let audioCtx: AudioContext | null = null;
  let stopAudioTimer: number | null = null;
  const totalDurationSec = slides.reduce((sum, s) => sum + Math.max(1.5, s.durationSec), 0);

  if (songIndex >= 0 || voiceAudioBlob) {
    try {
      const AC =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AC();
      const dest = audioCtx.createMediaStreamDestination();

      // Mix user voiceover
      if (voiceAudioBlob) {
        const arr = await voiceAudioBlob.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arr);
        const src = audioCtx.createBufferSource();
        src.buffer = decoded;
        const vGain = audioCtx.createGain();
        vGain.gain.value = 0.95;
        src.connect(vGain);
        vGain.connect(dest);
        src.start(audioCtx.currentTime + 0.05);
      }

      // Mix festive background melody
      if (songIndex >= 0 && songIndex < CHRISTMAS_SONGS.length) {
        const song = CHRISTMAS_SONGS[songIndex];
        const beatDur = 60 / song.bpm;
        const mGain = audioCtx.createGain();
        mGain.gain.value = voiceAudioBlob ? 0.14 : 0.28;
        mGain.connect(dest);

        let t = audioCtx.currentTime + 0.05;
        const endT = t + totalDurationSec + 0.2;
        let safety = 0;
        while (t < endT && safety < 240) {
          for (const [midi, beats] of song.melody) {
            if (t >= endT) break;
            const dur = beats * beatDur;
            if (midi > 0) {
              const osc = audioCtx.createOscillator();
              const env = audioCtx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(midiToFreq(midi), t);
              env.gain.setValueAtTime(0.001, t);
              env.gain.linearRampToValueAtTime(0.42, t + 0.025);
              env.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.92);
              osc.connect(env);
              env.connect(mGain);
              osc.start(t);
              osc.stop(t + dur);
            }
            t += dur;
            safety += 1;
          }
        }
      }

      dest.stream.getAudioTracks().forEach((t) => combinedStream.addTrack(t));
    } catch {
      // Continue silently if Web Audio encoding isn't permitted
    }
  }

  const recorder = new MediaRecorder(combinedStream, { mimeType: chosen.mime });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const donePromise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosen.mime }));
  });

  recorder.start();
  const startTime = performance.now();
  const totalMs = totalDurationSec * 1000;

  const drawSlideFrame = (slideIdx: number, localProgress: number, globalSec: number, alpha: number) => {
    const s = slides[slideIdx];
    const img = loadedImgs[slideIdx];
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    // Apply slide transition transform
    if (transition === 'slide') {
      const enter = Math.min(1, localProgress / 0.16);
      const ease = 1 - Math.pow(1 - enter, 3);
      ctx.translate((1 - ease) * width * 0.45, 0);
    } else if (transition === 'zoom') {
      const z = 1.0 + localProgress * 0.08;
      ctx.translate(width / 2, height / 2);
      ctx.scale(z, z);
      ctx.translate(-width / 2, -height / 2);
    }

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, s.bgGradient[0]);
    grad.addColorStop(1, s.bgGradient[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (img) {
      ctx.save();
      drawCoverImage(ctx, img, 0, 0, width, height, 0, 0, 1 + localProgress * 0.07);
      ctx.fillStyle = 'rgba(8, 15, 32, 0.34)';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Golden inner frame
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, width - 56, height - 56);

    // Ambient animated particles
    drawEffectParticles(ctx, width, height, transition === 'sparkle' ? 'sparkles' : effect, globalSec);

    // Caption text
    if (s.caption.trim()) {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 24, 48, 0.62)';
      ctx.fillRect(48, height - 250, width - 96, 156);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(48, height - 250, width - 96, 156);

      ctx.fillStyle = '#fff9ec';
      ctx.font = '700 38px "Fraunces", "Noto Sans Devanagari", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const words = s.caption.split(' ');
      const lines: string[] = [];
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > width - 140) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      const lH = 46;
      const sy = height - 172 - ((lines.length - 1) * lH) / 2;
      lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, width / 2, sy + i * lH));
      ctx.restore();
    }

    ctx.restore();
  };

  await new Promise<void>((resolve) => {
    const step = () => {
      const elapsedMs = performance.now() - startTime;
      const ratio = Math.min(1, elapsedMs / totalMs);
      params.onProgress?.(ratio);

      const globalSec = elapsedMs / 1000;
      let acc = 0;
      let idx = 0;
      let localSec = 0;
      for (let i = 0; i < slides.length; i++) {
        const d = Math.max(1.5, slides[i].durationSec);
        if (globalSec <= acc + d || i === slides.length - 1) {
          idx = i;
          localSec = Math.max(0, globalSec - acc);
          break;
        }
        acc += d;
      }
      const dur = Math.max(1.5, slides[idx].durationSec);
      const localProgress = Math.min(1, localSec / dur);
      const alpha =
        transition === 'fade'
          ? Math.min(1, localSec / 0.35, Math.max(0, (dur - localSec) / 0.25))
          : 1;

      ctx.clearRect(0, 0, width, height);
      drawSlideFrame(idx, localProgress, globalSec, alpha);

      if (elapsedMs < totalMs) {
        window.setTimeout(step, 33);
      } else {
        resolve();
      }
    };
    step();
  });

  if (stopAudioTimer) window.clearTimeout(stopAudioTimer);
  recorder.stop();
  const blob = await donePromise;
  if (audioCtx) {
    try {
      await audioCtx.close();
    } catch {
      // ignore
    }
  }
  return { blob, mimeType: chosen.mime, ext: chosen.ext };
}
