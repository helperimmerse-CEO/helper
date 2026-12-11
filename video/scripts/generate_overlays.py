import json
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

BASE_DIR = r"c:\Users\Abhishek\Desktop\HelperImmerse\video"
TIMELINE_PATH = os.path.join(BASE_DIR, "tmp", "timeline.json")
OV_HTML_DIR = os.path.join(BASE_DIR, "tmp", "overlays_html")
OV_PNG_DIR = os.path.join(BASE_DIR, "tmp", "overlays_png")
os.makedirs(OV_HTML_DIR, exist_ok=True)
os.makedirs(OV_PNG_DIR, exist_ok=True)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

ACCENTS = {
    "blue": ("#3b82f6", "#93c5fd", "rgba(59, 130, 246, 0.22)", "rgba(96, 165, 250, 0.45)"),
    "cyan": ("#06b6d4", "#67e8f9", "rgba(6, 182, 212, 0.20)", "rgba(34, 211, 238, 0.45)"),
    "violet": ("#8b5cf6", "#c4b5fd", "rgba(139, 92, 246, 0.22)", "rgba(167, 139, 250, 0.45)"),
    "emerald": ("#10b981", "#6ee7b7", "rgba(16, 185, 129, 0.20)", "rgba(52, 211, 153, 0.45)"),
}


def build_html(item_id: str, act: str, badge: str, accent: str, headline_hi: str, sub_en: str, highlights: list, is_intro: bool = False, is_outro: bool = False):
    c_main, c_light, c_bg, c_border = ACCENTS.get(accent, ACCENTS["blue"])

    if is_intro:
        body_inner = f"""
        <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:60px;">
          <div style="display:inline-flex; align-items:center; gap:14px; padding:10px 22px; border-radius:999px; background:rgba(59,130,246,0.16); border:1px solid rgba(96,165,250,0.45); color:#93c5fd; font-size:14px; font-weight:700; letter-spacing:0.14em; margin-bottom:24px;">
            HELPERIMMERSE PRESENTS
          </div>
          <div style="font-size:66px; font-weight:800; letter-spacing:-0.03em; color:#ffffff; text-shadow:0 12px 48px rgba(0,0,0,0.85); margin-bottom:14px;">
            Helper<span style="color:#60a5fa;">Immerse</span>
          </div>
          <div style="font-family:'Nirmala UI',sans-serif; font-size:26px; font-weight:700; color:#cbd5e1; margin-bottom:10px;">
            टेक्नोलॉजी डिलीवरी और करियर एजुकेशन — एक साथ
          </div>
          <div style="font-size:16px; color:#94a3b8; letter-spacing:0.06em;">
            helperimmerse.in &bull; Handled by Laxmi Sharma
          </div>
        </div>
        """
    else:
        chips_html = "".join(
            f'<span style="display:inline-flex; align-items:center; gap:8px; padding:6px 13px; border-radius:999px; background:{c_bg}; border:1px solid {c_border}; color:#e2e8f0; font-size:12.5px; font-weight:600; backdrop-filter:blur(8px);"><span style="width:7px; height:7px; border-radius:50%; background:{c_light};"></span>{h}</span>'
            for h in highlights
        )
        cta_strip = ""
        if is_outro:
            cta_strip = """
            <div style="margin-top:12px; display:flex; gap:18px; align-items:center; font-size:14px; color:#bfdbfe; font-weight:700;">
              <span style="padding:7px 16px; border-radius:10px; background:rgba(37,99,235,0.85); color:#fff; border:1px solid rgba(147,197,253,0.5);">Visit: https://helperimmerse.in</span>
              <span style="color:#cbd5e1;">laxmi.helperimmerse@gmail.com</span>
              <span style="color:#94a3b8; font-weight:500;">Handled by Laxmi Sharma</span>
            </div>
            """
        body_inner = f"""
        <!-- Top Brand Bar -->
        <div style="position:absolute; top:26px; left:40px; right:40px; display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:11px; padding:7px 15px; border-radius:12px; background:rgba(6,9,20,0.72); border:1px solid rgba(148,163,184,0.22);">
            <div style="width:26px; height:26px; border-radius:7px; background:linear-gradient(135deg,#2563eb,#7c3aed); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:14px;">H</div>
            <span style="color:#f8fafc; font-weight:700; font-size:14px; letter-spacing:0.03em;">HelperImmerse</span>
            <span style="color:#64748b;">|</span>
            <span style="color:#93c5fd; font-size:12.5px; font-weight:600;">helperimmerse.in</span>
          </div>
          <div style="padding:7px 16px; border-radius:999px; background:rgba(6,9,20,0.74); border:1px solid {c_border}; color:{c_light}; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase;">
            {act}
          </div>
        </div>

        <!-- Lower Third Story Glass Panel (leaves center/top visual crisp) -->
        <div style="position:absolute; left:40px; right:190px; bottom:34px; padding:22px 26px; border-radius:18px; background:linear-gradient(135deg, rgba(6,9,20,0.88), rgba(15,23,42,0.82)); border:1px solid {c_border}; box-shadow:0 20px 50px rgba(0,0,0,0.65);">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
            <span style="padding:4px 11px; border-radius:999px; background:{c_bg}; border:1px solid {c_border}; color:{c_light}; font-size:11px; font-weight:700; letter-spacing:0.09em;">{badge}</span>
          </div>
          <div style="font-family:'Nirmala UI','Segoe UI',sans-serif; font-size:27px; line-height:1.28; font-weight:700; color:#ffffff; margin-bottom:6px;">
            {headline_hi}
          </div>
          <div style="font-size:14.5px; line-height:1.4; color:#cbd5e1; margin-bottom:14px;">
            {sub_en}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            {chips_html}
          </div>
          {cta_strip}
        </div>
        """

    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  * {{ box-sizing:border-box; margin:0; padding:0; }}
  html, body {{
    width:1280px; height:720px;
    background: transparent !important;
    font-family:'Segoe UI',system-ui,sans-serif;
    overflow:hidden;
  }}
</style>
</head>
<body>
  <div style="position:relative; width:1280px; height:720px;">
    {body_inner}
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
        "--window-size=1280,720",
        f"--screenshot={png_path}",
        uri,
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return item_id


def main():
    with open(TIMELINE_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    tasks = [("intro", build_html("intro", "", "", "blue", "", "", [], is_intro=True))]
    beats = meta["beats"]
    for i, b in enumerate(beats):
        tasks.append((
            b["id"],
            build_html(
                b["id"], b["act"], b["badge"], b["accent"],
                b["headline_hi"], b["sub_en"], b["highlights"],
                is_outro=(i == len(beats) - 1),
            ),
        ))

    with ThreadPoolExecutor(max_workers=4) as ex:
        done = list(ex.map(render_one, tasks))
    print(f"Rendered {len(done)} transparent 1280x720 Chrome overlays into {OV_PNG_DIR}")


if __name__ == "__main__":
    main()
