from PIL import Image
import numpy as np


def decode(image: Image.Image) -> dict:
    if image.mode != "RGB":
        image = image.convert("RGB")

    pixels = np.array(image)

    marker = int(pixels[0, 0, 0]) & 1

    return {
        "success": True,
        "marker": marker,
        "message": "LSB demonstration inspected successfully."
    }