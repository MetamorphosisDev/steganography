
import base64
import hashlib
import os

from cryptography.fernet import Fernet, InvalidToken


def generate_key(password: str, salt: bytes) -> bytes:
    if not password:
        raise ValueError("Password cannot be empty")

    key = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=2**14,
        r=8,
        p=1,
        dklen=32,
    )

    return base64.urlsafe_b64encode(key)


def encrypt_msg(message: str, password: str) -> bytes:
    if not message.strip():
        raise ValueError("Message cannot be empty")

    salt = os.urandom(16)
    key = generate_key(password, salt)

    encrypted = Fernet(key).encrypt(message.encode("utf-8"))

    return salt + encrypted


def decrypt_msg(encrypted_data: bytes, password: str) -> str:
    if len(encrypted_data) <= 16:
        raise ValueError("Invalid encrypted data")

    salt = encrypted_data[:16]
    token = encrypted_data[16:]

    key = generate_key(password, salt)

    try:
        decrypted = Fernet(key).decrypt(token)
        return decrypted.decode("utf-8")
    except (InvalidToken, UnicodeDecodeError):
        raise ValueError("Invalid password or corrupted message")
