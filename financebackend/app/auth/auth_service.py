from datetime import datetime, timedelta
from jose import jwt
import os
 
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "123")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", 60))
 
 
def hash_password(password: str) -> str:
    return password
 
 
def verify_password(password: str, hashed: str) -> bool:
    return password == hashed
 
 
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)