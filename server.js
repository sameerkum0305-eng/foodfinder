// Local development only. Vercel uses the files in api/ instead.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const routes = { '/api/chat':require('./api/chat'), '/api/status':require('./api/status'), '/api/restaurants':require('./api/restaurants') };
const files = {'/':'index.html','/index.html':'index.html','/style.css':'style.css',
  '/script.js':'script.js','/restaurants.js':'restaurants.js','/sw.js':'sw.js',
  '/manifest.json':'manifest.json','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png'};
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript', '.json':'application/json','.png':'image/png'};
http.createServer((req,res) => {
  const url = new URL(req.url,'http://localhost').pathname;
  if (Object.hasOwn(routes,url)) return routes[url](req,res);
  if (req.method !== 'GET' || !Object.hasOwn(files,url)) { res.writeHead(404); return res.end('Not found'); }
  const file = files[url];
  res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-cache'});
  fs.createReadStream(path.join(__dirname,'public',file)).pipe(res);
}).listen(process.env.PORT || 3000,'127.0.0.1',() => console.log('FoodFinder: http://localhost:'+(process.env.PORT || 3000)));
