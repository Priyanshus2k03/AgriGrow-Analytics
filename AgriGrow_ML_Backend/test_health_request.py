import json
import urllib.request
import urllib.error

url = 'http://127.0.0.1:8000/api/predict-health'
data = {
    'NDVI': 0.5,
    'SAVI': 0.45,
    'EVI': 0.4,
    'Chlorophyll_Content': 40,
    'Leaf_Area_Index': 3.0,
    'Canopy_Coverage': 65,
    'Temperature': 28,
    'Humidity': 65,
    'Rainfall': 120,
    'Wind_Speed': 12,
    'Soil_Moisture': 50,
    'Soil_pH': 6.5,
    'Organic_Matter': 2.5,
    'Pest_Damage': 10,
    'Weed_Coverage': 10,
    'Crop_Growth_Stage': 4,
    'Crop_Type': 'Rice'
}
req = urllib.request.Request(
    url,
    data=json.dumps(data).encode('utf-8'),
    headers={'Content-Type': 'application/json'},
)

try:
    with urllib.request.urlopen(req, timeout=20) as r:
        print('HTTP', r.status)
        print(r.read().decode())
except urllib.error.HTTPError as e:
    print('HTTPError', e.code)
    print(e.read().decode())
except Exception as e:
    print('ERROR', repr(e))
