"""Convert the hero loop to animated WebP (Pillow and imageio-ffmpeg required)."""
from pathlib import Path
import subprocess
import imageio_ffmpeg
from PIL import Image

root = Path(__file__).resolve().parents[1]
output = root / 'public/hero-loop.webp'
subprocess.run([
    imageio_ffmpeg.get_ffmpeg_exe(), '-y',
    '-i', str(root / 'public/hero-autoplay.mp4'),
    '-vf', 'fps=20,scale=720:-2', '-an', '-c:v', 'libwebp_anim',
    '-quality', '78', '-compression_level', '5', '-loop', '0', str(output),
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
with Image.open(output) as animation:
    assert animation.is_animated and animation.n_frames > 100
    assert animation.info['loop'] == 0
    animation.seek(0)
    first = animation.convert('RGB').tobytes()
    animation.seek(30)
    assert animation.convert('RGB').tobytes() != first
    print(f'{output.name}: {animation.size}, {animation.n_frames} frames, {output.stat().st_size:,} bytes')
