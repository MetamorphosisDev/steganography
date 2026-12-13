from cryptography.fernet import Fernet, InvalidToken

import base64
import hashlib

# Key Generate
def generate_key(password: str) -> bytes:
  key = hashlib.sha256(password.encode()).digest()
  result =  base64.urlsafe_b64encode(key)
  return result

# Encrypt Message
def encrypt_msg(message: str, password: str) -> str :
  key = generate_key(password)
  ciph = Fernet(key)

  encrypt = ciph.encrypt(message.encode('utf-8'))
  result =  encrypt.decode("utf-8")

  return result

# Decrypt Message
def decrypt_msg(encrypt_message: str, password:str) -> str:
  key = generate_key(password)
  ciph = Fernet(key)

  try:
    decrypt = ciph.decrypt(encrypt_message.encode('utf-8'))
    result = decrypt.decode('utf-8')
    return result
  
  except InvalidToken:
    raise ValueError("Invalid Key or Corupted Message")

