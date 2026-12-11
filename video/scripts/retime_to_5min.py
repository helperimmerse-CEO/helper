import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video"
AUDIO_DIR = os.path.join(BASE_DIR, "tmp", "audio")
TIMELINE_PATH = os.path.join(BASE_DIR, "tmp", "timeline.json")

TEMPO = 1.12  # 340s -> ~302s (~5:02) crisp broadcast commercial energy


def mp3_to_pcm_atempo(mp3_path: str) -> np.ndarray:
    cmd = [
        FFMPEG, "-y", "-i", mp3_path,
        "-filter:a", f"atempo={TEMPO}",
        "-f", "s16le", "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "2", "-"
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True)
    return np.frombuffer(proc.stdout, dtype=np.int16).reshape(-1, 2)


def main():
    with open(TIMELINE_PATH, "r", encoding="utf-8") as f:
        old_meta = json.load(f)
    old_beats = old_meta["beats"]

    SR = 44100
    intro_dur = 2.0
    chunks = [np.zeros((int(intro_dur * SR), 2), dtype=np.float32)]
    timeline = []
    cur_time = intro_dur

    for beat in old_beats:
        mp3_path = os.path.join(AUDIO_DIR, f"{beat['id']}.mp3")
        pcm = mp3_to_pcm_atempo(mp3_path).astype(np.float32) / 32768.0
        speech_dur = len(pcm) / SR
        pause = max(0.35, round(beat["pause_after"] * 0.85, 2))
        pause_arr = np.zeros((int(pause * SR), 2), dtype=np.float32)
        total_beat_dur = speech_dur + pause

        beat_meta = {
            **beat,
            "pause_after": pause,
            "start": round(cur_time, 3),
            "speech_end": round(cur_time + speech_dur, 3),
            "end": round(cur_time + total_beat_dur, 3),
            "duration": round(total_beat_dur, 3),
        }
        timeline.append(beat_meta)
        chunks.append(pcm)
        chunks.append(pause_arr)
        cur_time += total_beat_dur

    outro_hold = 3.0
    chunks.append(np.zeros((int(outro_hold * SR), 2), dtype=np.float32))
    cur_time += outro_hold

    voice_full = np.concatenate(chunks, axis=0)
    total_samples = len(voice_full)
    t = np.linspace(0.0, total_samples / SR, total_samples, endpoint=False)

    chord_freqs = [
        (110.00, 164.81, 220.00, 261.63, 329.63),
        (87.31, 130.81, 174.61, 220.00, 329.63),
        (130.81, 196.00, 261.63, 329.63, 392.00),
        (98.00, 146.83, 196.00, 246.94, 293.66),
    ]
    bar_len = 8.0
    pad_mono = np.zeros(total_samples, dtype=np.float32)
    for ci in range(int(np.ceil(cur_time / bar_len))):
        s0 = int(ci * bar_len * SR)
        s1 = min(total_samples, int((ci + 1) * bar_len * SR))
        if s0 >= total_samples:
            break
        lt = np.linspace(0.0, (s1 - s0) / SR, s1 - s0, endpoint=False)
        env = np.sin(np.pi * np.clip(lt / ((s1 - s0) / SR), 0, 1)) ** 0.45
        freqs = chord_freqs[ci % len(chord_freqs)]
        sig = sum((1.0 / (k + 1.2)) * np.sin(2.0 * np.pi * f * lt) for k, f in enumerate(freqs))
        pulse = 0.85 + 0.15 * np.sin(2.0 * np.pi * 0.5 * lt)
        pad_mono[s0:s1] = (sig / 2.2) * env * pulse

    pad_l = pad_mono * (0.95 + 0.05 * np.sin(2.0 * np.pi * 0.13 * t))
    pad_r = pad_mono * (0.95 + 0.05 * np.cos(2.0 * np.pi * 0.13 * t))
    pad_stereo = np.stack([pad_l, pad_r], axis=1)

    speech_abs = np.abs(voice_full).mean(axis=1)
    win = int(0.25 * SR)
    kernel = np.ones(win, dtype=np.float32) / win
    speech_env = np.convolve(speech_abs, kernel, mode="same")
    duck = np.where(speech_env > 0.015, 0.075, 0.175)[:, None]

    fade_in = np.clip(t / 1.5, 0.0, 1.0)[:, None]
    fade_out = np.clip((cur_time - t) / 2.5, 0.0, 1.0)[:, None]

    mix = np.clip(voice_full * 0.92 + pad_stereo * duck * fade_in * fade_out, -0.98, 0.98)
    mix_int16 = (mix * 32767.0).astype(np.int16)

    wav_path = os.path.join(AUDIO_DIR, "master_voice_mix.wav")
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(mix_int16.tobytes())

    meta = {
        "total_duration": round(cur_time, 3),
        "intro_end": intro_dur,
        "beats": timeline,
        "wav_path": wav_path,
    }
    meta_path = os.path.join(BASE_DIR, "tmp", "timeline.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"RETIMED_DURATION={cur_time:.2f}s ({cur_time/60:.2f} min)")


if __name__ == "__main__":
    main()
