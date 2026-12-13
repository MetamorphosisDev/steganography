
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from features.encode import encode
from features.decode import decode
from features.encryption import encrypt_msg, decrypt_msg
from utils.image_utils import load_image, get_image_format

app = FastAPI(
    title="Steganography API",
    description="Image steganography with password encryption",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "success": True,
        "message": "Steganography API is running",
    }


@app.post("/api/encode")
async def encode_image(
    file: UploadFile = File(...),
    message: str = Form(...),
    password: str = Form(...),
):
    try:
        image_data = await file.read()

        if not message.strip():
            raise ValueError("Message cannot be empty")

        if not password:
            raise ValueError("Password cannot be empty")

        image = load_image(image_data)

        encrypted_message = encrypt_msg(message, password)

        output = encode(image, encrypted_message)

        return StreamingResponse(
            output,
            media_type="image/png",
            headers={
                "Content-Disposition": 'attachment; filename="encoded_image.png"'
            },
        )

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/api/decode")
async def decode_image(
    file: UploadFile = File(...),
    password: str = Form(...),
):
    try:
        image_data = await file.read()

        if not password:
            raise ValueError("Password cannot be empty")

        if get_image_format(image_data) != "PNG":
            raise ValueError("Encoded image must be PNG")

        image = load_image(image_data)

        encrypted_message = decode(image)

        message = decrypt_msg(encrypted_message, password)

        return {
            "success": True,
            "data": {
                "message": message,
            },
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
