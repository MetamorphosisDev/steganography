
from io import BytesIO

from PIL import Image, UnidentifiedImageError


MAX_IMG_SIZE = 10 * 1024 * 1024
ALLOWED_FORMATS = {"PNG", "JPEG"}


def get_image_format(image_data: bytes) -> str:
    if not image_data:
        raise ValueError("Image cannot be empty")

    if len(image_data) > MAX_IMG_SIZE:
        raise ValueError("Image exceeds the 10 MB limit")

    try:
        with Image.open(BytesIO(image_data)) as image:
            image.verify()
            return image.format or ""
    except (UnidentifiedImageError, OSError):
        raise ValueError("Invalid image file")


def load_image(image_data: bytes) -> Image.Image:
    image_format = get_image_format(image_data)

    if image_format not in ALLOWED_FORMATS:
        raise ValueError("Only PNG and JPEG are supported")

    try:
        with Image.open(BytesIO(image_data)) as image:
            image.load()
            return image.convert("RGB")
    except (UnidentifiedImageError, OSError):
        raise ValueError("Invalid image file")
