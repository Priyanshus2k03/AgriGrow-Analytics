from google import genai
import os
from dotenv import load_dotenv

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=GEMINI_API_KEY)
try:
    print("Listing models...")
    for model in client.models.list():
        methods = getattr(model, 'supported_generation_methods', [])
        if 'generateContent' in methods:
            print(f"- {model.name}")
except Exception as e:
    print(f"Error listing models: {e}")
