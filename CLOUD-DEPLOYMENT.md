# 🌐 Cloud Deployment Guide - True 24/7 Bot

## 🚀 Railway Deployment (FREE - Recommended)

### Step 1: Prepare Your Code
1. **Create a GitHub repository** for your bot
2. **Upload all files** to GitHub
3. **Make sure `.env` is in `.gitignore`** (don't upload your token!)

### Step 2: Deploy to Railway
1. **Go to**: https://railway.app
2. **Sign up** with GitHub
3. **Click "New Project"**
4. **Select "Deploy from GitHub repo"**
5. **Choose your bot repository**
6. **Railway will auto-detect** it's a Node.js app

### Step 3: Set Environment Variables
1. **Go to your project dashboard**
2. **Click "Variables" tab**
3. **Add**: `DISCORD_TOKEN` = `your_bot_token_here`
4. **Click "Deploy"**

### Step 4: Monitor Your Bot
- **Logs**: Available in Railway dashboard
- **Status**: Shows if bot is running
- **Restarts**: Automatic if it crashes

---

## 🆓 Alternative Free Options

### Render.com
1. **Go to**: https://render.com
2. **Sign up** with GitHub
3. **New Web Service**
4. **Connect your GitHub repo**
5. **Set environment variables**
6. **Deploy**

### Replit
1. **Go to**: https://replit.com
2. **Create new repl**
3. **Upload your bot files**
4. **Set environment variables**
5. **Enable "Always On"** (free tier)

---

## 💰 Paid Options (More Reliable)

### DigitalOcean ($5/month)
1. **Create Droplet** (Ubuntu 20.04)
2. **SSH into server**
3. **Install Node.js**: `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs`
4. **Clone your repo**: `git clone https://github.com/yourusername/your-bot-repo.git`
5. **Install dependencies**: `npm install`
6. **Set environment variables**: `nano .env`
7. **Install PM2**: `npm install -g pm2`
8. **Start bot**: `pm2 start bot.js --name "discord-bot"`
9. **Save PM2**: `pm2 save && pm2 startup`

### Vultr ($3.50/month)
- Same process as DigitalOcean
- Cheaper option

---

## 🔧 Local Setup for Development

### Keep Bot Running on Your Computer:
```bash
# Start with PM2 (keeps running in background)
pm2 start ecosystem.config.js

# Check status
pm2 status

# View logs
pm2 logs discord-music-bot

# Stop bot
pm2 stop discord-music-bot
```

### Auto-start on Windows Boot:
1. **Press Win + R**, type `shell:startup`
2. **Create shortcut** to `start-bot.bat`
3. **Bot starts automatically** when Windows boots

---

## 📊 Monitoring Your Cloud Bot

### Railway:
- **Dashboard**: Shows CPU, memory, logs
- **Logs**: Real-time log viewing
- **Metrics**: Performance monitoring

### DigitalOcean/Vultr:
```bash
# SSH into your server
ssh root@your-server-ip

# Check PM2 status
pm2 status

# View logs
pm2 logs discord-music-bot

# Restart if needed
pm2 restart discord-music-bot
```

---

## 🛠️ Troubleshooting

### Bot Not Starting:
1. **Check logs** in cloud dashboard
2. **Verify environment variables** are set
3. **Check if all dependencies** are installed
4. **Ensure Discord token** is correct

### Bot Keeps Crashing:
1. **Check memory usage**
2. **Look for error messages** in logs
3. **Restart the service**
4. **Check Discord API limits**

### High Costs:
1. **Use free tiers** first
2. **Monitor usage** regularly
3. **Optimize your code** for efficiency

---

## 🎯 Recommended Setup

### For Learning/Testing:
- **Railway** (free tier)
- **Render** (free tier)

### For Production:
- **DigitalOcean** ($5/month)
- **Vultr** ($3.50/month)

### For Development:
- **Your computer** with PM2
- **Auto-start** on boot

---

## 📝 Important Notes

1. **Never commit your `.env` file** to GitHub
2. **Use environment variables** for sensitive data
3. **Monitor your bot** regularly
4. **Keep backups** of your code
5. **Test before deploying** to production

---

## 🚀 Quick Start Commands

### Railway:
1. Push code to GitHub
2. Connect to Railway
3. Set `DISCORD_TOKEN` environment variable
4. Deploy!

### DigitalOcean:
```bash
# On your server
git clone https://github.com/yourusername/your-bot-repo.git
cd your-bot-repo
npm install
nano .env  # Add your Discord token
npm install -g pm2
pm2 start bot.js --name "discord-bot"
pm2 save && pm2 startup
```

**Your bot will now run 24/7 even when your laptop is off!** 🎉

