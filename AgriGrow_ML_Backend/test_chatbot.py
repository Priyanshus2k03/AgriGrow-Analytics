from google import genai

# Make sure your ACTUAL API key is inside the quotes below
client = genai.Client(api_key="AIzaSyCDP2IkSZwOhOF9gQLoFUWX2p-YTmoPBJ8")

try:
    # Testing the connection with the new 2.5 flash model
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents="Hello! Are you connected to the AgriGrow backend?"
    )
    print("Success! The chatbot says:\n", response.text)
except Exception as e:
    print("Error connecting to the API:", e)