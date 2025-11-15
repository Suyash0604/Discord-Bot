# 🤖 Discord Bot 24/7 Setup Guide

## 🚀 Method 1: PM2 (Recommended for VPS/Server)

### Quick Start:
1. **Start the bot**: Double-click `start-bot.bat` or run:
   ```bash
   pm2 start ecosystem.config.js
   ```

2. **Check status**: 
   ```bash
   pm2 status
   ```

3. **View logs**:
   ```bash
   pm2 logs discord-music-bot
   ```

4. **Stop the bot**:
   ```bash
   pm2 stop discord-music-bot
   ```

### PM2 Commands:
- `pm2 restart discord-music-bot` - Restart the bot
- `pm2 delete discord-music-bot` - Remove from PM2
- `pm2 monit` - Monitor dashboard
- `pm2 save` - Save current processes
- `pm2 startup` - Auto-start on system boot

---

## 🌐 Method 2: Cloud Hosting (Recommended for 24/7)

### Free Options:
1. **Railway** (Free tier available)
2. **Render** (Free tier available)
3. **Heroku** (Paid only now)
4. **Replit** (Free with limitations)

### Paid Options:
1. **DigitalOcean** ($5/month)
2. **Vultr** ($3.50/month)
3. **AWS EC2** (Pay as you go)
4. **Google Cloud** (Free tier available)

---

## 💻 Method 3: Keep Your Computer Running

### Windows:
1. **Disable sleep mode**:
   - Go to Power Options
   - Set "Turn off display" to "Never"
   - Set "Put computer to sleep" to "Never"

2. **Run the bot**:
   ```bash
   npm start
   ```

3. **Keep terminal open** - Don't close the command prompt

### Auto-start on Windows:
1. Press `Win + R`, type `shell:startup`
2. Create a shortcut to `start-bot.bat`
3. Bot will start automatically when Windows boots

---

## 🔧 Method 4: Windows Service (Advanced)

### Using node-windows:
```bash
npm install -g node-windows
```

Create `install-service.js`:
```javascript
const Service = require('node-windows').Service;
const path = require('path');

const svc = new Service({
  name: 'Discord Music Bot',
  description: 'Discord Music Bot Service',
  script: path.join(__dirname, 'bot.js'),
  nodeOptions: []
});

svc.on('install', () => {
  svc.start();
  console.log('Service installed and started');
});

svc.install();
```

Run: `node install-service.js`

---

## 📊 Monitoring Your Bot

### PM2 Monitoring:
```bash
pm2 monit          # Real-time monitoring
pm2 logs           # View all logs
pm2 logs --lines 100  # Last 100 lines
```

### Health Check:
- Bot responds to `!help` command
- Bot shows as "online" in Discord
- No error messages in logs

---

## 🛠️ Troubleshooting

### Bot Keeps Crashing:
1. Check logs: `pm2 logs discord-music-bot`
2. Check memory usage: `pm2 monit`
3. Restart: `pm2 restart discord-music-bot`

### Bot Not Starting:
1. Check if Discord token is set in `.env`
2. Check if all dependencies are installed: `npm install`
3. Check logs for error messages

### High Memory Usage:
1. Restart the bot: `pm2 restart discord-music-bot`
2. Check for memory leaks in code
3. Increase memory limit in `ecosystem.config.js`

---

## 🎯 Recommended Setup

**For Development**: Use your computer with `npm start`
**For 24/7 Production**: Use PM2 on a VPS or cloud hosting

### Best Cloud Hosting for Discord Bots:
1. **Railway** - Easy deployment, free tier
2. **Render** - Simple setup, free tier
3. **DigitalOcean** - Reliable, $5/month
4. **Vultr** - Cheap, $3.50/month

---

## 📝 Environment Variables

Make sure your `.env` file has:
```
DISCORD_TOKEN=your_bot_token_here
```

**Never share your bot token publicly!**

---

## 🚨 Important Notes

1. **Keep your bot token secret**
2. **Monitor your bot regularly**
3. **Keep your dependencies updated**
4. **Have a backup plan** (multiple hosting options)
5. **Test your bot before going live**

---

## 🎵 Your Bot Features

- ✅ Music playback from YouTube
- ✅ Queue management
- ✅ Volume controls
- ✅ Interactive buttons
- ✅ Per-server settings
- ✅ Error handling
- ✅ Auto-restart on crashes

**Your bot is ready for 24/7 operation!** 🎉


