from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from io import BytesIO
import uuid

from features.encode import encode
from features.decode import decode
from utils.image_utils import load_image

# DESC
app = FastAPI(
  title="Steganography API",
  description="",
  version='1.0.0'
)

# CORS
app.add_middleware(
  CORSMiddleware,
  allow_origins=['*'],
  allow_credentials=True,
  allow_methods=['*'],
  allow_headers=['*']
)

@app.get('/')
def home() :
  return {
    "success" : True,
    "message" : "API is Running"
  }

@app.post("/api/encode")
async def encode_image(file: UploadFile = File(...)) :
  try:
    image_data = await file.read()
    image = load_image(image_data)

    output = BytesIO()
    encode(image).save(output, format="PNG")
    output.seek(0)

    filename = f"file_{uuid.uuid4().hex[:12]}.png"

    return StreamingResponse(
      output,
      media_type="image/png",
      headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
  except ValueError as error:
    raise HTTPException(
        status_code=400,
        detail=str(error)
    )


@app.post("/api/decode")
async def decode_image(file: UploadFile = File(...)):
    try:
        image_data = await file.read()
        image = load_image(image_data)

        result = decode(image)

        return {
            "success": True,
            "data": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
