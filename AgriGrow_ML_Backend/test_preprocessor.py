import joblib
import os

BASE_DIR = os.path.dirname(__file__)

# Load preprocessor
health_preprocessor = joblib.load(os.path.join(BASE_DIR, 'crop_health', 'models', 'preprocessor.pkl'))

print("Preprocessor type:", type(health_preprocessor))
print("Preprocessor attributes:", dir(health_preprocessor))

if hasattr(health_preprocessor, 'get_feature_names_out'):
    try:
        feature_names = health_preprocessor.get_feature_names_out()
        print("Expected feature names:", feature_names)
    except Exception as e:
        print("Error getting features:", e)

if hasattr(health_preprocessor, 'transformers_'):
    print("\nTransformers in pipeline:")
    for name, transformer, features in health_preprocessor.transformers_:
        print(f"  {name}: features={features}")

if hasattr(health_preprocessor, 'n_features_in_'):
    print("Number of input features:", health_preprocessor.n_features_in_)

if hasattr(health_preprocessor, 'feature_names_in_'):
    print("Feature names in:", health_preprocessor.feature_names_in_)
