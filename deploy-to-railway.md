# 🚀 Deploy to Railway - Step by Step

## Prerequisites
- GitHub account
- Discord bot token
- Your bot code ready

## Step 1: Create GitHub Repository

1. **Go to**: https://github.com
2. **Click "New repository"**
3. **Name**: `discord-music-bot`
4. **Make it Public** (required for free Railway)
5. **Click "Create repository"**

## Step 2: Upload Your Code

### Option A: Using GitHub Desktop
1. **Download GitHub Desktop**
2. **Clone your repository**
3. **Copy all bot files** to the repository folder
4. **Commit and push**

### Option B: Using Git Commands
```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Discord Music Bot"

# Add remote
git remote add origin https://github.com/yourusername/discord-music-bot.git

# Push to GitHub
git push -u origin main
```

## Step 3: Deploy to Railway

1. **Go to**: https://railway.app
2. **Sign up** with GitHub
3. **Click "New Project"**
4. **Select "Deploy from GitHub repo"**
5. **Choose your `discord-music-bot` repository**
6. **Railway will auto-detect** Node.js

## Step 4: Configure Environment Variables

1. **In Railway dashboard**, click on your project
2. **Go to "Variables" tab**
3. **Add new variable**:
   - **Name**: `DISCORD_TOKEN`
   - **Value**: `your_actual_discord_bot_token`
4. **Click "Add"**

## Step 5: Deploy

1. **Railway will automatically start building**
2. **Wait for deployment** to complete
3. **Check logs** to see if bot starts successfully
4. **Your bot is now running 24/7!**

## Step 6: Monitor Your Bot

- **Logs**: Available in Railway dashboard
- **Status**: Shows if bot is online
- **Restarts**: Automatic if it crashes

## Troubleshooting

### Bot Not Starting:
1. **Check logs** in Railway dashboard
2. **Verify Discord token** is correct
3. **Check if all dependencies** are installed

### Bot Keeps Crashing:
1. **Check memory usage**
2. **Look for error messages**
3. **Restart deployment**

## Cost
- **Free tier**: 500 hours/month (enough for 24/7)
- **No credit card required**
- **Automatic scaling**

## Your Bot Features
- ✅ Music playback from YouTube
- ✅ Queue management
- ✅ Volume controls
- ✅ Interactive buttons
- ✅ Per-server settings
- ✅ 24/7 uptime

**Your bot will now run continuously even when your laptop is off!** 🎉

