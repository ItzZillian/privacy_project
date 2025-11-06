const net = require('net');
const aedes = require('aedes')();
const server = net.createServer(aedes.handle);
const port = 1883;
server.listen(port, () => console.log('Aedes MQTT listening on', port));


