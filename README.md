# Discord Bot

A simple Discord bot built with Discord.js v14.

## Features

- Basic connection to Discord
- Ping-pong command
- Hello command
- Help command with embed
- Error handling
- Graceful shutdown

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a Discord Application:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Click "New Application"
   - Give your bot a name
   - Go to the "Bot" section
   - Click "Add Bot"
   - Copy the bot token

3. **Set up environment variables:**
   - Copy `env.example` to `.env`
   - Replace `your_bot_token_here` with your actual bot token

4. **Invite the bot to your server:**
   - Go to the "OAuth2" > "URL Generator" section
   - Select "bot" scope
   - Select necessary permissions (Send Messages, Read Message History, etc.)
   - Copy the generated URL and open it in your browser
   - Select your server and authorize

5. **Run the bot:**
   ```bash
   npm start
   ```

## Commands

- `!ping` - Check if the bot is responding
- `!hello` - Get a friendly greeting
- `!help` - Show available commands

## File Structure

```
discord-bot/
├── bot.js          # Main bot file
├── package.json    # Dependencies and scripts
├── env.example     # Environment variables template
└── README.md       # This file
```

## Troubleshooting

- Make sure your bot token is correct
- Ensure the bot has proper permissions in your server
- Check that you're using Node.js version 16.9.0 or higher
