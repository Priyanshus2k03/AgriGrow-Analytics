import joblib
import pandas as pd

# Load Crop Label Encoder
encoder = joblib.load('crop_recommendation/crop_label_encoder.pkl')
print("--- CROP RECOMMENDATION CLASSES ---")
print(list(encoder.classes_))

# Load Yield Preprocessor
yield_preprocessor = joblib.load('yield_prediction/yield_preprocessor.pkl')
print("\n--- YIELD PREDICTION CLASSES ---")
# The categorical columns for yield prediction are 'Crop', 'Season', 'State'
categorical_transformer = yield_preprocessor.named_transformers_['cat']
cat_categories = categorical_transformer.categories_
print("Yield Crop Categories:", list(cat_categories[0]))
print("Yield Season Categories:", list(cat_categories[1]))
print("Yield State Categories:", list(cat_categories[2]))
