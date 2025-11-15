const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource } = require('@discordjs/voice');
const play = require('play-dl');
const ytdl = require('@distube/ytdl-core');

require('dotenv').config();

// Bot configuration
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
    ]
});

// Store for voice connections, players, and queues
const voiceConnections = new Map();
const players = new Map();
const queues = new Map();
const currentSongIndex = new Map();
const repeatModes = new Map();
const volumeSettings = new Map(); // Store volume per guild (0-100)
const currentResources = new Map(); // Store current audio resources for volume control

// Utility functions
async function createYouTubeStream(songUrl) {
    try {
        console.log('Creating YouTube stream with enhanced configuration...');
        
        // First try with enhanced ytdl-core configuration
        const stream = ytdl(songUrl, { 
            filter: 'audioonly',
            quality: 'highestaudio',
            highWaterMark: 1 << 25,
            requestOptions: {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            },
            // Additional options for better streaming
            fmt: 'mp3',
            encoderArgs: ['-af', 'bass=g=10,dynaudnorm=f=200']
        });
        
        return stream;
    } catch (error) {
        console.log('Enhanced ytdl-core failed, trying basic configuration:', error.message);
        
        // Fallback to basic ytdl-core configuration
        try {
            const stream = ytdl(songUrl, { 
                filter: 'audioonly',
                quality: 'highestaudio',
                highWaterMark: 1 << 25
            });
            return stream;
        } catch (fallbackError) {
            console.log('Basic ytdl-core also failed, trying play-dl:', fallbackError.message);
            
            // Final fallback to play-dl
            try {
                const streamInfo = await play.stream(songUrl);
                return streamInfo.stream;
            } catch (playError) {
                console.error('All streaming methods failed:', playError.message);
                throw new Error('All YouTube streaming methods failed');
            }
        }
    }
}

async function retryVoiceConnection(guildId, channelId, adapterCreator, maxRetries = 2) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`Voice connection attempt ${attempt}/${maxRetries}`);
            const connection = joinVoiceChannel({
                channelId: channelId,
                guildId: guildId,
                adapterCreator: adapterCreator,
            });
            
            // Wait for connection to be ready with shorter timeout
            let attempts = 0;
            const maxWaitAttempts = 5; // 5 seconds max wait
            
            while (attempts < maxWaitAttempts) {
                await new Promise(resolve => setTimeout(resolve, 1000));
                attempts++;
                
                if (connection.state.status === 'ready') {
                    console.log('Voice connection established successfully');
                    return connection;
                } else if (connection.state.status === 'disconnected') {
                    console.log('Voice connection failed, retrying...');
                    break;
                }
            }
            
            // If we get here, connection didn't become ready
            connection.destroy();
            
        } catch (error) {
            console.error(`Voice connection attempt ${attempt} failed:`, error.message);
            if (attempt === maxRetries) {
                throw error;
            }
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }
    throw new Error('All voice connection attempts failed');
}

async function searchYouTube(query) {
    try {
        console.log(`Searching YouTube for: "${query}"`);
        const results = await play.search(query, { limit: 10, source: { youtube: "video" } });
        
        const mapped = results.map((item) => ({
            id: item.id,
            title: item.title,
            url: item.url,
            thumbnail: (item.thumbnails && item.thumbnails[0]?.url) || '',
            duration: item.durationInSec ? 
                Math.floor(item.durationInSec / 60) + ':' + 
                (item.durationInSec % 60).toString().padStart(2, '0') : 'Unknown',
            channelTitle: item.channel?.name || 'Unknown'
        }));
        
        console.log(`Found ${mapped.length} results`);
        return mapped;
    } catch (error) {
        console.error('Search error:', error);
        return [];
    }
}

function createNowPlayingEmbed(song, songUrl, requester, guildId = null) {
    return {
        embeds: [new EmbedBuilder()
            .setColor(0x00ff00)
            .setTitle('🎵 Now Playing')
            .setDescription(`**${song.title}**`)
            .setThumbnail(song.thumbnail)
            .setURL(songUrl)
            .addFields(
                { name: '⏱️ Duration', value: song.duration || 'Unknown', inline: true },
                { name: '📺 Channel', value: song.channelTitle || 'Unknown', inline: true },
                { name: '👤 Requested by', value: requester, inline: true },
                { name: '🔗 Link', value: `[Watch on YouTube](${songUrl})`, inline: false }
            )
            .setFooter({ text: 'Powered by YouTube • Use buttons below to control playback' })
            .setTimestamp()],
        components: createMusicControlButtons(guildId)
    };
}

function createSearchEmbed(songName, results) {
    const embed = new EmbedBuilder()
        .setColor(0x0099ff)
        .setTitle(`🔍 Search Results for "${songName}"`)
        .setDescription('Here are the top results from YouTube:')
        .setFooter({ text: 'Use !play [song name] to play a specific song' })
        .setTimestamp();

    results.slice(0, 5).forEach((song, index) => {
        embed.addFields({
            name: `${index + 1}. ${song.title}`,
            value: `Channel: ${song.channelTitle || 'Unknown'}\nDuration: ${song.duration || 'Unknown'}`,
            inline: false
        });
    });

    return embed;
}

function createHelpEmbed() {
    return new EmbedBuilder()
        .setColor(0x0099ff)
        .setTitle('🎵 Discord Music Bot - Complete Guide')
        .setDescription('**Welcome to the Music Bot!** 🎶\n\nThis bot can play music from YouTube with advanced queue management. Make sure you\'re in a voice channel to use music commands!')
        .addFields(
            {
                name: '🎵 **Music Commands**',
                value: '`!play [song name]` - Play a song or add to queue\n`!search [song name]` - Search for songs on YouTube\n`!queue` - Show current music queue\n`!skip` - Skip current song\n`!clear` - Clear the entire queue',
                inline: false
            },
            {
                name: '⏯️ **Playback Controls**',
                value: '`!pause` - Pause the current song\n`!resume` - Resume the paused song\n`!stop` - Stop the current song\n`!leave` - Make bot leave voice channel',
                inline: false
            },
            {
                name: '🔊 **Volume Controls**',
                value: '`!volume` - Show current volume and commands\n`!volume [0-100]` - Set specific volume\n`!volume up/down` - Adjust by 10\n`!volume mute/unmute` - Mute/unmute',
                inline: false
            },
            {
                name: '❓ **Help & Info**',
                value: '`!help` - Show this help message',
                inline: false
            },
            {
                name: '📋 **How to Use**',
                value: '1. **Join a voice channel** first\n2. **Play music**: `!play memories`\n3. **Add more songs**: `!play shape of you` (adds to queue)\n4. **View queue**: `!queue`\n5. **Skip songs**: `!skip`\n6. **Control playback**: `!pause`, `!resume`, `!stop`',
                inline: false
            },
            {
                name: '🎯 **Queue System**',
                value: '• **First song**: Plays immediately\n• **Additional songs**: Added to queue\n• **Auto-play**: Songs play automatically in sequence\n• **Smart queue**: Each server has its own queue\n• **Error handling**: Automatically skips broken songs',
                inline: false
            },
            {
                name: '💡 **Tips**',
                value: '• Use specific song names for better results\n• You can search for songs before playing with `!search`\n• The bot remembers your queue even if you pause\n• Use `!clear` to start fresh\n• All commands work in any voice channel',
                inline: false
            }
        )
        .setFooter({ text: 'Powered by YouTube • Made with ❤️' })
        .setTimestamp();
}

// Button creation functions
function createMusicControlButtons(guildId = null) {
    let pauseLabel = '⏸️ Pause';
    let pauseStyle = ButtonStyle.Primary;
    
    // Check if music is paused to show correct button state
    if (guildId) {
        const player = players.get(guildId);
        if (player && player.state.status === 'paused') {
            pauseLabel = '▶️ Resume';
            pauseStyle = ButtonStyle.Success;
        }
    }
    
    const row1 = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('pause_resume')
                .setLabel(pauseLabel)
                .setStyle(pauseStyle),
            new ButtonBuilder()
                .setCustomId('skip')
                .setLabel('⏭️ Skip')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('previous')
                .setLabel('⏮️ Previous')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('stop')
                .setLabel('⏹️ Stop')
                .setStyle(ButtonStyle.Danger),
            new ButtonBuilder()
                .setCustomId('queue')
                .setLabel('📋 Queue')
                .setStyle(ButtonStyle.Success)
        );
    
    const row2 = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('volume')
                .setLabel('🔊 Volume')
                .setStyle(ButtonStyle.Primary)
        );
    
    return [row1, row2];
}

function createVolumeControlButtons(guildId = null) {
    const currentVolume = guildId ? getVolume(guildId) : 50;
    
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('vol_down')
                .setLabel('🔉 -10')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('vol_up')
                .setLabel('🔊 +10')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('vol_set')
                .setLabel(`🔊 ${currentVolume}%`)
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('vol_mute')
                .setLabel('🔇 Mute')
                .setStyle(ButtonStyle.Danger),
            new ButtonBuilder()
                .setCustomId('back_to_controls')
                .setLabel('🎵 Controls')
                .setStyle(ButtonStyle.Success)
        );
}

function createQueueManagementButtons() {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('shuffle')
                .setLabel('🔀 Shuffle')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('repeat')
                .setLabel('🔁 Repeat')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('clear')
                .setLabel('🗑️ Clear')
                .setStyle(ButtonStyle.Danger),
            new ButtonBuilder()
                .setCustomId('refresh_queue')
                .setLabel('🔄 Refresh')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('back_to_controls')
                .setLabel('🎵 Controls')
                .setStyle(ButtonStyle.Success)
        );
}

function createHelpButtons() {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('quick_start')
                .setLabel('🚀 Quick Start')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('show_commands')
                .setLabel('📚 All Commands')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('show_queue_help')
                .setLabel('📋 Queue Help')
                .setStyle(ButtonStyle.Success)
        );
}

function createQueueEmbed(queue, currentSong = null) {
    const embed = new EmbedBuilder()
        .setColor(0x0099ff)
        .setTitle('📋 Music Queue')
        .setTimestamp();

    if (queue.length === 0) {
        embed.setDescription('The queue is empty! Use `!play [song name]` to add songs.');
        return {
            embeds: [embed],
            components: [createQueueManagementButtons()]
        };
    }

    let description = '';
    if (currentSong) {
        description += `**🎵 Now Playing:** ${currentSong.title}\n\n`;
    }

    description += `**📋 Queue (${queue.length} songs):**\n`;
    
    queue.slice(0, 10).forEach((song, index) => {
        description += `${index + 1}. **${song.title}** - ${song.duration}\n`;
    });

    if (queue.length > 10) {
        description += `\n... and ${queue.length - 10} more songs`;
    }

    embed.setDescription(description);
    return {
        embeds: [embed],
        components: [createQueueManagementButtons()]
    };
}

// Queue management functions
function getCurrentSongIndex(guildId) {
    if (!currentSongIndex.has(guildId)) {
        currentSongIndex.set(guildId, 0);
    }
    return currentSongIndex.get(guildId);
}

function setCurrentSongIndex(guildId, index) {
    currentSongIndex.set(guildId, index);
}

function getPreviousSong(guildId) {
    const queue = getQueue(guildId);
    const currentIndex = getCurrentSongIndex(guildId);
    
    if (queue.length === 0) return null;
    
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;
    setCurrentSongIndex(guildId, previousIndex);
    return queue[previousIndex];
}

function getNextSongFromQueue(guildId) {
    const queue = getQueue(guildId);
    const currentIndex = getCurrentSongIndex(guildId);
    
    if (queue.length === 0) return null;
    
    const nextIndex = (currentIndex + 1) % queue.length;
    setCurrentSongIndex(guildId, nextIndex);
    return queue[nextIndex];
}

// Volume management functions
function getVolume(guildId) {
    if (!volumeSettings.has(guildId)) {
        volumeSettings.set(guildId, 50); // Default volume 50%
    }
    return volumeSettings.get(guildId);
}

function setVolume(guildId, volume) {
    // Clamp volume between 0 and 100
    const clampedVolume = Math.max(0, Math.min(100, volume));
    volumeSettings.set(guildId, clampedVolume);
    return clampedVolume;
}

// Queue management functions
function getQueue(guildId) {
    if (!queues.has(guildId)) {
        queues.set(guildId, []);
    }
    return queues.get(guildId);
}

function addToQueue(guildId, song) {
    const queue = getQueue(guildId);
    queue.push(song);
    return queue.length;
}

function getNextSong(guildId) {
    const queue = getQueue(guildId);
    return queue.shift(); // Remove and return first song
}

function clearQueue(guildId) {
    queues.set(guildId, []);
}

function getQueueLength(guildId) {
    return getQueue(guildId).length;
}

// Music functions
async function playNextSong(message) {
    const queue = getQueue(message.guild.id);
    if (queue.length === 0) {
        return;
    }

    const song = getNextSong(message.guild.id);
    if (!song) {
        message.reply('❌ No more songs in queue!');
        return;
    }
    
    const songUrl = song.url || (song.id ? `https://www.youtube.com/watch?v=${song.id}` : null);
    
    if (!songUrl) {
        message.reply('❌ Could not resolve a playable URL for the next song.');
        return playNextSong(message); // Try next song
    }

    const player = players.get(message.guild.id);
    if (!player) return;

    try {
        console.log('Playing next song:', song.title);
        
        // Use the enhanced YouTube streaming function
        const stream = await createYouTubeStream(songUrl);
        
        stream.on('error', (error) => {
            console.error('Stream error:', error);
            message.reply('❌ Error streaming the audio. Skipping to next song.');
            playNextSong(message);
        });
        
        const resource = createAudioResource(stream, {
            inputType: 'arbitrary',
            inlineVolume: true
        });
        
        // Set volume based on guild settings
        const volume = getVolume(message.guild.id);
        resource.volume.setVolume(volume / 100);
        
        // Store the resource for volume control
        currentResources.set(message.guild.id, resource);
        
        player.play(resource);

        const nowPlaying = createNowPlayingEmbed(song, songUrl, 'Queue', message.guild.id);
        message.channel.send(nowPlaying);

    } catch (error) {
        console.error('Error playing next song:', error);
        playNextSong(message); // Try next song
    }
}

async function playSong(message, songName) {
    const searchingMsg = await message.reply('🔍 Searching YouTube...');
    
    const results = await searchYouTube(songName);
    if (!results || results.length === 0) {
        return searchingMsg.edit('❌ No songs found! Try a different song name.');
    }

    const song = results.find(r => r.url || r.id) || results[0];
    const songUrl = song.url || (song.id ? `https://www.youtube.com/watch?v=${song.id}` : null);
    
    if (!songUrl) {
        return searchingMsg.edit('❌ Could not resolve a playable URL for this result.');
    }

    // Voice connection setup with retry logic
    let connection = voiceConnections.get(message.guild.id);
    if (!connection) {
        try {
            await searchingMsg.edit('🔗 Connecting to voice channel...');
            connection = await retryVoiceConnection(
                message.guild.id,
                message.member.voice.channel.id,
                message.guild.voiceAdapterCreator
            );
            voiceConnections.set(message.guild.id, connection);
            
            // Add connection error handling
            connection.on('error', (error) => {
                console.error('Voice connection error:', error);
                voiceConnections.delete(message.guild.id);
                players.delete(message.guild.id);
            });
            
            // Add connection state handling
            connection.on('stateChange', (oldState, newState) => {
                console.log(`Voice connection state changed: ${oldState.status} -> ${newState.status}`);
                if (newState.status === 'disconnected') {
                    voiceConnections.delete(message.guild.id);
                    players.delete(message.guild.id);
                }
            });
            
        } catch (connectionError) {
            console.error('Failed to join voice channel:', connectionError);
            return searchingMsg.edit('❌ Failed to join voice channel after multiple attempts. Please check your internet connection and try again!');
        }
    }

    // Audio player setup
    let player = players.get(message.guild.id);
    if (!player) {
        player = createAudioPlayer();
        players.set(message.guild.id, player);
        
        try {
            connection.subscribe(player);
        } catch (subscribeError) {
            console.error('Failed to subscribe player to connection:', subscribeError);
            return searchingMsg.edit('❌ Failed to setup audio player. Please try again!');
        }
        
        player.on('error', (error) => {
            console.error('Audio player error:', error);
            message.reply('❌ Error with audio player. Please try again.');
        });

        // Auto-play next song when current song ends
        player.on('stateChange', (oldState, newState) => {
            if (oldState.status === 'playing' && newState.status === 'idle') {
                playNextSong(message);
            }
        });
    }

    // Check if something is already playing
    if (player.state.status === 'playing' || player.state.status === 'buffering') {
        const position = addToQueue(message.guild.id, song);
        const embed = new EmbedBuilder()
            .setColor(0x00ff00)
            .setTitle('🎵 Added to Queue')
            .setDescription(`**${song.title}** has been added to the queue (Position: ${position})`)
            .setThumbnail(song.thumbnail)
            .setFooter({ text: 'Powered by YouTube' })
            .setTimestamp();
        
        return searchingMsg.edit({ content: '', embeds: [embed] });
    }

    // Play immediately if nothing is playing
    try {
        console.log('Creating stream for URL:', songUrl);
        
        // Use the enhanced YouTube streaming function
        const stream = await createYouTubeStream(songUrl);
        
        stream.on('error', (error) => {
            console.error('Stream error:', error);
            message.reply('❌ Error streaming the audio. The video might be unavailable.');
            player.stop();
        });
        
        const resource = createAudioResource(stream, {
            inputType: 'arbitrary',
            inlineVolume: true
        });
        
        // Set volume based on guild settings
        const volume = getVolume(message.guild.id);
        resource.volume.setVolume(volume / 100);
        
        // Store the resource for volume control
        currentResources.set(message.guild.id, resource);
        
        player.play(resource);

        const nowPlaying = createNowPlayingEmbed(song, songUrl, message.author.username, message.guild.id);
        searchingMsg.edit(nowPlaying);

    } catch (error) {
        console.error('Error playing song:', error);
        searchingMsg.edit('❌ Error playing the song. Please try again!');
    }
}

async function searchSongs(message, songName) {
    const searchingMsg = await message.reply('🔍 Searching YouTube...');
    
    const results = await searchYouTube(songName);
    if (!results || results.length === 0) {
        return searchingMsg.edit('❌ No songs found for that search!');
    }

    const embed = createSearchEmbed(songName, results);
    searchingMsg.edit({ content: '', embeds: [embed] });
}

// Command handlers
function handlePlayCommand(message) {
    const songName = message.content.slice(6).trim();
    if (!songName) {
        return message.reply('❌ Please provide a song name! Usage: `!play song name`');
    }
    return playSong(message, songName);
}

function handleSearchCommand(message) {
    const songName = message.content.slice(8).trim();
    if (!songName) {
        return message.reply('❌ Please provide a song name! Usage: `!search song name`');
    }
    return searchSongs(message, songName);
}

function handleStopCommand(message) {
    const player = players.get(message.guild.id);
    if (player) {
        player.stop();
        message.reply('⏹️ Music stopped!');
    } else {
        message.reply('❌ No music is currently playing!');
    }
}

function handlePauseCommand(message) {
    const player = players.get(message.guild.id);
    if (player) {
        player.pause();
        message.reply('⏸️ Music paused!');
    } else {
        message.reply('❌ No music is currently playing!');
    }
}

function handleResumeCommand(message) {
    const player = players.get(message.guild.id);
    if (player) {
        player.unpause();
        message.reply('▶️ Music resumed!');
    } else {
        message.reply('❌ No music is currently playing!');
    }
}

function handleLeaveCommand(message) {
    const connection = voiceConnections.get(message.guild.id);
    if (connection) {
        try {
            connection.destroy();
            voiceConnections.delete(message.guild.id);
            players.delete(message.guild.id);
            clearQueue(message.guild.id);
            message.reply('👋 Left the voice channel!');
        } catch (error) {
            console.error('Error leaving voice channel:', error);
            message.reply('❌ Error leaving voice channel, but cleaned up resources.');
        }
    } else {
        message.reply('❌ I\'m not in a voice channel!');
    }
}

function handleQueueCommand(message) {
    const queue = getQueue(message.guild.id);
    const player = players.get(message.guild.id);
    let currentSong = null;
    
    // Try to get current song info (this is a simplified approach)
    if (player && player.state.status === 'playing') {
        currentSong = { title: 'Currently Playing Song' }; // In a real implementation, you'd store this
    }
    
    const embed = createQueueEmbed(queue, currentSong);
    message.reply({ embeds: [embed] });
}

function handleSkipCommand(message) {
    const player = players.get(message.guild.id);
    if (!player) {
        return message.reply('❌ No music is currently playing!');
    }
    
    if (player.state.status === 'playing' || player.state.status === 'buffering') {
        player.stop(); // This will trigger the stateChange event and play next song
        message.reply('⏭️ Skipped current song!');
    } else {
        message.reply('❌ No music is currently playing!');
    }
}

function handleClearCommand(message) {
    const queueLength = getQueueLength(message.guild.id);
    clearQueue(message.guild.id);
    message.reply(`🗑️ Cleared ${queueLength} songs from the queue!`);
}

function handleVolumeCommand(message) {
    const args = message.content.slice(8).trim().split(' ');
    const command = args[0];
    
    if (!command) {
        const currentVolume = getVolume(message.guild.id);
        return message.reply(`🔊 Current volume: **${currentVolume}%**\n\n**Volume Commands:**\n\`!volume [0-100]\` - Set specific volume\n\`!volume up\` - Increase by 10\n\`!volume down\` - Decrease by 10\n\`!volume mute\` - Mute (0%)\n\`!volume unmute\` - Unmute (50%)`);
    }
    
    const player = players.get(message.guild.id);
    if (!player) {
        return message.reply('❌ No music is currently playing!');
    }
    
    let newVolume;
    let response;
    
    switch (command.toLowerCase()) {
        case 'up':
            newVolume = setVolume(message.guild.id, getVolume(message.guild.id) + 10);
            response = `🔊 Volume increased to **${newVolume}%**`;
            break;
        case 'down':
            newVolume = setVolume(message.guild.id, getVolume(message.guild.id) - 10);
            response = `🔉 Volume decreased to **${newVolume}%**`;
            break;
        case 'mute':
            newVolume = setVolume(message.guild.id, 0);
            response = `🔇 Volume muted (**${newVolume}%**)`;
            break;
        case 'unmute':
            newVolume = setVolume(message.guild.id, 50);
            response = `🔊 Volume unmuted (**${newVolume}%**)`;
            break;
        default:
            const volumeNum = parseInt(command);
            if (isNaN(volumeNum) || volumeNum < 0 || volumeNum > 100) {
                return message.reply('❌ Please provide a valid volume between 0 and 100!');
            }
            newVolume = setVolume(message.guild.id, volumeNum);
            response = `🔊 Volume set to **${newVolume}%**`;
            break;
    }
    
    // Update volume of currently playing audio if any
    const resource = currentResources.get(message.guild.id);
    if (resource && resource.volume) {
        resource.volume.setVolume(newVolume / 100);
    }
    
    message.reply(response);
}

// Event handlers
client.once('clientReady', () => {
    console.log(`✅ Bot is online! Logged in as ${client.user.tag}`);
    console.log(`📊 Bot is in ${client.guilds.cache.size} servers`);
    console.log('🎵 Music Bot is ready! Type !help in Discord to see all commands.');
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // Check voice channel for music commands
    if (message.content.startsWith('!play') || message.content.startsWith('!search')) {
        if (!message.member.voice.channel) {
            return message.reply('❌ You need to be in a voice channel to use music commands!\n\n**Quick Start:**\n1. Join a voice channel\n2. Type `!play [song name]`\n3. Type `!help` for all commands');
        }
    }

    // Welcome message for first-time users
    if (message.content === '!music' || message.content === '!start') {
        const welcomeEmbed = new EmbedBuilder()
            .setColor(0x00ff00)
            .setTitle('🎵 Welcome to Music Bot!')
            .setDescription('Ready to play some music? Here\'s how to get started:')
            .addFields(
                { name: '🚀 Quick Start', value: '1. Join a voice channel\n2. Type `!play [song name]`\n3. Enjoy the music!', inline: false },
                { name: '📚 All Commands', value: 'Type `!help` to see all available commands', inline: false },
                { name: '💡 Example', value: '`!play memories` - Plays Maroon 5\'s "Memories"', inline: false }
            )
            .setFooter({ text: 'Powered by YouTube' })
            .setTimestamp();
        
        return message.reply({ embeds: [welcomeEmbed] });
    }

    // Command routing
    if (message.content.startsWith('!play ')) {
        return handlePlayCommand(message);
    }
    
    if (message.content.startsWith('!search ')) {
        return handleSearchCommand(message);
    }
    
    if (message.content === '!queue') {
        return handleQueueCommand(message);
    }
    
    if (message.content === '!skip') {
        return handleSkipCommand(message);
    }
    
    if (message.content === '!clear') {
        return handleClearCommand(message);
    }
    
    if (message.content === '!stop') {
        return handleStopCommand(message);
    }
    
    if (message.content === '!pause') {
        return handlePauseCommand(message);
    }
    
    if (message.content === '!resume') {
        return handleResumeCommand(message);
    }
    
    if (message.content === '!leave') {
        return handleLeaveCommand(message);
    }
    
    if (message.content.startsWith('!volume') || message.content.startsWith('!vol')) {
        return handleVolumeCommand(message);
    }
    
    if (message.content === '!help') {
        const helpDisplay = createHelpEmbed();
        return message.reply(helpDisplay);
    }
});

// Button interaction handler
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;

    const { customId } = interaction;
    const guildId = interaction.guild.id;

    try {
        switch (customId) {
            case 'pause_resume':
                const player = players.get(guildId);
                if (!player) {
                    return interaction.reply({ content: '❌ No music is currently playing!', ephemeral: true });
                }

                if (player.state.status === 'playing') {
                    player.pause();
                    const updatedButtons = createMusicControlButtons(guildId);
                    interaction.update({ 
                        content: '⏸️ Music paused! Click the button again to resume.',
                        components: updatedButtons
                    });
                } else if (player.state.status === 'paused') {
                    player.unpause();
                    const updatedButtons = createMusicControlButtons(guildId);
                    interaction.update({ 
                        content: '▶️ Music resumed!',
                        components: updatedButtons
                    });
                } else {
                    interaction.reply('❌ No music is currently playing! Use `!play [song name]` to start music.');
                }
                break;

            case 'skip':
                const skipPlayer = players.get(guildId);
                if (!skipPlayer) {
                    return interaction.reply({ content: '❌ No music is currently playing!', ephemeral: true });
                }
                
                if (skipPlayer.state.status === 'playing' || skipPlayer.state.status === 'buffering') {
                    skipPlayer.stop();
                    interaction.reply('⏭️ Skipped current song!');
                } else {
                    interaction.reply('❌ No music is currently playing!');
                }
                break;

            case 'previous':
                const prevPlayer = players.get(guildId);
                if (!prevPlayer) {
                    return interaction.reply({ content: '❌ No music is currently playing!', ephemeral: true });
                }

                const previousSong = getPreviousSong(guildId);
                if (!previousSong) {
                    return interaction.reply({ content: '❌ No previous song available!', ephemeral: true });
                }

                // Stop current song and play previous
                prevPlayer.stop();
                interaction.reply('⏮️ Playing previous song!');
                break;

            case 'stop':
                const stopPlayer = players.get(guildId);
                if (!stopPlayer) {
                    return interaction.reply({ content: '❌ No music is currently playing!', ephemeral: true });
                }
                
                stopPlayer.stop();
                interaction.reply('⏹️ Music stopped!');
                break;

            case 'queue':
                const queue = getQueue(guildId);
                const currentPlayer = players.get(guildId);
                let currentSong = null;
                
                if (currentPlayer && currentPlayer.state.status === 'playing') {
                    currentSong = { title: 'Currently Playing Song' };
                }
                
                const queueDisplay = createQueueEmbed(queue, currentSong);
                interaction.reply(queueDisplay);
                break;

            case 'shuffle':
                const shuffleQueue = getQueue(guildId);
                if (shuffleQueue.length === 0) {
                    return interaction.reply({ content: '❌ Queue is empty! Add songs first.', ephemeral: true });
                }

                // Fisher-Yates shuffle algorithm
                for (let i = shuffleQueue.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffleQueue[i], shuffleQueue[j]] = [shuffleQueue[j], shuffleQueue[i]];
                }

                // Reset current song index to 0
                setCurrentSongIndex(guildId, 0);
                interaction.reply('🔀 Queue shuffled!');
                break;

            case 'repeat':
                // Toggle repeat mode
                const repeatMode = !repeatModes.get(guildId);
                repeatModes.set(guildId, repeatMode);
                
                if (repeatMode) {
                    interaction.reply('🔁 Repeat mode enabled! Current song will repeat.');
                } else {
                    interaction.reply('🔁 Repeat mode disabled!');
                }
                break;

            case 'clear':
                const queueLength = getQueueLength(guildId);
                clearQueue(guildId);
                interaction.reply(`🗑️ Cleared ${queueLength} songs from the queue!`);
                break;

            case 'refresh_queue':
                const refreshQueue = getQueue(guildId);
                const refreshPlayer = players.get(guildId);
                let refreshCurrentSong = null;
                
                if (refreshPlayer && refreshPlayer.state.status === 'playing') {
                    refreshCurrentSong = { title: 'Currently Playing Song' };
                }
                
                const refreshQueueDisplay = createQueueEmbed(refreshQueue, refreshCurrentSong);
                interaction.update(refreshQueueDisplay);
                break;

            case 'volume':
                const volumeEmbed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle('🔊 Volume Controls')
                    .setDescription(`Current volume: **${getVolume(guildId)}%**\n\nUse the buttons below to adjust volume!`)
                    .setFooter({ text: 'Powered by YouTube' })
                    .setTimestamp();
                
                interaction.reply({
                    embeds: [volumeEmbed],
                    components: [createVolumeControlButtons(guildId)]
                });
                break;

            case 'vol_down':
                const downVolume = setVolume(guildId, getVolume(guildId) - 10);
                const downResource = currentResources.get(guildId);
                
                if (downResource && downResource.volume) {
                    downResource.volume.setVolume(downVolume / 100);
                }
                
                interaction.update({
                    content: `🔉 Volume decreased to **${downVolume}%**`,
                    components: [createVolumeControlButtons(guildId)]
                });
                break;

            case 'vol_up':
                const upVolume = setVolume(guildId, getVolume(guildId) + 10);
                const upResource = currentResources.get(guildId);
                
                if (upResource && upResource.volume) {
                    upResource.volume.setVolume(upVolume / 100);
                }
                
                interaction.update({
                    content: `🔊 Volume increased to **${upVolume}%**`,
                    components: [createVolumeControlButtons(guildId)]
                });
                break;

            case 'vol_mute':
                const muteVolume = setVolume(guildId, 0);
                const muteResource = currentResources.get(guildId);
                
                if (muteResource && muteResource.volume) {
                    muteResource.volume.setVolume(0);
                }
                
                interaction.update({
                    content: `🔇 Volume muted (**${muteVolume}%**)`,
                    components: [createVolumeControlButtons(guildId)]
                });
                break;

            case 'vol_set':
                const currentVol = getVolume(guildId);
                interaction.reply({ 
                    content: `🔊 Current volume: **${currentVol}%**\n\nUse \`!volume [0-100]\` to set a specific volume!`, 
                    ephemeral: true 
                });
                break;

            case 'back_to_controls':
                const controlsEmbed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle('🎵 Music Controls')
                    .setDescription('Use the buttons below to control the music!')
                    .setFooter({ text: 'Powered by YouTube' })
                    .setTimestamp();
                
                interaction.update({
                    embeds: [controlsEmbed],
                    components: createMusicControlButtons()
                });
                break;

            case 'quick_start':
                const quickStartEmbed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle('🚀 Quick Start Guide')
                    .setDescription('Get started with the music bot in 3 easy steps!')
                    .addFields(
                        { name: 'Step 1', value: 'Join a voice channel', inline: true },
                        { name: 'Step 2', value: 'Type `!play [song name]`', inline: true },
                        { name: 'Step 3', value: 'Enjoy the music!', inline: true },
                        { name: 'Example', value: '`!play memories` - Plays Maroon 5\'s "Memories"', inline: false },
                        { name: 'Add More Songs', value: 'Type `!play [another song]` to add to queue', inline: false }
                    )
                    .setFooter({ text: 'Powered by YouTube' })
                    .setTimestamp();
                
                interaction.reply({ embeds: [quickStartEmbed] });
                break;

            case 'show_commands':
                const commandsEmbed = new EmbedBuilder()
                    .setColor(0x0099ff)
                    .setTitle('📚 All Commands')
                    .setDescription('Here are all available commands:')
                    .addFields(
                        { name: '🎵 Music Commands', value: '`!play [song]` - Play/add to queue\n`!search [song]` - Search songs\n`!queue` - Show queue', inline: true },
                        { name: '⏯️ Controls', value: '`!pause` - Pause\n`!resume` - Resume\n`!stop` - Stop\n`!skip` - Skip', inline: true },
                        { name: '🔧 Management', value: '`!clear` - Clear queue\n`!leave` - Leave channel\n`!help` - Show help', inline: true }
                    )
                    .setFooter({ text: 'Powered by YouTube' })
                    .setTimestamp();
                
                interaction.reply({ embeds: [commandsEmbed] });
                break;

            case 'show_queue_help':
                const queueHelpEmbed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle('📋 Queue System Help')
                    .setDescription('Learn how the queue system works!')
                    .addFields(
                        { name: 'How It Works', value: '• First song plays immediately\n• Additional songs are added to queue\n• Songs play automatically in sequence', inline: false },
                        { name: 'Queue Commands', value: '• `!queue` - View current queue\n• `!skip` - Skip to next song\n• `!clear` - Clear entire queue', inline: false },
                        { name: 'Smart Features', value: '• Auto-play next song when current ends\n• Each server has its own queue\n• Error handling skips broken songs', inline: false }
                    )
                    .setFooter({ text: 'Powered by YouTube' })
                    .setTimestamp();
                
                interaction.reply({ embeds: [queueHelpEmbed] });
                break;

            default:
                interaction.reply({ content: '❌ Unknown button interaction!', ephemeral: true });
        }
    } catch (error) {
        console.error('Button interaction error:', error);
        interaction.reply({ content: '❌ An error occurred while processing your request!', ephemeral: true });
    }
});

client.on('error', (error) => {
    console.error('❌ Discord client error:', error);
});

// Cleanup function
function cleanup() {
    console.log('\n🛑 Shutting down bot...');
    voiceConnections.forEach((connection, guildId) => {
        try {
            connection.destroy();
            console.log(`Cleaned up voice connection for guild ${guildId}`);
        } catch (error) {
            console.error(`Error cleaning up voice connection for guild ${guildId}:`, error);
        }
    });
    voiceConnections.clear();
    players.clear();
    queues.clear();
    if (currentSongIndex) currentSongIndex.clear();
    if (repeatModes) repeatModes.clear();
    if (volumeSettings) volumeSettings.clear();
    if (currentResources) currentResources.clear();
}

process.on('SIGINT', () => {
    cleanup();
    client.destroy();
    process.exit(0);
});

process.on('SIGTERM', () => {
    cleanup();
    client.destroy();
    process.exit(0);
});

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    cleanup();
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    cleanup();
    process.exit(1);
});

// Start the bot
client.login(process.env.DISCORD_TOKEN);