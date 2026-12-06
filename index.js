require('dns').setDefaultResultOrder('ipv4first');
const mineflayer = require('mineflayer');

function createBot() {
  const bot = mineflayer.createBot({
    host: 's2-nrxora-smp.mcsh.gg',
    port: 25565,
    username: 'mr_nexora',
    version: false,
    auth: 'offline'
  });

  bot.on('login', () => {
    console.log('Bot server e dhukse!');
  });

  bot.on('spawn', () => {
    console.log('Bot spawn hoise, AFK mode ON');
    // Anti-AFK: 30 sec por por ektu nore
    setInterval(() => {
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 500);
      bot.look(Math.random() * Math.PI * 2, 0);
    }, 30000);
  });

  bot.on('kicked', (reason) => {
    console.log('KICKED KARON:', reason);
  });

  bot.on('error', (err) => {
    console.log('ERROR:', err.message);
  });

  bot.on('end', () => {
    console.log('Bot ber hoye gese, 5 sec por abar dhukbe...');
    setTimeout(createBot, 5000);
  });
}

createBot();
