import requests

url = 'http://localhost:8000/api/detect-disease'
files = {'file': ('test_image.jpg', open('test_image.jpg', 'rb'), 'image/jpeg')}
response = requests.post(url, files=files)
print(response.json())

