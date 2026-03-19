from google import genai

# ==========================================
# 🛑 PASTE YOUR DEFAULT GEMINI API KEY HERE
# ==========================================
GEMINI_API_KEY = "AIzaSyCLH4tsmsPD3olMqm7sOlL0Yg6tgjX0jUs"

print("🔍 Pinging Google Cloud to fetch your available AI models...\n")

try:
    # Initialize the modern client
    client = genai.Client(api_key=GEMINI_API_KEY)

    print(f"{'MODEL NAME (Use this in code)':<40} | {'DISPLAY NAME'}")
    print("-" * 80)
    
    # Fetch all models attached to your API key
    models = client.models.list()
    
    available_count = 0
    for model in models:
        # We only care about models that can generate text/chat (generateContent)
        if 'generateContent' in model.supported_actions:
            # Clean up the name (sometimes it returns 'models/gemini-1.5-flash', we just want the base name)
            clean_name = model.name.replace("models/", "")
            print(f"{clean_name:<40} | {model.display_name}")
            available_count += 1
            
    print("-" * 80)
    print(f"✅ Found {available_count} models that support Chat/Text generation.")

except Exception as e:
    print(f"⚠️ API Error: {e}")