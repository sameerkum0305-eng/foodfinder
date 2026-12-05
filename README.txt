FoodFinder — open index.html or use VS Code Live Server.
HTML, CSS and plain JavaScript only.
Real restaurant starter list, researched Dec 4 2026. Prices are approximate item prices, not full meals; check menus. No live API, live hours, or distance calculation. Maps links help check those. Voice requires browser support and permission. Diet labels describe suggested options, not allergy guarantees.
Sources: restaurant menu links in script.js; Pop’s Pizza listing https://www.corner.inc/place/poqt16rbEtMs ; Goody’s flagel price https://www.ubereats.com/store/goodys-bagels-%26-spreads-greenvale/YxuW0jTkV1myYx4BR_9X_w ; Ben’s hot dog price https://www.seamless.com/menu/bens-kosher-deli-140-wheatley-plz-greenvale/5286288 . Other prices are rough estimates.

Mobile app: host the folder on an HTTPS static website (or test on localhost). On iPhone Safari, use Share > Add to Home Screen. On Android Chrome, use the menu > Install app or Add to Home screen when available. The app opens in standalone mode where supported. After a successful online load and service worker installation, the local chatbot can work offline; external maps, menus and voice may need internet. The original restaurant data and conversation logic are unchanged. No native iOS/Android package is included.

UPDATED: Natural conversation mode
---------------------------------
Option 1 (no key): use Live Server as before. The built-in phrase matching has been expanded, but it is not an AI model.
Option 2 (AI mode): install Node.js 22 or newer. In VS Code open a terminal in the FoodFinder folder. Copy .env.example to .env, replace your_key_here with your own OpenAI API key (https://platform.openai.com/api-keys), then run:
  node --env-file=.env server.js
Open http://localhost:3000 in your browser, NOT the Live Server URL. AI mode is automatically enabled when a key is configured, with a notice in the chat. No npm install is required. API usage may cost money and is separate from ChatGPT subscriptions. Never share the .env file or put the key in script.js. Chat messages and preferences are sent to OpenAI in AI mode. If the API fails the chatbot falls back to built-in replies. To run the server without AI, use node server.js.
The server listens only on the local computer, for class demonstrations. A public/mobile AI deployment requires a hosted HTTPS backend, authentication and rate limiting before exposing the API. Static hosting still supports the basic chatbot and PWA, not AI mode. The catalog remains the same small set of real places, with no live restaurant API; links help verify missing details. AI may misunderstand, so verify important information. The look, voice controls and mobile CSS are unchanged.
