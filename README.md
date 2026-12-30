# Blooming Flower Bouquet

## Lihat animasinya
Klik dua kali `index.html` (Chrome/Edge).

## Buat video MP4
Butuh Python 3 dan FFmpeg (`winget install Gyan.FFmpeg`, lalu buka terminal baru).

    pip install -r requirements.txt
    python -m playwright install chromium
    python render.py

## Isi file
| File | Fungsi |
|---|---|
| index.html | Judul, bingkai, panel editor |
| scene.js | Animasi 3D: kupu-kupu, pembungkus, bunga, kamera |
| music.py | Membuat musik latar |
| render.py | Merekam menjadi MP4 |
| three.min.js | Library Three.js r149 (lisensi MIT) |
