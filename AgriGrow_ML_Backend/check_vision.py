import os
import tensorflow as tf
from tensorflow.keras.models import load_model # type: ignore
import warnings
warnings.filterwarnings('ignore')

# The exact path to your vision model
model_path = os.path.join('disease_detection', 'models', 'disease_cnn_model.h5')

try:
    print("Loading Vision Model...")
    model = load_model(model_path)
    
    # Extract the exact input shape the model requires
    input_shape = model.input_shape
    print(f"\n✅ SUCCESS! The model expects this exact shape: {input_shape}")
    
    # input_shape usually looks like (None, 224, 224, 3) or (None, 128, 128, 3)
    if input_shape[1] == 224:
        print("Conclusion: Your main.py MUST use image.resize((224, 224))")
    elif input_shape[1] == 128:
        print("Conclusion: Your main.py MUST use image.resize((128, 128))")
    else:
        print(f"Conclusion: Update your main.py to image.resize(({input_shape[1]}, {input_shape[2]}))")
        
except Exception as e:
    print(f"❌ Error loading model: {e}")