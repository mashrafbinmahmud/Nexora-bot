const mineflayer = require('mineflayer')

function startBot() {
  const bot = mineflayer.createBot({
    host: 's2-nrxora-smp.mcsh.gg',
    port: 25565,
    username: 'Mr_NEXORA',
    version: '26.1',
    auth: 'offline'
  })

  bot.on('spawn', () => {
    console.log('Bot server e dhukse!')
    setInterval(() => {
      bot.setControlState('jump', true)
      setTimeout(() => bot.setControlState('jump', false), 500)
      bot.look(Math.random() * Math.PI, 0)
    }, 30000)
  })

  bot.on('end', () => {
    console.log('Bot ber hoye gese, 10 sec por abar dhukbe...')
    setTimeout(startBot, 10000)
  })

  bot.on('error', (err) => console.log(err))
}

startBot()
