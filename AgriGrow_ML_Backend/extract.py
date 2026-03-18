import joblib
import pandas as pd
import numpy as np
preprocessor = joblib.load('artifacts/preprocessor.pkl')
model = joblib.load('models/final/crop_health_rf_model.pkl')
print('Classes:', model.classes_)
if hasattr(model, 'feature_importances_'):
    features = preprocessor.get_feature_names_out()
    importances = model.feature_importances_
    sorted_idx = np.argsort(importances)[::-1]
    print('Top 15 features:')
    for i in range(min(15, len(sorted_idx))):
        print(f'{features[sorted_idx[i]]}: {importances[sorted_idx[i]]}')

