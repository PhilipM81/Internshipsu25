# TikTok Video Splitter Agent

An automated agent that splits a video into 3 equal parts and posts them on TikTok at scheduled times daily.

## Features

- **Automatic Video Splitting**: Splits any video into 3 equal parts using FFmpeg
- **Scheduled Posting**: Posts Part 1 at 12pm, Part 2 at 1pm, Part 3 at 2pm (configurable)
- **Daily Automation**: Runs continuously, posting the same video parts every day
- **TikTok API Integration**: Uses official TikTok API for video uploads
- **Configurable**: Easy to customize timing, titles, and hashtags
- **Logging**: Tracks all posts with timestamps and status

## Prerequisites

- Node.js 18+ installed
- FFmpeg installed on your system
- TikTok Developer account and API credentials
- A video file to split and post

## Installation

1. **Install FFmpeg** (required for video processing):
   ```bash
   # On Ubuntu/Debian
   sudo apt-get update && sudo apt-get install ffmpeg

   # On macOS
   brew install ffmpeg

   # On Amazon Linux 2023
   sudo dnf install ffmpeg
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your credentials:
   ```env
   TIKTOK_CLIENT_KEY=your_client_key_here
   TIKTOK_CLIENT_SECRET=your_client_secret_here
   TIKTOK_ACCESS_TOKEN=your_access_token_here

   INPUT_VIDEO_PATH=./videos/input/your_video.mp4
   OUTPUT_DIRECTORY=./videos/output

   POST_TIME_PART1=12:00
   POST_TIME_PART2=13:00
   POST_TIME_PART3=14:00

   TIMEZONE=America/New_York
   ```

4. **Add your video**:
   Place your video file in the `videos/input/` directory and update the `INPUT_VIDEO_PATH` in `.env`

## Getting TikTok API Credentials

1. Go to [TikTok Developers](https://developers.tiktok.com/)
2. Create a new app
3. Enable "Content Posting API" access
4. Generate OAuth 2.0 credentials
5. Get an access token with `video.upload` and `video.publish` scopes

For detailed instructions, see [TikTok's API documentation](https://developers.tiktok.com/doc/content-posting-api-get-started).

## Usage

### Standard Mode (Scheduled Posts)

Run the agent to schedule daily posts:

```bash
npm start
```

The agent will:
1. Split your video into 3 equal parts
2. Schedule posts for 12pm, 1pm, and 2pm (or your configured times)
3. Run continuously, posting the same parts every day
4. Keep running until you stop it (Ctrl+C)

### Test Mode

Test posting without waiting for scheduled time:

```bash
node src/index.js --test
```

This will immediately post Part 1 to verify everything works.

## Configuration

All settings are in the `.env` file:

| Variable | Description | Default |
|----------|-------------|---------|
| `TIKTOK_CLIENT_KEY` | TikTok API client key | Required |
| `TIKTOK_CLIENT_SECRET` | TikTok API client secret | Required |
| `TIKTOK_ACCESS_TOKEN` | TikTok API access token | Required |
| `INPUT_VIDEO_PATH` | Path to your video file | `./videos/input/video.mp4` |
| `OUTPUT_DIRECTORY` | Where to save split videos | `./videos/output` |
| `POST_TIME_PART1` | Time to post Part 1 (HH:MM) | `12:00` |
| `POST_TIME_PART2` | Time to post Part 2 (HH:MM) | `13:00` |
| `POST_TIME_PART3` | Time to post Part 3 (HH:MM) | `14:00` |
| `TIMEZONE` | Your timezone | `America/New_York` |
| `POST_TITLE` | Base title for posts | `My Video Series` |
| `POST_HASHTAGS` | Comma-separated hashtags | `viral,trending` |

## Project Structure

```
tiktok-video-splitter-agent/
├── src/
│   ├── index.js           # Main application entry point
│   ├── videoSplitter.js   # Video splitting logic
│   ├── tiktokClient.js    # TikTok API integration
│   ├── scheduler.js       # Scheduling and posting logic
│   └── config.js          # Configuration management
├── videos/
│   ├── input/             # Place your input videos here
│   └── output/            # Split videos are saved here
├── .env                   # Your configuration (create from .env.example)
├── .env.example           # Example configuration
├── package.json           # Node.js dependencies
└── README.md              # This file
```

## How It Works

1. **Video Splitting**: The agent uses FFmpeg to split your video into 3 equal parts
2. **Scheduling**: Node-cron schedules posts at your specified times
3. **TikTok Upload**: Each part is uploaded via TikTok's Content Posting API
4. **Daily Repeat**: After posting all 3 parts, the schedule resets for the next day

## Troubleshooting

### Video file not found
- Ensure your video is in the `videos/input/` directory
- Check the `INPUT_VIDEO_PATH` in your `.env` file
- Use absolute paths if relative paths don't work

### FFmpeg not found
- Install FFmpeg using the instructions in the Installation section
- Verify installation: `ffmpeg -version`

### TikTok authentication failed
- Verify your credentials in the `.env` file
- Ensure your access token hasn't expired
- Check that your app has the required permissions

### Posts not appearing at scheduled time
- Check your system time is correct
- Verify the timezone setting in `.env`
- Ensure the agent is running continuously

## Running in Production

To keep the agent running 24/7, use a process manager like PM2:

```bash
# Install PM2
npm install -g pm2

# Start the agent
pm2 start src/index.js --name tiktok-agent

# View logs
pm2 logs tiktok-agent

# Stop the agent
pm2 stop tiktok-agent
```

## Privacy & Security

- Keep your `.env` file secure and never commit it to version control
- The `.gitignore` file is configured to exclude sensitive files
- Video files are stored locally and not shared

## Limitations

- TikTok API has rate limits - check their documentation
- Video must be in a supported format (MP4 recommended)
- Maximum video length depends on your TikTok account type
- Requires continuous internet connection

## License

ISC

## Support

For issues with:
- **This agent**: Open an issue on GitHub
- **TikTok API**: See [TikTok Developer Support](https://developers.tiktok.com/support)
- **FFmpeg**: See [FFmpeg documentation](https://ffmpeg.org/documentation.html)

## Disclaimer

This tool is for educational purposes. Ensure you comply with TikTok's Terms of Service and Community Guidelines when using automated posting.