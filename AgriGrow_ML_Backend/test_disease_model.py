import os
import json
import numpy as np
from PIL import Image
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array

BASE_DIR = os.path.dirname(__file__)

# Load model
print("[*] Loading disease detection model...")
vision_model = load_model(os.path.join(BASE_DIR, 'disease_detection', 'models', 'disease_cnn_model.h5'))
print(f"[OK] Model loaded. Input shape: {vision_model.input_shape}")

# Load classes
with open(os.path.join(BASE_DIR, 'disease_detection', 'disease_classes.json'), 'r') as f:
    vision_classes = json.load(f)
print(f"[OK] Loaded {len(vision_classes)} disease classes")
print(f"     Classes: {vision_classes[:5]}...")

# Get model input size
model_input_shape = vision_model.input_shape
if isinstance(model_input_shape, tuple) and len(model_input_shape) >= 4:
    target_size = (model_input_shape[1], model_input_shape[2])
else:
    target_size = (224, 224)

print(f"[OK] Target image size: {target_size}")

# Test with a random tensor
print("\n[TEST] Random tensor input:")
test_input = np.random.randn(1, target_size[0], target_size[1], 3).astype(np.float32)
test_predictions = vision_model.predict(test_input, verbose=0)
print(f"     Predictions shape: {test_predictions.shape}")
print(f"     Min/Max: {np.min(test_predictions):.6f} / {np.max(test_predictions):.6f}")
print(f"     Mean: {np.mean(test_predictions):.6f}")
print(f"     Top 3 indices: {np.argsort(test_predictions[0])[-3:][::-1]}")
print(f"     Top 3 classes: {[vision_classes[i] for i in np.argsort(test_predictions[0])[-3:][::-1]]}")

# Test with a real image if it exists
test_image_path = os.path.join(BASE_DIR, 'disease_detection', 'test_upload.py')
if os.path.exists(test_image_path):
    print(f"\n[INFO] Found test script but need an actual image file (.jpg,.png)")
    print(f"       Place a test leaf image in disease_detection/test_image.jpg")
else:
    print(f"\n[INFO] No test images found in disease_detection/")
