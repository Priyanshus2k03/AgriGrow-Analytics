import pandas as pd
df = pd.read_csv('data/raw/agriculture_dataset.csv')
features = ['Field_Boundaries', 'Elevation_Data', 'Canopy_Coverage', 'NDVI', 'SAVI', 'Chlorophyll_Content', 'Leaf_Area_Index', 'Crop_Stress_Indicator', 'Temperature', 'Humidity', 'Rainfall', 'Wind_Speed', 'Soil_Moisture', 'Soil_pH', 'Organic_Matter', 'Pest_Hotspots', 'Weed_Coverage', 'Pest_Damage', 'Crop_Growth_Stage', 'Expected_Yield', 'Water_Flow', 'Drainage_Features']
print('--- Dataset Ranges ---')
for f in features:
    print(f'{f}: min={df[f].min()}, max={df[f].max()}, mean={df[f].mean():.2f}')

