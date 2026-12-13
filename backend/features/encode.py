from PIL import Image
import numpy as np


def encode_demo(image: Image.Image) -> Image.Image:
    if image.mode != "RGB":
        image = image.convert("RGB")

    pixels = np.array(image).copy()
    pixels[0, 0, 0] &= 0b11111110

    result = Image.fromarray(pixels, mode="RGB")

    return result