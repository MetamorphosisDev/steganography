from cryptography.fernet import Fernet, InvalidToken

import base64
import hashlib

def generate_key(password: str) -> bytes:
  key = hashlib.sha256(password.encode()).digest()