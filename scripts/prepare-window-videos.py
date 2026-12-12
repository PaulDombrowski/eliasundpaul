"""Trim screen recordings and encode silent ping-pong window loops.

Requires imageio-ffmpeg. Original recordings are kept in exports/video-sources.
"""
from pathlib import Path
import re
import subprocess
import imageio_ffmpeg

root = Path(__file__).resolve().parents[1]
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
sources = root / 'exports/video-sources'
sources.mkdir(parents=True, exist_ok=True)
recordings = ['Bildschirmaufnahme 2026-12-12 um 08.34.27.mov',
              'Bildschirmaufnahme 2026-12-12 um 08.51.07.mov',
              'Bildschirmaufnahme 2026-12-12 um 08.51.50.mov']
for index, name in enumerate(recordings, start=2):
    source = sources / name
    upload = root / 'public' / name
    if upload.exists() and not source.exists():
        upload.rename(source)
    info = subprocess.run([ffmpeg, '-i', str(source), '-vf',
                           'blackdetect=d=0.02:pic_th=0.85:pix_th=0.12',
                           '-an', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
    match = re.search(r'Duration: (\d+):(\d+):([\d.]+)', info)
    duration = int(match[1]) * 3600 + int(match[2]) * 60 + float(match[3])
    start, end = 0.12, duration - 0.12
    for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', info):
        a, b = float(a), float(b)
        if a < 0.05:
            start = b + 0.12
        if b >= duration - 0.05:
            end = a - 0.12
    assert end > start, 'No usable video remains after trimming'
    video = root / f'public/window-{index}.mp4'
    poster = root / f'public/window-{index}-poster.jpg'
    filters = (f'[0:v]trim=start={start}:end={end},setpts=PTS-STARTPTS,'
               'fps=30,scale=-2:1080,split=2[f][b];'
               '[b]reverse,trim=start_frame=1,reverse,trim=start_frame=1,reverse,setpts=PTS-STARTPTS[r];'
               '[f][r]concat=n=2:v=1:a=0[v]')
    subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', str(source),
                    '-filter_complex', filters, '-map', '[v]', '-an',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '22',
                    '-profile:v', 'main', '-level', '3.1', '-pix_fmt', 'yuv420p',
                    '-r', '30', '-fps_mode', 'cfr', '-movflags', '+faststart', str(video)], check=True)
    subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', str(video),
                    '-frames:v', '1', '-q:v', '3', str(poster)], check=True)
    print(f'{video.name}: {video.stat().st_size:,} bytes; usable source {start:.2f}–{end:.2f} s', flush=True)
