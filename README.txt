FOODFINDER — ONE CHAT
=====================
The original orange and cream chat and voice interface is unchanged.
Pick a campus and type naturally. There are no mode buttons or announcements.

QUICK START — NO KEYS NEEDED
Open public/index.html using VS Code Live Server (serve public/ as the root).
The built-in chatbot handles common phrasing, remembers preferences and has
15 real starter restaurants. Unfamiliar foods can be searched on Google Maps.
It is not capable of understanding every possible sentence without a model.

VERCEL
1. Push the contents of FoodFinder to GitHub (not .env or secret keys).
2. Import the repo into Vercel, Framework Preset Other, root directory where
   vercel.json is located. The configuration supplies the public output.
3. Deploy. No keys are needed for built-in chat or Maps links.
4. OPTIONAL: If you already have an OPENAI_API_KEY in Vercel, the same chat
   automatically uses it behind the scenes. YELP_API_KEY enables live listings.
   Add these in Vercel Environment Variables and redeploy if desired.
   Visitors never enter keys or choose a mode. Requests are billed to the
   account owning the configured keys. Without keys, built-in search is used.
   Chat requests may go to OpenAI, and search terms/campus to Yelp. Do not
   share private information. Both services have quotas and usage costs.
5. Test your public link in a private browser. For public API access, set
   provider spending controls and Vercel Firewall rate limits. The included
   per-instance throttle is not a global limit. Never publish API keys.
   DISABLE_AI=true and redeploy disables OpenAI if needed.

TRY THESE
- I'm craving a burrito but only have ten bucks (choose campus if asked).
- What about ramen? / I want empanadas under $10.
- The second one / How far is it? / What do they have?
- That's too expensive / Anything closer? / Open late.
- Change campus / Any diet / Start over.

LIMITATIONS
Without Yelp, the starter list is finite; Maps opens external searches for
other foods, not an unlimited in-app database. With Yelp, results depend on
coverage, API quotas and pagination (up to 240 results per search here).
Price estimates refer to named items; Yelp tiers are not exact prices.
Confirm dietary suitability, hours and travel times directly. No live
allergy, menu-price, or travel-time guarantees. AI may still misunderstand.
Optional live services need actual keys and deployment testing.

LOCAL SERVER (optional)
Node.js 22: copy .env.example to .env if using keys, run npm start, and open
http://localhost:3000. No npm dependencies needed.

FILES
public/index.html and style.css — same design
public/script.js — chat, phrase matching and follow-ups
public/restaurants.js — real starter listings
public/sw.js and manifest.json — mobile installation support
api/ and lib/backend.js — optional live services, server-side only

UPDATE: VERSION 8
Replace the entire existing deployment with this project and redeploy.
If you see the old "Hmm, I’m not quite sure" response, refresh your public
Vercel URL in a private window or remove the old site service worker/cache.
Type start, start over, reset, restart or new chat to select campus again.
Common food searches and follow-ups run locally even if OpenAI is configured.
