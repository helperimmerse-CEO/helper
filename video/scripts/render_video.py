import json
import os
import subprocess
import time
import wave
import numpy as np
from PIL import Image
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video"
TIMELINE_PATH = os.path.join(BASE_DIR, "tmp", "timeline.json")
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
OV_PNG_DIR = os.path.join(BASE_DIR, "tmp", "overlays_png")
OUT_MP4 = os.path.join(BASE_DIR, "HelperImmerse_Hindi_Ad_5Min.mp4")

W, H = 1280, 720
FPS = 24
SRC_W, SRC_H = 1440, 810  # 12.5% headroom for smooth Ken Burns pan/zoom


def load_bg(filename: str) -> Image.Image:
    path = os.path.join(ASSETS_DIR, filename)
    img = Image.open(path).convert("RGB")
    # Pre-darken slightly for obsidian cinema contrast
    arr = np.asarray(img, dtype=np.float32) * 0.84
    # Subtle gradient vignette toward bottom-left where lower-third sits
    yy = np.linspace(0.95, 0.58, arr.shape[0], dtype=np.float32)[:, None, None]
    arr = np.clip(arr * yy, 0, 255).astype(np.uint8)
    return Image.fromarray(arr).resize((SRC_W, SRC_H), Image.Resampling.LANCZOS)


def load_overlay(item_id: str):
    path = os.path.join(OV_PNG_DIR, f"{item_id}.png")
    img = Image.open(path).convert("RGBA").resize((W, H), Image.Resampling.LANCZOS)
    arr = np.asarray(img, dtype=np.uint16)
    rgb = arr[:, :, :3]
    alpha = arr[:, :, 3:4]
    return rgb, alpha


def get_ken_burns_frame(bg_img: Image.Image, pan_mode: str, u: float) -> np.ndarray:
    u = max(0.0, min(1.0, u))
    # Smooth ease in-out cosine curve
    s = 0.5 - 0.5 * np.cos(np.pi * u)
    max_dx = SRC_W - W
    max_dy = SRC_H - H

    if pan_mode == "zoom_in_center":
        scale = 1.0 - 0.10 * s
        cw, ch = W * (SRC_W / W) * scale, H * (SRC_H / H) * scale
        cw = min(SRC_W, max(W * 0.96, SRC_W - 140 * s))
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.5
        y0 = (SRC_H - ch) * 0.48
    elif pan_mode == "zoom_out_center":
        cw = SRC_W - 140 * (1.0 - s)
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.5
        y0 = (SRC_H - ch) * 0.48
    elif pan_mode == "pan_left":
        cw, ch = W + 60, H + 34
        x0 = max_dx * (1.0 - s) * 0.75
        y0 = max_dy * 0.35
    elif pan_mode == "pan_right":
        cw, ch = W + 60, H + 34
        x0 = max_dx * s * 0.75
        y0 = max_dy * 0.35
    elif pan_mode == "zoom_in_left":
        cw = SRC_W - 130 * s
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.22
        y0 = (SRC_H - ch) * 0.42
    elif pan_mode == "zoom_in_right":
        cw = SRC_W - 130 * s
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.78
        y0 = (SRC_H - ch) * 0.45
    elif pan_mode == "slow_right":
        cw, ch = W + 80, H + 45
        x0 = max_dx * (0.15 + 0.65 * s)
        y0 = max_dy * 0.40
    else:  # slow_left / default
        cw, ch = W + 80, H + 45
        x0 = max_dx * (0.80 - 0.65 * s)
        y0 = max_dy * 0.40

    box = (int(x0), int(y0), int(x0 + cw), int(y0 + ch))
    cropped = bg_img.crop(box).resize((W, H), Image.Resampling.BILINEAR)
    return np.array(cropped, dtype=np.uint8, copy=True)


def compute_audio_rms_per_frame(wav_path: str, total_frames: int) -> np.ndarray:
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    pcm = np.frombuffer(raw, dtype=np.int16).reshape(-1, nch).mean(axis=1).astype(np.float32) / 32768.0
    spf = sr / FPS
    rms = np.zeros(total_frames, dtype=np.float32)
    for fi in range(total_frames):
        s0 = int(fi * spf)
        s1 = min(len(pcm), int((fi + 1) * spf))
        if s1 > s0:
            rms[fi] = np.sqrt(np.mean(pcm[s0:s1] ** 2))
    # Smooth slightly across neighbors for fluid bar motion
    kernel = np.array([0.2, 0.6, 0.2], dtype=np.float32)
    return np.convolve(rms, kernel, mode="same")


def draw_live_hud(frame: np.ndarray, fi: int, total_frames: int, amp: float, voice_name: str, is_intro: bool):
    # Sleek glowing timeline progress bar along very bottom 4px
    pw = int((fi / max(1, total_frames - 1)) * W)
    if pw > 0:
        frame[H - 4:H, :pw, 0] = 59
        frame[H - 4:H, :pw, 1] = 130
        frame[H - 4:H, :pw, 2] = 246
        frame[H - 4:H, pw:, :] = (frame[H - 4:H, pw:, :] // 2)

    if is_intro:
        return

    # Subtle live waveform box at bottom-right (x=1108..1240, y=590..686)
    bx0, by0, bx1, by1 = 1110, 600, 1240, 686
    # Frosted dark tint
    frame[by0:by1, bx0:bx1] = (frame[by0:by1, bx0:bx1].astype(np.uint16) * 55 // 255).astype(np.uint8)
    # 1px glowing border
    is_swara = "Swara" in voice_name
    col = np.array([34, 211, 238], dtype=np.uint8) if is_swara else np.array([167, 139, 250], dtype=np.uint8)
    frame[by0, bx0:bx1] = col // 2
    frame[by1 - 1, bx0:bx1] = col // 2
    frame[by0:by1, bx0] = col // 2
    frame[by0:by1, bx1 - 1] = col // 2

    # 12 reactive vertical equalizer bars
    norm_amp = min(1.0, amp * 7.5)
    t_sec = fi / FPS
    for bi in range(12):
        bar_x0 = bx0 + 13 + bi * 9
        bar_x1 = bar_x0 + 5
        wave_mod = 0.45 + 0.55 * abs(np.sin(t_sec * 8.5 + bi * 0.7))
        bh = int(6 + norm_amp * 46 * wave_mod)
        cy = by0 + 44
        y_top = max(by0 + 10, cy - bh // 2)
        y_bot = min(by1 - 10, cy + bh // 2)
        frame[y_top:y_bot, bar_x0:bar_x1] = col


def main():
    t0 = time.time()
    with open(TIMELINE_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    total_dur = meta["total_duration"]
    intro_end = meta["intro_end"]
    beats = meta["beats"]
    wav_path = meta["wav_path"]
    total_frames = int(np.ceil(total_dur * FPS))

    print(f"Loading 6 cinema backgrounds & {len(beats)+1} Chrome RGBA overlays...")
    bgs = {fn: load_bg(fn) for fn in set([b["bg"] for b in beats] + ["01_dual_open.jpg"])}
    overlays = {"intro": load_overlay("intro")}
    for b in beats:
        overlays[b["id"]] = load_overlay(b["id"])

    rms_arr = compute_audio_rms_per_frame(wav_path, total_frames)

    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
        "-i", wav_path,
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
        OUT_MP4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    beat_idx = 0
    num_beats = len(beats)
    fade_dur = 0.45

    try:
        for fi in range(total_frames):
            t_sec = fi / FPS
            if t_sec < intro_end:
                u = t_sec / intro_end
                bg_frame = get_ken_burns_frame(bgs["01_dual_open.jpg"], "zoom_in_center", u * 0.4)
                ov_rgb, ov_alpha = overlays["intro"]
                fade = min(1.0, t_sec / 0.5) * min(1.0, (intro_end - t_sec) / 0.35 + 0.0)
                fade = max(0.0, min(1.0, fade))
                voice_name = "Swara"
                is_intro = True
            else:
                while beat_idx < num_beats - 1 and t_sec >= beats[beat_idx]["end"]:
                    beat_idx += 1
                b = beats[beat_idx]
                dur = max(0.1, b["end"] - b["start"])
                u = (t_sec - b["start"]) / dur
                bg_frame = get_ken_burns_frame(bgs[b["bg"]], b["pan"], u)

                # Smooth background crossfade on beat boundary transitions when background image changes
                local_t = t_sec - b["start"]
                if beat_idx > 0 and local_t < fade_dur and beats[beat_idx - 1]["bg"] != b["bg"]:
                    prev_b = beats[beat_idx - 1]
                    prev_bg = get_ken_burns_frame(bgs[prev_b["bg"]], prev_b["pan"], 1.0)
                    w_cur = local_t / fade_dur
                    bg_frame = (prev_bg.astype(np.float32) * (1.0 - w_cur) + bg_frame.astype(np.float32) * w_cur).astype(np.uint8)

                ov_rgb, ov_alpha = overlays[b["id"]]
                fade_in = min(1.0, local_t / 0.38)
                # Hold final frame solid until end
                fade_out = 1.0 if beat_idx == num_beats - 1 else min(1.0, max(0.0, (b["end"] - t_sec) / 0.25))
                fade = min(fade_in, fade_out)
                voice_name = b["voice"]
                is_intro = False

            # Composite Chrome RGBA overlay cleanly over moving cinema background
            if fade > 0.01:
                if fade >= 0.995:
                    a = ov_alpha
                else:
                    a = (ov_alpha.astype(np.float32) * fade).astype(np.uint16)
                inv_a = 255 - a
                comp = ((bg_frame.astype(np.uint16) * inv_a + ov_rgb * a) >> 8).astype(np.uint8)
            else:
                comp = bg_frame

            draw_live_hud(comp, fi, total_frames, float(rms_arr[fi]), voice_name, is_intro)
            proc.stdin.write(comp.tobytes())

            if fi % 600 == 0 and fi > 0:
                print(f"Encoded {fi}/{total_frames} frames ({t_sec:.1f}s / {total_dur:.1f}s)...")

        proc.stdin.close()
        _, stderr_bytes = proc.communicate()
        if proc.returncode != 0:
            raise RuntimeError(f"FFmpeg failed: {stderr_bytes.decode(errors='ignore')}")
    finally:
        if proc.poll() is None:
            proc.kill()

    elapsed = time.time() - t0
    size_mb = os.path.getsize(OUT_MP4) / (1024 * 1024)
    print(f"VIDEO_READY={OUT_MP4} | SIZE_MB={size_mb:.2f} | DURATION={total_dur:.2f}s | RENDER_TIME={elapsed:.1f}s")


if __name__ == "__main__":
    main()
