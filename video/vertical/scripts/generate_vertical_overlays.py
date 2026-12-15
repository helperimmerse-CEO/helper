import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video\vertical"
TIMELINE_PATH = os.path.join(BASE_DIR, "tmp", "timeline.json")
OV_HTML_DIR = os.path.join(BASE_DIR, "tmp", "overlays_html")
OV_PNG_DIR = os.path.join(BASE_DIR, "tmp", "overlays_png")
os.makedirs(OV_HTML_DIR, exist_ok=True)
os.makedirs(OV_PNG_DIR, exist_ok=True)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

ACCENTS = {
    "blue": ("#3b82f6", "#93c5fd", "rgba(59, 130, 246, 0.22)", "rgba(96, 165, 250, 0.48)"),
    "cyan": ("#06b6d4", "#67e8f9", "rgba(6, 182, 212, 0.22)", "rgba(34, 211, 238, 0.48)"),
    "violet": ("#8b5cf6", "#c4b5fd", "rgba(139, 92, 246, 0.22)", "rgba(167, 139, 250, 0.48)"),
    "emerald": ("#10b981", "#6ee7b7", "rgba(16, 185, 129, 0.22)", "rgba(52, 211, 153, 0.48)"),
}


def build_html(b: dict, is_intro: bool = False, is_outro: bool = False):
    c_main, c_light, c_bg, c_border = ACCENTS.get(b.get("accent", "blue"), ACCENTS["blue"])

    if is_intro:
        inner = """
        <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:64px; background:radial-gradient(circle at 50% 42%, rgba(37,99,235,0.22), rgba(6,9,20,0.88) 70%);">
          <div style="width:92px; height:92px; border-radius:26px; background:linear-gradient(135deg,#2563eb,#7c3aed); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:52px; box-shadow:0 20px 60px rgba(37,99,235,0.45); margin-bottom:32px;">H</div>
          <div style="padding:10px 24px; border-radius:999px; background:rgba(59,130,246,0.16); border:1px solid rgba(96,165,250,0.45); color:#93c5fd; font-size:18px; font-weight:700; letter-spacing:0.16em; margin-bottom:24px;">
            HELPERIMMERSE
          </div>
          <div style="font-size:64px; font-weight:800; line-height:1.12; letter-spacing:-0.03em; color:#ffffff; margin-bottom:22px;">
            The Future Starts<br/><span style="color:#60a5fa;">With One Step.</span>
          </div>
          <div style="font-size:24px; color:#cbd5e1; font-weight:600; letter-spacing:0.06em;">
            LEARN &bull; DEVELOP &bull; GROW &bull; INNOVATE
          </div>
        </div>
        """
    elif is_outro:
        inner = """
        <!-- Top Brand Chrome -->
        <div style="position:absolute; top:56px; left:48px; right:48px; display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px; padding:12px 22px; border-radius:16px; background:rgba(6,9,20,0.78); border:1px solid rgba(148,163,184,0.25);">
            <div style="width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,#2563eb,#7c3aed); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:20px;">H</div>
            <span style="color:#fff; font-weight:800; font-size:20px;">HELPERIMMERSE</span>
          </div>
          <div style="padding:12px 22px; border-radius:999px; background:rgba(6,9,20,0.8); border:1px solid rgba(96,165,250,0.45); color:#93c5fd; font-size:16px; font-weight:700; letter-spacing:0.1em;">
            START TODAY
          </div>
        </div>

        <!-- Exact Required Brand Finale Lockup Card -->
        <div style="position:absolute; left:48px; right:48px; bottom:96px; padding:42px 38px; border-radius:28px; background:linear-gradient(155deg, rgba(6,9,20,0.92), rgba(15,23,42,0.88)); border:1.5px solid rgba(96,165,250,0.5); box-shadow:0 32px 80px rgba(0,0,0,0.8); text-align:center;">
          <div style="display:inline-flex; align-items:center; gap:14px; margin-bottom:20px;">
            <div style="width:52px; height:52px; border-radius:14px; background:linear-gradient(135deg,#2563eb,#7c3aed); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:28px;">H</div>
            <span style="font-size:38px; font-weight:800; letter-spacing:-0.02em; color:#ffffff;">HELPERIMMERSE</span>
          </div>

          <div style="font-size:26px; font-weight:800; letter-spacing:0.08em; color:#38bdf8; margin-bottom:24px;">
            LEARN. DEVELOP. GROW. INNOVATE.
          </div>

          <div style="display:grid; gap:14px; margin-bottom:24px; text-align:left;">
            <div style="padding:18px 22px; border-radius:16px; background:rgba(16,185,129,0.12); border:1px solid rgba(52,211,153,0.35);">
              <div style="font-size:15px; font-weight:800; color:#6ee7b7; letter-spacing:0.08em; margin-bottom:4px;">FOR STUDENTS</div>
              <div style="font-size:23px; font-weight:700; color:#ffffff;">Build Your Skills. Prepare for Your Future.</div>
            </div>
            <div style="padding:18px 22px; border-radius:16px; background:rgba(59,130,246,0.14); border:1px solid rgba(96,165,250,0.38);">
              <div style="font-size:15px; font-weight:800; color:#93c5fd; letter-spacing:0.08em; margin-bottom:4px;">FOR BUSINESSES</div>
              <div style="font-size:23px; font-weight:700; color:#ffffff;">Your Vision. Our Technology.</div>
            </div>
          </div>

          <div style="font-size:20px; font-weight:800; letter-spacing:0.12em; color:#c4b5fd; margin-bottom:20px;">
            ONE PLATFORM. MULTIPLE POSSIBILITIES.
          </div>

          <div style="padding:18px 28px; border-radius:16px; background:linear-gradient(135deg, #2563eb, #4f46e5); color:#ffffff; font-size:26px; font-weight:800; letter-spacing:0.02em; box-shadow:0 12px 32px rgba(37,99,235,0.45);">
            VISIT US: https://helperimmerse.in
          </div>
        </div>
        """
    else:
        cards_html = "".join(
            f'<div style="padding:12px 20px; border-radius:999px; background:{c_bg}; border:1.5px solid {c_border}; color:#f8fafc; font-size:20px; font-weight:700;">{c}</div>'
            for c in b["cards"]
        )
        sub_html = b["sub"].replace("\n", "<br/>")
        inner = f"""
        <!-- Top Brand & Scene Chrome -->
        <div style="position:absolute; top:56px; left:48px; right:48px; display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px; padding:12px 22px; border-radius:16px; background:rgba(6,9,20,0.78); border:1px solid rgba(148,163,184,0.25);">
            <div style="width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,#2563eb,#7c3aed); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:20px;">H</div>
            <span style="color:#fff; font-weight:700; font-size:20px;">HelperImmerse</span>
          </div>
          <div style="padding:12px 20px; border-radius:999px; background:rgba(6,9,20,0.8); border:1.5px solid {c_border}; color:{c_light}; font-size:16px; font-weight:800; letter-spacing:0.09em;">
            {b['scene']}
          </div>
        </div>

        <!-- Mobile-Readable Lower Story Glass Card (clean safe margins above bottom waveform) -->
        <div style="position:absolute; left:48px; right:48px; bottom:180px; padding:34px 34px; border-radius:26px; background:linear-gradient(155deg, rgba(6,9,20,0.90), rgba(15,23,42,0.84)); border:1.5px solid {c_border}; box-shadow:0 28px 70px rgba(0,0,0,0.75);">
          <div style="display:inline-block; padding:8px 18px; border-radius:999px; background:{c_bg}; border:1.5px solid {c_border}; color:{c_light}; font-size:17px; font-weight:800; letter-spacing:0.1em; margin-bottom:16px;">
            {b['badge']}
          </div>
          <div style="font-size:42px; line-height:1.15; font-weight:800; letter-spacing:-0.02em; color:#ffffff; margin-bottom:14px;">
            {b['headline']}
          </div>
          <div style="font-size:23px; line-height:1.4; color:#cbd5e1; font-weight:500; margin-bottom:22px;">
            {sub_html}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:12px;">
            {cards_html}
          </div>
        </div>

        <!-- Always Visible Website Strip Above Bottom Waveform -->
        <div style="position:absolute; left:48px; right:260px; bottom:74px; padding:14px 22px; border-radius:16px; background:rgba(6,9,20,0.82); border:1px solid rgba(148,163,184,0.22); display:flex; align-items:center; justify-content:space-between;">
          <span style="color:#93c5fd; font-size:20px; font-weight:800; letter-spacing:0.02em;">helperimmerse.in</span>
          <span style="color:#94a3b8; font-size:16px; font-weight:600;">Visit for Details &amp; Custom Scoping</span>
        </div>
        """

    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  * {{ box-sizing:border-box; margin:0; padding:0; }}
  html, body {{
    width:1080px; height:1920px;
    background: transparent !important;
    font-family:'Segoe UI',system-ui,sans-serif;
    overflow:hidden;
  }}
</style>
</head>
<body>
  <div style="position:relative; width:1080px; height:1920px;">
    {inner}
  </div>
</body>
</html>"""


def render_one(task):
    item_id, html = task
    html_path = os.path.join(OV_HTML_DIR, f"{item_id}.html")
    png_path = os.path.join(OV_PNG_DIR, f"{item_id}.png")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html)
    uri = "file:///" + html_path.replace("\\", "/")
    cmd = [
        CHROME,
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--default-background-color=00000000",
        "--window-size=1080,1920",
        f"--screenshot={png_path}",
        uri,
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return item_id


def main():
    with open(TIMELINE_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    tasks = [("intro", build_html({}, is_intro=True))]
    beats = meta["beats"]
    for i, b in enumerate(beats):
        tasks.append((b["id"], build_html(b, is_outro=(i == len(beats) - 1))))

    with ThreadPoolExecutor(max_workers=4) as ex:
        done = list(ex.map(render_one, tasks))
    print(f"Rendered {len(done)} transparent 1080x1920 overlays into {OV_PNG_DIR}")


if __name__ == "__main__":
    main()
