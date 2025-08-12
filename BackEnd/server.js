const fs = require('fs');
const https = require('https');
var app = require('./controller/app');

const options = {
    key: fs.readFileSync('./cert/key.pem'),
    cert: fs.readFileSync('./cert/cert.pem')
}

var port = 8081;

https.createServer(options, app).listen(port, () => {
    console.log(`Server hosted at https://localhost:${port}`)
})