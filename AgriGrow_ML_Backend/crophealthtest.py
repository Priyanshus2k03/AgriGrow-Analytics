import joblib
import os

print("=" * 60)
print("CROP HEALTH MODEL INSPECTOR")
print("=" * 60)

# The exact paths you provided
prep_path = 'crop_health/models/preprocessor.pkl'
model_path = 'crop_health/models/crop_health_rf_model.pkl'

# 1. Load Preprocessor
try:
    prep = joblib.load(prep_path)
    print(f"✓ Loaded Preprocessor: {prep_path}")
except FileNotFoundError:
    print(f"❌ ERROR: Preprocessor not found at {prep_path}")
    print(f"Current terminal directory is: {os.getcwd()}")
    exit()

# 2. Load Model
try:
    model = joblib.load(model_path)
    print(f"✓ Loaded Model: {model_path}")
except FileNotFoundError:
    print(f"❌ ERROR: Model not found at {model_path}")
    exit()

# 3. Extract Preprocessor Details
print("\n=== PREPROCESSOR DETAILS ===")
if hasattr(prep, 'transformers_'):
    for name, transformer, cols in prep.transformers_:
        print(f"  '{name}' → columns: {cols}")

# 4. Extract Model Details
print("\n=== MODEL DETAILS ===")
print(f"Type: {type(model)}")
if hasattr(model, 'n_features_in_'):
    print(f"  Expects {model.n_features_in_} features after preprocessing")
if hasattr(model, 'feature_names_in_'):
    print(f"  Feature names seen by model: {list(model.feature_names_in_)}")
if hasattr(model, 'classes_'):
    print(f"  Output classes: {model.classes_}")