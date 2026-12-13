from PIL import Image, UnidentifiedImageError
from io import BytesIO

ALLOWED_FORMATS = {
    "PNG",
    "JPEG",
    "JPG",
    "WEBP",
    "BMP",
    "TIFF",
}

MAX_IMG_SIZE = 10 * 1024 * 1024

def load_image(image_data: bytes) -> Image.Image:
  if not image_data:
    raise ValueError("Image cannot be empty")

  if len(image_data) > MAX_IMG_SIZE:
    raise ValueError("Image size exceeds the 10 MB limit")

  try:
    image = Image.open(BytesIO(image_data))

    if image.format not in ALLOWED_FORMATS:
      raise ValueError("Unsupported image format")

    image.load()
    result = image.convert('RGB')

    return result
  
  except UnidentifiedImageError:
     raise ValueError("Invalid image file.")