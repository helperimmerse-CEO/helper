import gc
import json
import os
import subprocess
import time
import wave
import numpy as np
from PIL import Image
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video\vertical"
TIMELINE_PATH = os.path.join(BASE_DIR, "tmp", "timeline.json")
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
OV_PNG_DIR = os.path.join(BASE_DIR, "tmp", "overlays_png")
OUT_MP4 = r"c:\Users\Abhishek\Desktop\HelperImmerse\video\HelperImmerse_English_Mobile_9x16_3Min.mp4"

W, H = 1080, 1920
FPS = 24
SRC_W, SRC_H = 1200, 2134  # 9:16 headroom for smooth Ken Burns motion


def load_bg(filename: str) -> Image.Image:
    path = os.path.join(ASSETS_DIR, filename)
    img = Image.open(path).convert("RGB").resize((SRC_W, SRC_H), Image.Resampling.LANCZOS)
    arr = np.asarray(img, dtype=np.float32) * 0.86
    yy = np.linspace(0.95, 0.56, SRC_H, dtype=np.float32)[:, None, None]
    np.multiply(arr, yy, out=arr)
    np.clip(arr, 0, 255, out=arr)
    res = Image.fromarray(arr.astype(np.uint8))
    del arr, img
    return res


def load_overlay(item_id: str):
    path = os.path.join(OV_PNG_DIR, f"{item_id}.png")
    img = Image.open(path).convert("RGBA")
    if img.size != (W, H):
        img = img.resize((W, H), Image.Resampling.LANCZOS)
    arr = np.asarray(img, dtype=np.uint16)
    rgb = np.ascontiguousarray(arr[:, :, :3])
    alpha = np.ascontiguousarray(arr[:, :, 3:4])
    del arr, img
    return rgb, alpha


def get_ken_burns_frame(bg_img: Image.Image, pan_mode: str, u: float, out_u8: np.ndarray):
    u = max(0.0, min(1.0, u))
    s = 0.5 - 0.5 * float(np.cos(np.pi * u))
    max_dx = SRC_W - W
    max_dy = SRC_H - H

    if pan_mode == "zoom_in_center":
        cw = SRC_W - 110 * s
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.5
        y0 = (SRC_H - ch) * 0.45
    elif pan_mode == "zoom_out_center":
        cw = SRC_W - 110 * (1.0 - s)
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.5
        y0 = (SRC_H - ch) * 0.45
    elif pan_mode == "zoom_in_top":
        cw = SRC_W - 110 * s
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.5
        y0 = (SRC_H - ch) * 0.12
    elif pan_mode == "zoom_in_bottom":
        cw = SRC_W - 110 * s
        ch = cw * (H / W)
        x0 = (SRC_W - cw) * 0.5
        y0 = (SRC_H - ch) * 0.88
    elif pan_mode == "pan_up":
        cw, ch = W + 60, H + 106
        x0 = max_dx * 0.35
        y0 = max_dy * (0.85 - 0.70 * s)
    elif pan_mode == "pan_down":
        cw, ch = W + 60, H + 106
        x0 = max_dx * 0.35
        y0 = max_dy * (0.15 + 0.70 * s)
    else:
        cw, ch = W + 70, H + 124
        x0 = max_dx * 0.4
        y0 = max_dy * 0.4

    box = (int(x0), int(y0), int(x0 + cw), int(y0 + ch))
    cropped = bg_img.crop(box).resize((W, H), Image.Resampling.BILINEAR)
    np.copyto(out_u8, np.asarray(cropped, dtype=np.uint8))


def compute_audio_rms(wav_path: str, total_frames: int) -> np.ndarray:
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
    del pcm, raw
    gc.collect()
    return np.convolve(rms, np.array([0.2, 0.6, 0.2], dtype=np.float32), mode="same")


def draw_mobile_hud(frame: np.ndarray, fi: int, total_frames: int, amp: float, voice_name: str, is_intro: bool, is_outro: bool):
    pw = int((fi / max(1, total_frames - 1)) * W)
    if pw > 0:
        frame[H - 8:H, :pw, 0] = 59
        frame[H - 8:H, :pw, 1] = 130
        frame[H - 8:H, :pw, 2] = 246
        frame[H - 8:H, pw:, :] //= 2

    if is_intro or is_outro:
        return

    bx0, by0, bx1, by1 = 840, 1784, 1032, 1852
    frame[by0:by1, bx0:bx1] //= 4
    is_aria = "Aria" in voice_name
    r, g, b = (34, 211, 238) if is_aria else (167, 139, 250)
    frame[by0, bx0:bx1] = (r // 2, g // 2, b // 2)
    frame[by1 - 1, bx0:bx1] = (r // 2, g // 2, b // 2)
    frame[by0:by1, bx0] = (r // 2, g // 2, b // 2)
    frame[by0:by1, bx1 - 1] = (r // 2, g // 2, b // 2)

    norm_amp = min(1.0, amp * 7.5)
    t_sec = fi / FPS
    for bi in range(14):
        bar_x0 = bx0 + 16 + bi * 12
        bar_x1 = bar_x0 + 7
        wave_mod = 0.42 + 0.58 * abs(float(np.sin(t_sec * 9.0 + bi * 0.65)))
        bh = int(6 + norm_amp * 40 * wave_mod)
        cy = by0 + 34
        y_top = max(by0 + 8, cy - bh // 2)
        y_bot = min(by1 - 8, cy + bh // 2)
        frame[y_top:y_bot, bar_x0:bar_x1] = (r, g, b)


def main():
    t0 = time.time()
    with open(TIMELINE_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    total_dur = meta["total_duration"]
    intro_end = meta["intro_end"]
    beats = meta["beats"]
    wav_path = meta["wav_path"]
    total_frames = int(round(total_dur * FPS))

    rms_arr = compute_audio_rms(wav_path, total_frames)
    bgs = {fn: load_bg(fn) for fn in set([b["bg"] for b in beats] + ["v01_dual_hook.jpg"])}

    # Preallocate all working frame buffers once (zero per-frame heap growth!)
    bg_u8 = np.empty((H, W, 3), dtype=np.uint8)
    prev_bg_u8 = np.empty((H, W, 3), dtype=np.uint8)
    comp_u8 = np.empty((H, W, 3), dtype=np.uint8)
    buf1 = np.empty((H, W, 3), dtype=np.uint16)
    buf2 = np.empty((H, W, 3), dtype=np.uint16)
    a_buf = np.empty((H, W, 1), dtype=np.uint16)
    inv_a_buf = np.empty((H, W, 1), dtype=np.uint16)

    current_ov_id = None
    ov_rgb, ov_alpha = None, None

    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
        "-i", wav_path,
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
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
                needed_id = "intro"
                u = t_sec / intro_end
                get_ken_burns_frame(bgs["v01_dual_hook.jpg"], "zoom_in_center", u * 0.35, bg_u8)
                fade = max(0.0, min(1.0, min(t_sec / 0.45, (intro_end - t_sec) / 0.30)))
                voice_name = "Aria"
                is_intro = True
                is_outro = False
            else:
                while beat_idx < num_beats - 1 and t_sec >= beats[beat_idx]["end"]:
                    beat_idx += 1
                b = beats[beat_idx]
                needed_id = b["id"]
                dur = max(0.1, b["end"] - b["start"])
                u = (t_sec - b["start"]) / dur
                get_ken_burns_frame(bgs[b["bg"]], b["pan"], u, bg_u8)

                local_t = t_sec - b["start"]
                if beat_idx > 0 and local_t < fade_dur and beats[beat_idx - 1]["bg"] != b["bg"]:
                    prev_b = beats[beat_idx - 1]
                    get_ken_burns_frame(bgs[prev_b["bg"]], prev_b["pan"], 1.0, prev_bg_u8)
                    w_cur_i = int(round((local_t / fade_dur) * 255))
                    w_prev_i = 255 - w_cur_i
                    np.copyto(buf1, prev_bg_u8)
                    np.multiply(buf1, w_prev_i, out=buf1)
                    np.copyto(buf2, bg_u8)
                    np.multiply(buf2, w_cur_i, out=buf2)
                    np.add(buf1, buf2, out=buf1)
                    np.right_shift(buf1, 8, out=buf1)
                    np.copyto(bg_u8, buf1, casting="unsafe")

                fade_in = min(1.0, local_t / 0.35)
                is_outro = beat_idx == num_beats - 1
                fade_out = 1.0 if is_outro else min(1.0, max(0.0, (b["end"] - t_sec) / 0.25))
                fade = min(fade_in, fade_out)
                voice_name = b["voice"]
                is_intro = False

            if needed_id != current_ov_id:
                del ov_rgb, ov_alpha
                gc.collect()
                ov_rgb, ov_alpha = load_overlay(needed_id)
                current_ov_id = needed_id

            if fade > 0.01:
                if fade >= 0.995:
                    np.copyto(a_buf, ov_alpha)
                else:
                    scale_i = int(round(fade * 256))
                    np.multiply(ov_alpha, scale_i, out=a_buf)
                    np.right_shift(a_buf, 8, out=a_buf)
                np.subtract(255, a_buf, out=inv_a_buf)
                np.copyto(buf1, bg_u8)
                np.multiply(buf1, inv_a_buf, out=buf1)
                np.multiply(ov_rgb, a_buf, out=buf2)
                np.add(buf1, buf2, out=buf1)
                np.right_shift(buf1, 8, out=buf1)
                np.copyto(comp_u8, buf1, casting="unsafe")
            else:
                np.copyto(comp_u8, bg_u8)

            draw_mobile_hud(comp_u8, fi, total_frames, float(rms_arr[fi]), voice_name, is_intro, is_outro)
            proc.stdin.write(comp_u8.tobytes())

            if fi % 600 == 0 and fi > 0:
                print(f"Encoded {fi}/{total_frames} frames ({t_sec:.1f}s / {total_dur:.1f}s)...", flush=True)

        proc.stdin.close()
        _, stderr_bytes = proc.communicate()
        if proc.returncode != 0:
            raise RuntimeError(f"FFmpeg failed: {stderr_bytes.decode(errors='ignore')}")
    finally:
        if proc.poll() is None:
            proc.kill()

    elapsed = time.time() - t0
    size_mb = os.path.getsize(OUT_MP4) / (1024 * 1024)
    print(f"VERTICAL_VIDEO_READY={OUT_MP4} | SIZE_MB={size_mb:.2f} | DURATION={total_dur:.2f}s | RENDER_TIME={elapsed:.1f}s")


if __name__ == "__main__":
    main()
