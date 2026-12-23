#!/usr/bin/env node
/**
 * Generate real Japanese listening audio files via local VOICEVOX Engine.
 * Resumable: skips packs whose output audio file already exists (> 0 bytes),
 * logs progress per pack, continues past individual pack failures, and prints
 * a full summary with generated/skipped/failed counts, sizes, and timing.
 *
 * Usage:
 *   node scripts/generate-listening-audio.mjs --all
 *   node scripts/generate-listening-audio.mjs --packs=n3.l01,n3.l02,n3.l03,n3.l04,n3.l05
 *   node scripts/generate-listening-audio.mjs --speaker=四国めたん --style=ノーマル --bitrate=64k
 *   node scripts/generate-listening-audio.mjs --all --no-update-packs
 *
 * Requires VOICEVOX Engine running at http://127.0.0.1:50021 (configurable via --host)
 * and ffmpeg on PATH for silence-padded WAV -> MP3 encoding.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DEFAULT_PACKS = ['n3.l01', 'n3.l02', 'n3.l03', 'n3.l04', 'n3.l05'];
const LEVELS = ['n5', 'n4', 'n3', 'n2'];
const TOTAL_PACKS_COUNT = 174;
const TURN_GAP_MS = 450;

function listAllPackIds() {
  const ids = [];
  for (const lvl of LEVELS) {
    const dir = path.resolve('content', 'packs', lvl);
    if (!fs.existsSync(dir)) continue;
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort();
    for (const f of files) {
      ids.push(f.replace(/\.json$/, ''));
    }
  }
  return ids;
}

function parseArgs(argv) {
  const opts = {
    host: 'http://127.0.0.1:50021',
    speaker: '四国めたん',
    style: 'ノーマル',
    bitrate: '64k',
    packs: DEFAULT_PACKS,
    all: false,
    updatePacks: true,
  };
  for (const arg of argv) {
    if (arg.startsWith('--host=')) opts.host = arg.slice(7).replace(/\/+$/, '');
    else if (arg.startsWith('--speaker=')) opts.speaker = arg.slice(10);
    else if (arg.startsWith('--style=')) opts.style = arg.slice(8);
    else if (arg.startsWith('--bitrate=')) opts.bitrate = arg.slice(10);
    else if (arg === '--all') opts.all = true;
    else if (arg.startsWith('--packs=')) {
      opts.packs = arg
        .slice(8)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === '--no-update-packs') opts.updatePacks = false;
  }
  if (opts.all) {
    opts.packs = listAllPackIds();
  }
  return opts;
}

function resolveFfmpegAvailable() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function resolveSpeakerId(host, speakerName, styleName) {
  const res = await fetch(`${host}/speakers`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) {
    throw new Error(`VOICEVOX /speakers returned HTTP ${res.status}`);
  }
  const speakers = await res.json();
  const speaker = speakers.find((s) => s.name === speakerName);
  if (!speaker) {
    throw new Error(`Speaker "${speakerName}" not found in VOICEVOX /speakers`);
  }
  const style = speaker.styles.find((st) => st.name === styleName);
  if (!style) {
    const avail = speaker.styles.map((st) => st.name).join(', ');
    throw new Error(`Style "${styleName}" not found for "${speakerName}". Available: ${avail}`);
  }
  return { id: style.id, label: `${speaker.name} (${style.name})` };
}

function extractDialogueLines(listening) {
  if (Array.isArray(listening?.turns) && listening.turns.length > 0) {
    const turnLines = listening.turns
      .map((t) => String(t.ja || t.text || '').trim())
      .filter(Boolean);
    if (turnLines.length > 0) return turnLines;
  }
  if (typeof listening?.transcript === 'string' && listening.transcript.trim()) {
    return listening.transcript
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        const sepIdx = trimmed.indexOf('：') !== -1 ? trimmed.indexOf('：') : trimmed.indexOf(':');
        return sepIdx !== -1 && sepIdx <= 20 ? trimmed.slice(sepIdx + 1).trim() : trimmed;
      })
      .filter(Boolean);
  }
  return [];
}

async function synthesizeWav(host, speakerId, text) {
  const queryUrl = `${host}/audio_query?text=${encodeURIComponent(text)}&speaker=${speakerId}`;
  const queryRes = await fetch(queryUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(45000),
  });
  if (!queryRes.ok) {
    throw new Error(`audio_query failed HTTP ${queryRes.status} for: ${text.slice(0, 40)}`);
  }
  const queryJson = await queryRes.json();

  const synthRes = await fetch(`${host}/synthesis?speaker=${speakerId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(queryJson),
    signal: AbortSignal.timeout(120000),
  });
  if (!synthRes.ok) {
    throw new Error(`synthesis failed HTTP ${synthRes.status} for: ${text.slice(0, 40)}`);
  }
  return Buffer.from(await synthRes.arrayBuffer());
}

function getWavDurationSeconds(wavBuf) {
  if (wavBuf.length < 44) return 0;
  const byteRate = wavBuf.readUInt32LE(28);
  let offset = 12;
  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    if (chunkId === 'data' && byteRate > 0) {
      return chunkSize / byteRate;
    }
    offset += 8 + chunkSize;
  }
  return 0;
}

function updatePackAudioField(packPath, audioObj) {
  const raw = fs.readFileSync(packPath, 'utf8');
  const parsed = JSON.parse(raw);
  const existing = parsed.listening?.audio;
  if (
    existing &&
    existing.kind === audioObj.kind &&
    existing.fileId === audioObj.fileId &&
    existing.lang === audioObj.lang &&
    existing.speaker === audioObj.speaker
  ) {
    return false;
  }
  const usesCrlf = raw.includes('\r\n');
  const trailingNewline = raw.endsWith('\n');
  parsed.listening.audio = audioObj;
  let serialized = JSON.stringify(parsed, null, 2);
  if (usesCrlf) serialized = serialized.replace(/\n/g, '\r\n');
  if (trailingNewline) serialized += usesCrlf ? '\r\n' : '\n';
  fs.writeFileSync(packPath, serialized, 'utf8');
  return true;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const hasFfmpeg = resolveFfmpegAvailable();
  if (!hasFfmpeg) {
    console.warn('[WARN] ffmpeg not found on PATH; outputs will be .wav instead of .mp3');
  }

  let speakerInfo;
  try {
    speakerInfo = await resolveSpeakerId(opts.host, opts.speaker, opts.style);
  } catch (err) {
    console.error(`[ERROR] Cannot connect to VOICEVOX at ${opts.host}: ${err.message}`);
    process.exit(1);
  }
  console.log(
    `Using VOICEVOX ${opts.host} | speaker=${speakerInfo.label} (id=${speakerInfo.id}) | ffmpeg=${hasFfmpeg} | total=${opts.packs.length}`
  );

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'voicevox-batch-'));
  const generated = [];
  const skipped = [];
  const failures = [];
  const overallStart = Date.now();
  const ext = hasFfmpeg ? 'mp3' : 'wav';

  try {
    for (let idx = 0; idx < opts.packs.length; idx++) {
      const packId = opts.packs[idx];
      const tag = `[${idx + 1}/${opts.packs.length}]`;
      let packTmpDir = null;

      try {
        const match = packId.match(/^(n[2345])\.(l\d{2})$/);
        if (!match) {
          throw new Error(`Invalid pack ID format: ${packId} (expected e.g. n3.l01)`);
        }
        const [, level, lessonCode] = match;
        const packPath = path.resolve('content', 'packs', level, `${packId}.json`);
        if (!fs.existsSync(packPath)) {
          throw new Error(`Pack file not found: ${packPath}`);
        }

        const outDir = path.resolve('public', 'audio', level);
        const outPath = path.join(outDir, `${lessonCode}.${ext}`);
        const publicUrl = `/audio/${level}/${lessonCode}.${ext}`;

        // Resumable: skip existing non-empty audio files
        if (fs.existsSync(outPath)) {
          const existingBytes = fs.statSync(outPath).size;
          if (existingBytes > 0) {
            if (opts.updatePacks) {
              updatePackAudioField(packPath, {
                kind: 'file',
                fileId: publicUrl,
                lang: 'ja-JP',
                speaker: speakerInfo.label,
              });
            }
            skipped.push({ packId, publicUrl, bytes: existingBytes });
            console.log(`[SKIP] ${tag} ${packId} already exists (${(existingBytes / 1024).toFixed(1)} KiB)`);
            continue;
          }
        }

        const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
        const lines = extractDialogueLines(pack.listening);
        if (lines.length === 0) {
          throw new Error(`No listening turns/transcript found for ${packId}`);
        }

        const packStart = Date.now();
        packTmpDir = path.join(tmpRoot, packId);
        fs.mkdirSync(packTmpDir, { recursive: true });

        const turnFiles = [];
        let totalDurationSec = 0;
        for (let i = 0; i < lines.length; i++) {
          const wavBuf = await synthesizeWav(opts.host, speakerInfo.id, lines[i]);
          totalDurationSec += getWavDurationSeconds(wavBuf);
          const turnPath = path.join(packTmpDir, `turn-${String(i + 1).padStart(2, '0')}.wav`);
          fs.writeFileSync(turnPath, wavBuf);
          turnFiles.push(turnPath);
        }

        fs.mkdirSync(outDir, { recursive: true });
        const tmpOutPath = path.join(outDir, `.${lessonCode}.tmp.${ext}`);

        if (hasFfmpeg) {
          const silencePath = path.join(packTmpDir, 'silence.wav');
          execFileSync(
            'ffmpeg',
            [
              '-y',
              '-f', 'lavfi',
              '-i', 'anullsrc=r=24000:cl=mono',
              '-t', (TURN_GAP_MS / 1000).toFixed(3),
              '-acodec', 'pcm_s16le',
              silencePath,
            ],
            { stdio: 'ignore' }
          );
          totalDurationSec += Math.max(0, lines.length - 1) * (TURN_GAP_MS / 1000);

          const concatLines = [];
          for (let i = 0; i < turnFiles.length; i++) {
            concatLines.push(`file '${turnFiles[i].replace(/\\/g, '/')}'`);
            if (i < turnFiles.length - 1) {
              concatLines.push(`file '${silencePath.replace(/\\/g, '/')}'`);
            }
          }
          const concatPath = path.join(packTmpDir, 'concat.txt');
          fs.writeFileSync(concatPath, concatLines.join('\n'), 'utf8');

          execFileSync(
            'ffmpeg',
            [
              '-y',
              '-f', 'concat',
              '-safe', '0',
              '-i', concatPath,
              '-codec:a', 'libmp3lame',
              '-ar', '24000',
              '-ac', '1',
              '-b:a', opts.bitrate,
              tmpOutPath,
            ],
            { stdio: 'ignore' }
          );
        } else {
          fs.copyFileSync(turnFiles[0], tmpOutPath);
        }

        // Atomic move into place only after encoding succeeded
        fs.renameSync(tmpOutPath, outPath);
        const elapsedMs = Date.now() - packStart;
        const bytes = fs.statSync(outPath).size;

        if (opts.updatePacks) {
          updatePackAudioField(packPath, {
            kind: 'file',
            fileId: publicUrl,
            lang: 'ja-JP',
            speaker: speakerInfo.label,
          });
        }

        generated.push({ packId, publicUrl, turns: lines.length, durationSec: totalDurationSec, bytes, elapsedMs });
        console.log(
          `[OK] ${tag} ${packId} -> ${publicUrl} | turns=${lines.length} | dur=${totalDurationSec.toFixed(1)}s | size=${(bytes / 1024).toFixed(1)} KiB | time=${(elapsedMs / 1000).toFixed(2)}s`
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        failures.push({ packId, error: msg });
        console.error(`[FAIL] ${tag} ${packId}: ${msg}`);
      } finally {
        if (packTmpDir && fs.existsSync(packTmpDir)) {
          fs.rmSync(packTmpDir, { recursive: true, force: true });
        }
      }
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  const totalElapsedMs = Date.now() - overallStart;
  const generatedBytes = generated.reduce((s, r) => s + r.bytes, 0);
  const skippedBytes = skipped.reduce((s, r) => s + r.bytes, 0);
  const totalBytesAll = generatedBytes + skippedBytes;
  const avgBytes = generated.length > 0 ? generatedBytes / generated.length : 0;
  const avgMs = generated.length > 0 ? totalElapsedMs / generated.length : 0;

  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify({
    requestedCount: opts.packs.length,
    generatedCount: generated.length,
    skippedCount: skipped.length,
    failedCount: failures.length,
    generatedBytes,
    generatedMiB: Number((generatedBytes / (1024 * 1024)).toFixed(2)),
    skippedBytes,
    totalBytesAll,
    totalMiBAll: Number((totalBytesAll / (1024 * 1024)).toFixed(2)),
    totalElapsedSec: Number((totalElapsedMs / 1000).toFixed(2)),
    totalElapsedMin: Number((totalElapsedMs / 60000).toFixed(2)),
    avgGenKiB: Number((avgBytes / 1024).toFixed(1)),
    avgGenSec: Number((avgMs / 1000).toFixed(2)),
    estimated174MiB: Number(((avgBytes * TOTAL_PACKS_COUNT) / (1024 * 1024)).toFixed(2)),
    failures,
  }, null, 2));

  if (failures.length > 0) {
    process.exit(2);
  }
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
