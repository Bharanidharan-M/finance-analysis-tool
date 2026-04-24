from pydantic import BaseModel, Field, validator
import re
 
class RegisterUser(BaseModel):
    username: str
    email: str
    password: str = Field(..., min_length=8, max_length=72)
    confirm_password: str
    role: str
 
    # Remove hidden characters BEFORE validation
    @validator("password", pre=True)
    def clean_password(cls, v):
        if isinstance(v, str):
            return v.replace("\r", "").replace("\n", "").replace("\t", "").strip()
        return v
 
    @validator("confirm_password", pre=True)
    def clean_confirm(cls, v):
        if isinstance(v, str):
            return v.replace("\r", "").replace("\n", "").replace("\t", "").strip()
        return v
 
    # Check password strength
    @validator("password")
    def validate_strength(cls, value):
        if not re.search(r"[A-Z]", value):
            raise ValueError("Password must contain at least one uppercase letter")
        if not re.search(r"[a-z]", value):
            raise ValueError("Password must contain at least one lowercase letter")
        if not re.search(r"[0-9]", value):
            raise ValueError("Password must contain at least one number")
        if not re.search(r"[@$!#%*?&]", value):
            raise ValueError("Password must contain at least one special character (@$!#%*?&)")
        return value
 
    # Confirm passwords match
    @validator("confirm_password")
    def passwords_match(cls, v, values):
        if "password" in values and v != values["password"]:
            raise ValueError("Passwords do not match")
        return v