
import numpy as np
from PIL import Image


def decode(image: Image.Image) -> bytes:
    pixels = np.array(image.convert("RGB"), dtype=np.uint8)
    bits = pixels.reshape(-1) & 1

    header_bits = bits[:32]

    if len(header_bits) < 32:
        raise ValueError("Invalid encoded image")

    header = np.packbits(header_bits).tobytes()
    payload_size = int.from_bytes(header, "big")

    if payload_size <= 0:
        raise ValueError("No message found in this image")

    total_bits = 32 + payload_size * 8

    if total_bits > len(bits):
        raise ValueError("Invalid or corrupted encoded image")

    payload_bits = bits[32:total_bits]
    return np.packbits(payload_bits).tobytes()
