"""Rekam index.html menjadi Blooming_Flower_Bouquet.mp4 (1080x1920, 30 fps)."""
import os
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
FPS, FRAMES = 30, 229
OUTPUT = "Blooming_Flower_Bouquet.mp4"


def film() -> None:
    encoder = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
         "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "video.tmp.mp4"],
        stdin=subprocess.PIPE,
    )
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 576, "height": 1024}, device_scale_factor=1.875)
        page.goto((ROOT / "index.html").as_uri() + "#film")
        page.evaluate("document.fonts.ready")
        for i in range(FRAMES):
            page.evaluate(f"render({i / FPS})")
            encoder.stdin.write(page.screenshot(type="jpeg", quality=92))
            print(f"\rframe {i + 1}/{FRAMES}", end="", flush=True)
        browser.close()
    encoder.stdin.close()
    if encoder.wait() != 0:
        raise SystemExit("ffmpeg gagal")


if __name__ == "__main__":
    film()
    subprocess.run(["python" if os.name == "nt" else "python3", "music.py"], check=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", "video.tmp.mp4", "-i", "music.wav",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", OUTPUT],
        check=True,
    )
    os.remove("video.tmp.mp4")
    print(f"\nSelesai: {OUTPUT}")
