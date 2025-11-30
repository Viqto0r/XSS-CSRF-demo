const http = require('http')
const fs = require('fs')
const path = require('path')

const server = http.createServer((req, res) => {
  let filePath = req.url === '/' ? '/index.html' : req.url
  filePath = path.join(__dirname, filePath)

  const extname = path.extname(filePath)
  let contentType = 'text/html'

  switch (extname) {
    case '.js':
      contentType = 'text/javascript'
      break
    case '.css':
      contentType = 'text/css'
      break
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404)
      res.end('File not found')
      return
    }

    res.writeHead(200, { 'Content-Type': contentType })
    res.end(data)
  })
})

server.listen(3000, () => {
  console.log('Демо запущено: http://localhost:3000')
})
