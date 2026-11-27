// Local-only contract fixture: it does not call Cloudinary or retain uploaded files.
const http = require('http');
const { randomUUID } = require('crypto');
let failing = false;
const server = http.createServer((req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','http://127.0.0.1:5173');
 res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Content-Type');
 res.setHeader('Content-Type','application/json');
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(req.method==='POST'&&pathname==='/__control/fail'){failing=true;return res.end('{}');}
 if(req.method==='POST'&&pathname==='/__control/reset'){failing=false;return res.end('{}');}
 if(req.method==='POST'&&pathname==='/v1_1/demo/image/upload'){
  if(failing){res.writeHead(400);return res.end(JSON.stringify({error:{message:'Falha de upload simulada'}}));}
  if(!String(req.headers['content-type']).startsWith('multipart/form-data')){res.writeHead(400);return res.end(JSON.stringify({error:{message:'Multipart obrigatório'}}));}
  return res.end(JSON.stringify({secure_url:'http://127.0.0.1:5173/src/assets/images/logo.png',public_id:'iparty-demo-'+randomUUID()}));
 }
 res.writeHead(501);res.end(JSON.stringify({error:{message:'Endpoint não modelado'}}));
});
server.listen(process.env.PORT||4011);
