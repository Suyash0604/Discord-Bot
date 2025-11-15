# 🎵 Discord Music Bot - User Guide

Welcome to the Discord Music Bot! This bot allows you to play music from YouTube directly in your Discord voice channels with advanced queue management.

## 🚀 Getting Started

### Prerequisites
- You must be in a voice channel to use music commands
- The bot needs permission to join and speak in your voice channel
- Make sure you have a stable internet connection

### Basic Setup
1. Join a voice channel
2. Use `!play [song name]` to start playing music
3. The bot will automatically join your voice channel and start playing

## 📋 All Commands

### 🎵 Music Commands

#### `!play [song name]`
**Description:** Play a song or add it to the queue
**Usage:** `!play memories` or `!play Maroon 5 memories`
**Examples:**
- `!play memories` - Plays Maroon 5's "Memories"
- `!play Tere Bina` - Plays the Hindi song "Tere Bina"
- `!play Shape of You Ed Sheeran` - Plays "Shape of You" by Ed Sheeran

**Behavior:**
- If nothing is playing: Plays the song immediately
- If music is already playing: Adds the song to the queue

#### `!search [song name]`
**Description:** Search for songs on YouTube without playing them
**Usage:** `!search memories`
**Example:** `!search best songs 2023`

**What it shows:**
- List of up to 5 search results
- Song title, channel, and duration
- Use `!play [song name]` to play any of the results

### 📋 Queue Management

#### `!queue`
**Description:** View the current music queue
**Usage:** `!queue`

**What it shows:**
- Currently playing song
- List of upcoming songs (up to 10)
- Total number of songs in queue
- Song duration and channel information

#### `!skip`
**Description:** Skip the current song and play the next one
**Usage:** `!skip`

**Behavior:**
- Stops current song immediately
- Automatically plays the next song in queue
- If queue is empty, stops playing

#### `!clear`
**Description:** Clear all songs from the queue
**Usage:** `!clear`

**What it does:**
- Removes all queued songs
- Does NOT stop the currently playing song
- Shows how many songs were cleared

### ⏯️ Playback Controls

#### `!pause`
**Description:** Pause the current song
**Usage:** `!pause`

#### `!resume`
**Description:** Resume the paused song
**Usage:** `!resume`

#### `!stop`
**Description:** Stop the current song and clear the queue
**Usage:** `!stop`

**What it does:**
- Stops current song immediately
- Clears the entire queue
- Bot remains in voice channel

#### `!leave`
**Description:** Make the bot leave the voice channel
**Usage:** `!leave`

**What it does:**
- Bot leaves the voice channel
- Stops all music
- Clears the queue
- Disconnects from voice

### ❓ Help

#### `!help`
**Description:** Show all available commands
**Usage:** `!help`

## 🎯 How to Use the Queue System

### Scenario 1: Building a Playlist
```
1. !play memories          # Plays immediately
2. !play Tere Bina         # Added to queue (Position 2)
3. !play Shape of You      # Added to queue (Position 3)
4. !play Despacito         # Added to queue (Position 4)
5. !queue                  # View your playlist
```

### Scenario 2: Managing the Queue
```
1. !queue                  # See what's coming up
2. !skip                   # Skip current song
3. !clear                  # Clear remaining songs
4. !play new song          # Add more songs
```

### Scenario 3: Control Playback
```
1. !pause                  # Pause current song
2. !resume                 # Resume playing
3. !stop                   # Stop everything
4. !leave                  # Bot leaves voice channel
```

## 🔧 Advanced Features

### Auto-Play
- Songs automatically play in sequence
- No need to manually start each song
- Seamless music experience

### Error Handling
- If a song fails to play, it automatically skips to the next one
- Bot provides helpful error messages
- Queue continues even if individual songs fail

### Multi-Server Support
- Each Discord server has its own independent queue
- Queues don't interfere with each other
- Bot can be used in multiple servers simultaneously

## 🎵 Tips for Best Experience

### Finding Songs
- Be specific with song names: `!play Shape of You Ed Sheeran`
- Include artist name for better results
- Use `!search` first if you're unsure about the song name

### Managing Long Queues
- Use `!queue` regularly to see what's coming up
- Use `!skip` to jump to songs you want to hear
- Use `!clear` to start fresh if the queue gets too long

### Voice Channel Management
- Make sure the bot has proper permissions
- Don't move the bot between channels while music is playing
- Use `!leave` if you want the bot to disconnect

## 🚨 Troubleshooting

### Bot Not Joining Voice Channel
- Check if you're in a voice channel
- Verify bot has "Connect" and "Speak" permissions
- Try using `!leave` then `!play` again

### Songs Not Playing
- Check your internet connection
- Try a different song name
- Use `!search` to verify the song exists

### Queue Not Working
- Use `!queue` to check if songs are actually queued
- Try `!clear` then add songs again
- Restart the bot if issues persist

### Bot Not Responding
- Check if the bot is online
- Verify you're using the correct command format
- Make sure the bot has "Send Messages" permission

## 📞 Support

If you encounter any issues:
1. Check this guide first
2. Try the troubleshooting steps
3. Use `!help` to see all available commands
4. Contact the bot administrator

---

**Enjoy your music! 🎶**

*Powered by YouTube and Discord.js*
