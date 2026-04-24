import os
from dotenv import load_dotenv
import httpx
from groq import Groq
 
load_dotenv()
 
# Create httpx client with SSL disabled
http_client = httpx.Client(verify=False)
 
# Pass custom client into Groq constructor
client = Groq(
    api_key=os.getenv("GROQ_API_KEY"),
    http_client=http_client
)
 
def ai_text(prompt: str):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}]
    )
    return response.choices[0].message.content