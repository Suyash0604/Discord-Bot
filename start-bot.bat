@echo off
echo Starting Discord Music Bot with PM2...
pm2 start ecosystem.config.js
echo Bot started! Use 'pm2 status' to check status
echo Use 'pm2 logs discord-music-bot' to view logs
echo Use 'pm2 stop discord-music-bot' to stop the bot
pause


