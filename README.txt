WEATHER MAP MOBILE

मोबाइल पर खोलें
1. ZIP को कंप्यूटर पर Extract करें।
2. start-mobile.bat चलाएँ। Windows में Python की ज़रूरत नहीं है।
3. फोन और कंप्यूटर को एक ही Wi-Fi पर रखें।
4. खुली हुई विंडो में दिखा http://...:8080 पता फोन के Chrome या Safari में खोलें।
5. सही पता न दिखे तो Windows में ipconfig से Wi-Fi IPv4 पता लेकर :8080 जोड़ें।
   यदि Windows पूछे तो केवल अपने trusted private network के लिए अनुमति दें।
6. सर्वर बंद करने के लिए विंडो में Ctrl+C दबाएँ।

वैकल्पिक सर्वर
Python 3 होने पर इसी फ़ोल्डर में python serve.py चला सकते हैं।
Public access के लिए पूरे फ़ोल्डर को HTTPS static hosting पर रखें।
Static hosting में मौसम API फोन से सीधे जुड़ती है। Public deployment नहीं किया गया है।

फ़ाइलें
index.html                   मुख्य पेज
app.css                      मोबाइल और डेस्कटॉप डिज़ाइन
app.js                       मौसम परतें, मॉडल, खोज और कंट्रोल
vendor/leaflet.js            स्थानीय Leaflet 1.9.4
vendor/leaflet.css           Leaflet की स्टाइल
vendor/LEAFLET-LICENSE.txt   Leaflet लाइसेंस
data/world.js                Natural Earth का स्थानीय बेसिक विश्व मानचित्र
viewer-config.json           static hosting का विकल्प
WeatherMapServer.exe         Windows स्थानीय सर्वर
serve.cs                     Windows सर्वर का स्रोत
start-mobile.bat             सर्वर शुरू करता है
serve.py                     वैकल्पिक Python 3 सर्वर
README.txt                   ये निर्देश

डेटा और सीमाएँ
बेसिक देश और चुनिंदा शहर ऑफलाइन दिखते हैं। सड़कें और विस्तृत शहर
OpenStreetMap/CARTO की लाइव टाइलों से आते हैं और इंटरनेट माँगते हैं।
मौसम डेटा Open-Meteo से आता है। Windows/Python सर्वर मोबाइल के मौसम
अनुरोध कंप्यूटर से भेजता है। मौसम की रंगीन परत 63 नमूना बिंदुओं से interpolate होती है।
weather-map-mobile.html अलग से उपलब्ध है। कुछ मोबाइल फ़ाइल-preview JavaScript
नहीं चलाते, इसलिए उस स्थिति में ऊपर दिया गया सर्वर तरीका इस्तेमाल करें।

Natural Earth: https://www.naturalearthdata.com/
OpenStreetMap: https://www.openstreetmap.org/copyright
CARTO: https://carto.com/attributions
Open-Meteo: https://open-meteo.com/

