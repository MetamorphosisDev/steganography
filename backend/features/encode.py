
from io import BytesIO

import numpy as np
from PIL import Image


def encode(image: Image.Image, encrypted_data: bytes) -> BytesIO:
    pixels = np.array(image.convert("RGB"), dtype=np.uint8)

    payload = len(encrypted_data).to_bytes(4, "big") + encrypted_data
    bits = np.unpackbits(np.frombuffer(payload, dtype=np.uint8))

    available_bits = pixels.size

    if len(bits) > available_bits:
        raise ValueError("Message is too large for this image")

    flat_pixels = pixels.reshape(-1)
    flat_pixels[:len(bits)] = (
        (flat_pixels[:len(bits)] & 254) | bits
    )

    result = Image.fromarray(pixels)

    output = BytesIO()
    result.save(output, format="PNG")
    output.seek(0)

    return output
