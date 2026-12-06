const dns = require('dns');

// Prefer IPv4 to avoid ENETUNREACH errors
dns.setDefaultResultOrder('ipv4first');

const mineflayer = require('@wp2508/mineflayer');
const http = require('http');

// Server configuration
const CONFIG = {
  host: 's2-nrxora-smp.mcsh.gg',
  port: 25565,
  username: 'mr_nexora',
  version: '26.3',
  auth: 'offline'
};

const RECONNECT_DELAY = 5000;
const JUMP_INTERVAL = 30000;

let bot = null;
let reconnectTimer = null;
let jumpTimer = null;
let isStopping = false;

// Render health-check web server
const server = http.createServer((req, res) => {
  res.writeHead(200, {
    'Content-Type': 'application/json'
  });

  res.end(JSON.stringify({
    name: 'NEXORA AFK BOT',
    bot: CONFIG.username,
    minecraft: bot ? bot.username : null,
    status: bot && bot.player ? 'online' : 'connecting'
  }));
});

server.listen(process.env.PORT || 10000, '0.0.0.0', () => {
  console.log('NEXORA AFK BOT service started.');
});

// Stop previous timers
function clearBotTimers() {
  if (jumpTimer) {
    clearInterval(jumpTimer);
    jumpTimer = null;
  }
}

// Reconnect after disconnect
function scheduleReconnect() {
  clearBotTimers();

  if (isStopping || reconnectTimer) return;

  console.log('Reconnecting in 5 seconds...');

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    createBot();
  }, RECONNECT_DELAY);
}

// Create Minecraft bot
function createBot() {
  if (isStopping) return;

  console.log('Connecting to NEXORA SMP...');

  try {
    bot = mineflayer.createBot(CONFIG);

    bot.on('login', () => {
      console.log('Bot successfully logged in!');
    });

    bot.on('spawn', () => {
      console.log('mr_nexora joined NEXORA SMP!');

      clearBotTimers();

      // Jump every 30 seconds
      jumpTimer = setInterval(() => {
        if (!bot || !bot.entity) return;

        console.log('AFK jump!');

        bot.setControlState('jump', true);

        setTimeout(() => {
          if (bot && bot.entity) {
            bot.setControlState('jump', false);
          }
        }, 500);

      }, JUMP_INTERVAL);
    });

    bot.on('kicked', (reason) => {
      console.log('Bot kicked:', reason);
    });

    bot.on('error', (err) => {
      console.log('Bot error:', err.message);
    });

    bot.on('end', () => {
      console.log('Bot disconnected!');
      scheduleReconnect();
    });

  } catch (err) {
    console.log('Connection error:', err.message);
    scheduleReconnect();
  }
}

// Graceful shutdown
function shutdown() {
  if (isStopping) return;

  isStopping = true;
  clearBotTimers();

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (bot) {
    bot.quit('Bot shutting down');
  }

  server.close();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start bot
createBot();
