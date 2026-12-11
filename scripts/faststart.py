"""Move this video's MP4 metadata ahead of media for progressive playback."""
from pathlib import Path
import struct

source = Path('public/video-0-4_5s-vorwaerts-rueckwaerts.mp4')
data = source.read_bytes()

def boxes(buf, start=0, end=None):
    end = len(buf) if end is None else end
    while start < end:
        size, kind = struct.unpack_from('>I4s', buf, start)
        header = 8
        if size == 1:
            size = struct.unpack_from('>Q', buf, start + 8)[0]
            header = 16
        if size < header or start + size > end:
            raise ValueError('Invalid MP4 box')
        yield start, size, kind, header
        start += size

parts = list(boxes(data))
moov_start, moov_size, _, _ = next(p for p in parts if p[2] == b'moov')
media_start = next(p[0] for p in parts if p[2] == b'mdat')
assert moov_start > media_start
metadata = bytearray(data[moov_start:moov_start + moov_size])

def relocate(start, end):
    for pos, size, kind, header in boxes(metadata, start, end):
        if kind in (b'moov', b'trak', b'mdia', b'minf', b'stbl'):
            relocate(pos + header, pos + size)
        elif kind in (b'stco', b'co64'):
            count = struct.unpack_from('>I', metadata, pos + header + 4)[0]
            fmt, width = ('>I', 4) if kind == b'stco' else ('>Q', 8)
            for i in range(count):
                offset = pos + header + 8 + i * width
                old = struct.unpack_from(fmt, metadata, offset)[0]
                assert media_start <= old < moov_start
                struct.pack_into(fmt, metadata, offset, old + moov_size)

relocate(0, len(metadata))
output = data[:media_start] + metadata + data[media_start:moov_start] + data[moov_start + moov_size:]
assert len(output) == len(data)
Path('public/hero-autoplay.mp4').write_bytes(output)
