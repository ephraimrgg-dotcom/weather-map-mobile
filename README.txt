WEATHER MAP MOBILE

Map backgrounds
The default street map uses OpenStreetMap standard tiles. No API key is required.
The World button fits the map to the world. Country outlines and labels at
small scales come from bundled Natural Earth geometry. The offline base map
shows country outlines and selected cities when street tiles are unavailable.
Detailed roads and city labels require internet access to OpenStreetMap.
Natural Earth boundaries are generalized and may differ from detailed maps.

Run on mobile
1. Download or clone the repository and keep its folders intact.
2. On Windows run start-mobile.bat.
3. Put your phone and computer on the same Wi-Fi.
4. Open the address printed by the server in Chrome or Safari.
5. Stop the server with Ctrl+C. Python 3 users can alternatively run python serve.py.

Static hosting
Host index.html, app.css, app.js, manifest.json, service-worker.js, sw.js,
icon.svg, icon-192.png, icon.png, vendor/, data/ and viewer-config.json
together over HTTPS. GitHub repository visibility alone does not host the app.
The local server relays Open-Meteo weather and geocoding requests. Static hosting
calls Open-Meteo directly. Live weather requires internet. Weather maps are
interpolated from 63 forecast points, not native model-resolution tiles.

Installable app and offline shell
The manifest provides the app name, icons and standalone display. The service
worker caches the viewer files after the first successful online visit.
Installation and service workers require HTTPS or localhost. A phone opening
the Windows server over a plain HTTP Wi-Fi address can use the viewer but
cannot register the service worker. Live forecasts and street tiles still
require internet and are not cached by the worker.
When changing bundled files, increment VERSION in service-worker.js to refresh
the cache. sw.js remains as a compatibility entry point for older installations.
Precipitation below 0.1 mm/h is transparent. The opacity slider ranges from
20% to 100%, with a default of 90%.
The icons can be regenerated with node tools/generate-icons.cjs.

Files
index.html, app.css, app.js       Viewer
manifest.json, service-worker.js App manifest and offline worker
icon.svg, icon-192.png, icon.png App icons
sw.js                           Compatibility entry point
tools/generate-icons.cjs         Icon generator
vendor/leaflet.js, leaflet.css  Leaflet library and styles
vendor/LEAFLET-LICENSE.txt      Leaflet license
data/world.js                   Natural Earth country geometry
viewer-config.json              Static hosting configuration
WeatherMapServer.exe, serve.cs  Windows local server and source
start-mobile.bat, serve.py       Launcher and optional Python server

Attribution
OpenStreetMap contributors: https://www.openstreetmap.org/copyright
Natural Earth: https://www.naturalearthdata.com/
Weather: https://open-meteo.com/

