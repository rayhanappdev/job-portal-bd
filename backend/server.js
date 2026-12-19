'use strict';
/** ChakriBD server entry point. */
const createApp = require('./src/app');
const config = require('./src/config/config');

const server = createApp();
server.listen(config.port, config.host, () => {
  console.log(`ChakriBD running at http://${config.host}:${config.port}`);
  console.log(`API health: http://${config.host}:${config.port}/api/health`);
});
module.exports = server;
