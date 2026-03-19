import os

base_dir = os.path.dirname(__file__)
print(f"\n🔍 Diagnosing from Base Directory: {base_dir}")

target_dir = os.path.join(base_dir, 'artifacts', 'recommender')
print(f"📂 Looking for folder at: {target_dir}")

if os.path.exists(target_dir):
    print("✅ 'recommender' folder found!")
    files = os.listdir(target_dir)
    print(f"📄 Files inside this folder: {files}\n")
else:
    print("❌ 'recommender' folder NOT FOUND at that path.\n")