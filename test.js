import http from "http";

http.createServer((req, res) => {
  res.writeHead(200);
  res.end("OK");
}).listen(5050);

console.log("Plain server running");
