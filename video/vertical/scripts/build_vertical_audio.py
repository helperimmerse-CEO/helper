import asyncio
import json
import os
import shutil
import subprocess
import wave
import numpy as np
import truststore

truststore.inject_into_ssl()
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video\vertical"
AUDIO_DIR = os.path.join(BASE_DIR, "tmp", "audio")
if os.path.exists(AUDIO_DIR):
    shutil.rmtree(AUDIO_DIR, ignore_errors=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

ARIA = "en-US-AriaNeural"
ANDREW = "en-US-AndrewMultilingualNeural"

# 14 Tight, High-Impact Beats calibrated for exact 180s (03:00) Vertical 9:16 English Commercial
BEATS = [
    # SCENE 1 (0:00 - ~0:20): THE HOOK — START TOGETHER
    {
        "id": "s01",
        "scene": "SCENE 01 • START TOGETHER",
        "voice": ANDREW,
        "bg": "v01_dual_hook.jpg",
        "pan": "zoom_in_center",
        "badge": "THE HOOK",
        "accent": "blue",
        "headline": "WHAT IF THE RIGHT SUPPORT CHANGED YOUR FUTURE?",
        "sub": "Two different ambitions. One shared turning point.",
        "cards": ["The Student: Ready to Learn", "The Founder: Ready to Scale"],
        "tts": "Two people. Two different dreams. One common problem. Both know exactly where they want to go... yet finding the right direction can change everything. What if the right support changed your future?",
        "pause_after": 0.6,
    },
    # SCENE 2 (~0:20 - ~0:44): THE STUDENT'S STORY
    {
        "id": "s02",
        "scene": "SCENE 02 • THE STUDENT",
        "voice": ARIA,
        "bg": "v02_student_study.jpg",
        "pan": "zoom_in_top",
        "badge": "STORY 1 • ASPIRING DEVELOPER",
        "accent": "cyan",
        "headline": "Theory Alone Isn't Enough Without Real Direction.",
        "sub": "Late-night code errors, endless tutorials, and needing practical mentorship.",
        "cards": ["Hands-On Coding Guidance", "Real-World Workflows", "Career Clarity"],
        "tts": "One is a student. Full of ambition, curiosity, and big dreams. Learning new technologies, building coding skills, and searching for opportunities. But sometimes, knowing the theory isn't enough. You need practical direction, real-world understanding, and guidance to move forward.",
        "pause_after": 0.45,
    },
    # SCENE 3 (~0:44 - ~1:08): THE BUSINESS OWNER'S STORY
    {
        "id": "s03",
        "scene": "SCENE 03 • THE BUSINESS",
        "voice": ANDREW,
        "bg": "v01_dual_hook.jpg",
        "pan": "zoom_in_bottom",
        "badge": "STORY 2 • BUSINESS VISIONARY",
        "accent": "violet",
        "headline": "Great Business Visions Stall Under Unreliable Tech.",
        "sub": "Outdated sites, tangled workflows, and complex development delays.",
        "cards": ["Outdated Web Systems", "Fragmented APIs", "Execution Delays"],
        "tts": "The other is a business owner. Someone with a vision to grow, customers to serve, and bold ideas waiting to become reality. Yet technology challenges, complex development requirements, and unreliable execution can slow down even the biggest ambitions.",
        "pause_after": 0.5,
    },
    # SCENE 4 (~1:08 - ~1:28): THE TURNING POINT — HELPERIMMERSE.IN
    {
        "id": "s04",
        "scene": "SCENE 04 • TURNING POINT",
        "voice": ARIA,
        "bg": "v03_enterprise_stack.jpg",
        "pan": "zoom_in_center",
        "badge": "HELPERIMMERSE.IN",
        "accent": "blue",
        "headline": "One Platform Connecting People & Technology.",
        "sub": "Discover https://helperimmerse.in — Built for learners & businesses alike.",
        "cards": ["LEARN", "DEVELOP", "GROW", "INNOVATE"],
        "tts": "And this is where HelperImmerse comes in. Not just as a technology service provider, but as a unified platform where practical learning, software development, innovation, and career opportunities come together.",
        "pause_after": 0.5,
    },
    # SCENE 5A (~1:28 - ~1:48): FOR STUDENTS & JOB SEEKERS (COURSES + CAREER SUPPORT)
    {
        "id": "s05a",
        "scene": "SCENE 05 • FOR STUDENTS",
        "voice": ARIA,
        "bg": "v02_student_study.jpg",
        "pan": "pan_up",
        "badge": "LEARN • GROW • CAREER SUPPORT",
        "accent": "emerald",
        "headline": "Practical Courses + Career & Job-Search Support.",
        "sub": "ServiceNow (ITSM, ITOM, CMDB & Portals) • MERN Stack • Graphic Design • AI",
        "cards": ["ServiceNow & MERN", "Graphic Design & AI", "Resume & Interview Support"],
        "tts": "Your career deserves more than passive theory. Master ServiceNow ITSM, ITOM, CMDB and Portals, full-stack MERN with MongoDB, Express, React and Node, Graphic Designing, and practical Artificial Intelligence—backed by resume building, interview prep, and honest job-search guidance.",
        "pause_after": 0.45,
    },
    # SCENE 5B (~1:48 - ~2:08): FOR BUSINESSES PART 1 (APPS, WEB & SERVICENOW)
    {
        "id": "s05b",
        "scene": "SCENE 05 • FOR BUSINESSES",
        "voice": ANDREW,
        "bg": "v03_enterprise_stack.jpg",
        "pan": "pan_down",
        "badge": "DEVELOP • SOFTWARE & SERVICENOW",
        "accent": "blue",
        "headline": "Custom Software, MERN Apps & ServiceNow Engineering.",
        "sub": "Web & Mobile Applications • Role-Based Portals • Databases • ITSM, ITOM & CMDB",
        "cards": ["Custom Software & Mobile", "MERN & Role Portals", "ServiceNow Customization"],
        "tts": "And for businesses, HelperImmerse turns vision into working technology. We architect custom software, responsive MERN web apps, mobile platforms, role-based portals, and end-to-end ServiceNow ITSM, ITOM, CMDB and portal solutions.",
        "pause_after": 0.4,
    },
    # SCENE 5C (~2:08 - ~2:24): FOR BUSINESSES PART 2 (APIs, GRAPHIC DESIGN, AI & MANAGED SUPPORT)
    {
        "id": "s05c",
        "scene": "SCENE 05 • INNOVATE & SUPPORT",
        "voice": ANDREW,
        "bg": "v04_design_ai_studio.jpg",
        "pan": "zoom_in_center",
        "badge": "APIs • BRAND DESIGN • AI CONSULTING",
        "accent": "violet",
        "headline": "APIs, Brand Design, AI Integration & Managed Support.",
        "sub": "REST APIs & Integrations • Logos & Marketing Graphics • IT Consulting & Maintenance",
        "cards": ["REST API Integrations", "Brand Identity & Graphics", "AI & Managed Support"],
        "tts": "From hardened REST APIs and third-party system integrations to visual brand identity, logo design, AI automation, architecture advisory, and dependable ongoing technical support—every layer is built around your goals.",
        "pause_after": 0.5,
    },
    # SCENE 6 (~2:24 - ~2:42): THE TRANSFORMATION
    {
        "id": "s06",
        "scene": "SCENE 06 • TRANSFORMATION",
        "voice": ARIA,
        "bg": "v05_client_launch.jpg",
        "pan": "zoom_in_center",
        "badge": "REAL PROGRESS FOR BOTH WORLDS",
        "accent": "emerald",
        "headline": "Skills Turned Into Projects. Ideas Into Working Tech.",
        "sub": "Practical workflows for learners. Smooth scalable dashboards for founders.",
        "cards": ["Confident Project Building", "Clean Production Launches", "Reliable Execution"],
        "tts": "Because every student deserves structured support to grow. Every business deserves reliable technology. And every ambitious idea deserves a real chance to become something tangible.",
        "pause_after": 0.45,
    },
    # SCENE 7 (~2:42 - ~2:52): EMOTIONAL CONNECTION
    {
        "id": "s07",
        "scene": "SCENE 07 • CONVERGENCE",
        "voice": ANDREW,
        "bg": "v06_dual_finale.jpg",
        "pan": "zoom_in_top",
        "badge": "DIFFERENT DESTINATIONS • ONE START",
        "accent": "cyan",
        "headline": "Build Your Career. Or Build Your Business.",
        "sub": "All details & custom enquiries available cleanly at https://helperimmerse.in.",
        "cards": ["Start Together", "Move Forward Together"],
        "tts": "Your journey might be about building your technical career, or building your business. Different destinations. One unified place to begin.",
        "pause_after": 0.45,
    },
    # SCENE 8 (~2:52 - 3:00): POWERFUL BRAND ENDING
    {
        "id": "s08",
        "scene": "SCENE 08 • HELPERIMMERSE.IN",
        "voice": ARIA,
        "bg": "v06_dual_finale.jpg",
        "pan": "zoom_out_center",
        "badge": "ONE PLATFORM • MULTIPLE POSSIBILITIES",
        "accent": "blue",
        "headline": "LEARN. DEVELOP. GROW. INNOVATE.",
        "sub": "For Students: Build Your Skills. Prepare for Your Future.\nFor Businesses: Your Vision. Our Technology.",
        "cards": ["Visit Us: https://helperimmerse.in"],
        "tts": "Whether you're building your career or building your business, your next step starts here. Learn new skills. Develop powerful solutions. Grow with confidence. Innovate without limits. HelperImmerse. Let's build the future together. Visit helperimmerse.in today.",
        "pause_after": 1.2,
    },
]

# Verify strict NO-PRICE & NO-FAKE-GUARANTEE guardrails
FORBIDDEN = [
    "₹", "$", "rupee", "rupees", "inr", "discount", "offer", "guaranteed job",
    "100% placement", "job guarantee", "15000", "20000", "25000", "30000", "10000",
]
for b in BEATS:
    blob = " ".join([b["headline"], b["sub"], b["tts"], " ".join(b["cards"])]).lower()
    for bad in FORBIDDEN:
        if bad in blob:
            raise ValueError(f"Forbidden term '{bad}' found in beat {b['id']}")


def mp3_to_pcm_stereo_44k(mp3_path: str, tempo: float = 1.0) -> np.ndarray:
    cmd = [FFMPEG, "-y", "-i", mp3_path]
    if abs(tempo - 1.0) > 0.005:
        cmd.extend(["-filter:a", f"atempo={tempo:.4f}"])
    cmd.extend(["-f", "s16le", "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "2", "-"])
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True)
    return np.frombuffer(proc.stdout, dtype=np.int16).reshape(-1, 2)


async def synth_beat(beat, out_path):
    for attempt in range(5):
        try:
            await edge_tts.Communicate(beat["tts"], beat["voice"], rate="+6%").save(out_path)
            if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
                return
        except Exception as e:
            print(f"Retry {attempt+1} for {beat['id']}: {e}")
            await asyncio.sleep(1.0 * (attempt + 1))
    raise RuntimeError(f"TTS failed on {beat['id']}")


async def main():
    SR = 44100
    TARGET_DURATION = 180.0
    intro_dur = 2.0
    outro_pad_dur = 2.0

    raw_durations = []
    for beat in BEATS:
        mp3_path = os.path.join(AUDIO_DIR, f"{beat['id']}.mp3")
        await synth_beat(beat, mp3_path)
        await asyncio.sleep(0.15)
        pcm = mp3_to_pcm_stereo_44k(mp3_path, tempo=1.0)
        raw_durations.append(len(pcm) / SR)

    total_pause = intro_dur + outro_pad_dur + sum(b["pause_after"] for b in BEATS)
    total_speech_raw = sum(raw_durations)
    raw_total = total_pause + total_speech_raw
    # Fit speech tempo smoothly to hit exact 180.00s (03:00)!
    target_speech = TARGET_DURATION - total_pause
    tempo = max(0.86, min(1.16, total_speech_raw / target_speech))
    print(f"Raw total={raw_total:.2f}s (speech={total_speech_raw:.2f}s) -> applying subtle speech tempo={tempo:.4f} to hit 180.0s")

    chunks = [np.zeros((int(intro_dur * SR), 2), dtype=np.float32)]
    timeline = []
    cur_time = intro_dur

    for beat in BEATS:
        mp3_path = os.path.join(AUDIO_DIR, f"{beat['id']}.mp3")
        pcm = mp3_to_pcm_stereo_44k(mp3_path, tempo=tempo).astype(np.float32) / 32768.0
        speech_dur = len(pcm) / SR
        pause_arr = np.zeros((int(beat["pause_after"] * SR), 2), dtype=np.float32)
        total_beat_dur = speech_dur + beat["pause_after"]

        meta_b = {
            **beat,
            "start": round(cur_time, 3),
            "speech_end": round(cur_time + speech_dur, 3),
            "end": round(cur_time + total_beat_dur, 3),
            "duration": round(total_beat_dur, 3),
        }
        del meta_b["tts"]
        timeline.append(meta_b)
        chunks.append(pcm)
        chunks.append(pause_arr)
        cur_time += total_beat_dur
        print(f"Beat {beat['id']} ({beat['voice'].split('-')[2]}): {speech_dur:.2f}s (+{beat['pause_after']}s)")

    # Trim or pad final hold to exact 180.00s
    remaining = max(0.5, TARGET_DURATION - cur_time)
    chunks.append(np.zeros((int(remaining * SR), 2), dtype=np.float32))
    cur_time += remaining

    voice_full = np.concatenate(chunks, axis=0)
    # Trim exact sample length = 180 * SR if off by 10ms
    exact_samples = int(TARGET_DURATION * SR)
    if len(voice_full) > exact_samples:
        voice_full = voice_full[:exact_samples]
    elif len(voice_full) < exact_samples:
        pad = np.zeros((exact_samples - len(voice_full), 2), dtype=np.float32)
        voice_full = np.concatenate([voice_full, pad], axis=0)
    timeline[-1]["end"] = TARGET_DURATION

    # Progressive cinematic chord bed (Cm9 -> Abmaj7 -> Eb -> Bb)
    t = np.linspace(0.0, TARGET_DURATION, exact_samples, endpoint=False)
    chords = [
        (130.81, 196.00, 233.08, 293.66, 392.00),
        (103.83, 155.56, 196.00, 246.94, 311.13),
        (155.56, 233.08, 293.66, 392.00, 466.16),
        (116.54, 174.61, 233.08, 293.66, 349.23),
    ]
    bar_len = 6.0
    pad_mono = np.zeros(exact_samples, dtype=np.float32)
    for ci in range(int(np.ceil(TARGET_DURATION / bar_len))):
        s0 = int(ci * bar_len * SR)
        s1 = min(exact_samples, int((ci + 1) * bar_len * SR))
        if s0 >= exact_samples:
            break
        lt = np.linspace(0.0, (s1 - s0) / SR, s1 - s0, endpoint=False)
        env = np.sin(np.pi * np.clip(lt / ((s1 - s0) / SR), 0, 1)) ** 0.45
        freqs = chords[ci % len(chords)]
        sig = sum((1.0 / (k + 1.25)) * np.sin(2.0 * np.pi * f * lt) for k, f in enumerate(freqs))
        # Subtle progressive intensity build from 0.72 -> 1.0 across the 3-min arc
        build = 0.72 + 0.28 * ((s0 + s1) * 0.5 / exact_samples)
        pad_mono[s0:s1] = (sig / 2.2) * env * build

    pad_l = pad_mono * (0.94 + 0.06 * np.sin(2.0 * np.pi * 0.16 * t))
    pad_r = pad_mono * (0.94 + 0.06 * np.cos(2.0 * np.pi * 0.16 * t))
    pad_stereo = np.stack([pad_l, pad_r], axis=1)

    speech_abs = np.abs(voice_full).mean(axis=1)
    win = int(0.22 * SR)
    speech_env = np.convolve(speech_abs, np.ones(win, dtype=np.float32) / win, mode="same")
    duck = np.where(speech_env > 0.014, 0.08, 0.19)[:, None]
    fade_in = np.clip(t / 1.2, 0.0, 1.0)[:, None]
    fade_out = np.clip((TARGET_DURATION - t) / 2.0, 0.0, 1.0)[:, None]

    mix = np.clip(voice_full * 0.94 + pad_stereo * duck * fade_in * fade_out, -0.98, 0.98)
    mix_int16 = (mix * 32767.0).astype(np.int16)

    wav_path = os.path.join(AUDIO_DIR, "vertical_master_mix.wav")
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(mix_int16.tobytes())

    meta = {
        "total_duration": TARGET_DURATION,
        "intro_end": intro_dur,
        "beats": timeline,
        "wav_path": wav_path,
    }
    meta_path = os.path.join(BASE_DIR, "tmp", "timeline.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"EXACT_VERTICAL_AUDIO_DURATION={TARGET_DURATION:.2f}s (03:00)")


asyncio.run(main())
