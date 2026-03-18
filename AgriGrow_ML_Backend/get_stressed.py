import pandas as pd
import json

df = pd.read_csv('data/raw/agriculture_dataset.csv')
stressed_df = df[df['Crop_Health_Label'] == 0]
healthy_df = df[df['Crop_Health_Label'] == 1]

def get_payload(row):
    return {
        'Field_Boundaries': int(row['Field_Boundaries']),
        'Elevation_Data': float(row['Elevation_Data']),
        'Canopy_Coverage': float(row['Canopy_Coverage']),
        'NDVI': float(row['NDVI']),
        'SAVI': float(row['SAVI']),
        'Chlorophyll_Content': float(row['Chlorophyll_Content']),
        'Leaf_Area_Index': float(row['Leaf_Area_Index']),
        'Crop_Stress_Indicator': int(row['Crop_Stress_Indicator']),
        'Temperature': float(row['Temperature']),
        'Humidity': float(row['Humidity']),
        'Rainfall': float(row['Rainfall']),
        'Wind_Speed': float(row['Wind_Speed']),
        'Soil_Moisture': float(row['Soil_Moisture']),
        'Soil_pH': float(row['Soil_pH']),
        'Organic_Matter': float(row['Organic_Matter']),
        'Pest_Hotspots': int(row['Pest_Hotspots']),
        'Weed_Coverage': float(row['Weed_Coverage']),
        'Pest_Damage': int(row['Pest_Damage']),
        'Crop_Growth_Stage': int(row['Crop_Growth_Stage']),
        'Expected_Yield': float(row['Expected_Yield']),
        'Crop_Type': str(row['Crop_Type']),
        'Water_Flow': float(row['Water_Flow']),
        'Drainage_Features': int(row['Drainage_Features'])
    }

print('=== STRESSED (Class 0) ===')
print(json.dumps(get_payload(stressed_df.iloc[0]), indent=2))
print('=== HEALTHY (Class 1) ===')
print(json.dumps(get_payload(healthy_df.iloc[0]), indent=2))

