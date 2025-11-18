# TikTok Video Splitter Agent - Setup Guide

This guide will walk you through setting up the TikTok Video Splitter Agent from scratch.

## Quick Start Checklist

- [ ] Node.js 18+ installed
- [ ] FFmpeg installed
- [ ] TikTok Developer account created
- [ ] TikTok app registered
- [ ] Access token obtained
- [ ] Dependencies installed
- [ ] Environment configured
- [ ] Video uploaded
- [ ] Agent tested

## Step 1: System Requirements

### Install Node.js (if not already installed)

Check if Node.js is installed:
```bash
node --version
```

If not installed, download from [nodejs.org](https://nodejs.org/) or use a package manager:

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# macOS
brew install node

# Amazon Linux 2023
sudo dnf install nodejs
```

### Install FFmpeg

FFmpeg is required for video processing:

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install ffmpeg

# macOS
brew install ffmpeg

# Amazon Linux 2023
sudo dnf install ffmpeg

# Verify installation
ffmpeg -version
```

## Step 2: TikTok Developer Setup

### Create a TikTok Developer Account

1. Go to [https://developers.tiktok.com/](https://developers.tiktok.com/)
2. Click "Get Started" or "Sign In"
3. Log in with your TikTok account (or create one)
4. Complete the developer registration

### Register Your Application

1. Go to your [TikTok Developer Dashboard](https://developers.tiktok.com/apps)
2. Click "Create an app" or "Add app"
3. Fill in the required information:
   - **App name**: TikTok Video Splitter Agent (or your choice)
   - **Description**: Automated video posting agent
   - **Category**: Choose appropriate category
   - **Redirect URI**: `http://localhost:3000/callback` (for testing)

4. Submit and wait for approval (may take a few minutes to hours)

### Enable Content Posting API

1. In your app dashboard, go to "Products"
2. Find "Content Posting API" and click "Add product"
3. Wait for approval (usually instant for development mode)

### Generate Credentials

1. In your app settings, note your:
   - **Client Key** (also called App ID)
   - **Client Secret**

2. These will be used in your `.env` file

## Step 3: Get Access Token

TikTok uses OAuth 2.0 for authentication. You need an access token:

### Option A: Manual Token (Quickest for Testing)

1. Go to your app's "Authorization" section
2. Click "Generate Token"
3. Authorize your account
4. Copy the access token (it starts with `act.`)
5. Note: This token may expire after a period

### Option B: OAuth Flow (Production)

For production use, implement the full OAuth flow:

1. User authorization URL:
   ```
   https://www.tiktok.com/v2/auth/authorize/
   ?client_key=YOUR_CLIENT_KEY
   &scope=user.info.basic,video.publish,video.upload
   &response_type=code
   &redirect_uri=YOUR_REDIRECT_URI
   ```

2. Exchange code for token (after user authorizes)
3. Store and refresh token as needed

See [TikTok OAuth documentation](https://developers.tiktok.com/doc/oauth-user-access-token-management) for details.

## Step 4: Project Setup

### Clone/Download the Project

```bash
cd /path/to/your/workspace
# If using git
git clone <repository-url>
cd tiktok-video-splitter-agent

# Or if you have the files already
cd tiktok-video-splitter-agent
```

### Install Dependencies

```bash
npm install
```

This will install:
- `fluent-ffmpeg` - FFmpeg wrapper for Node.js
- `node-cron` - Task scheduler
- `axios` - HTTP client for TikTok API
- `form-data` - For multipart uploads
- `dotenv` - Environment variable management

## Step 5: Configuration

### Create Environment File

```bash
cp .env.example .env
```

### Edit `.env` File

Open `.env` in your favorite editor and fill in your details:

```env
# TikTok API Configuration (REQUIRED)
TIKTOK_CLIENT_KEY=your_client_key_from_tiktok_dashboard
TIKTOK_CLIENT_SECRET=your_client_secret_from_tiktok_dashboard
TIKTOK_ACCESS_TOKEN=your_access_token_starts_with_act

# Video Configuration (REQUIRED)
INPUT_VIDEO_PATH=./videos/input/my_video.mp4
OUTPUT_DIRECTORY=./videos/output

# Scheduling (OPTIONAL - defaults shown)
POST_TIME_PART1=12:00
POST_TIME_PART2=13:00
POST_TIME_PART3=14:00

# Timezone (OPTIONAL - default is America/New_York)
TIMEZONE=America/New_York

# Post Settings (OPTIONAL)
POST_TITLE=My Awesome Video Series
POST_HASHTAGS=trending,viral,fyp
```

**Important**: Replace the placeholder values with your actual credentials!

## Step 6: Upload Your Video

1. Place your video in the `videos/input/` directory:
   ```bash
   # Example
   cp ~/Downloads/my_video.mp4 videos/input/
   ```

2. Update `INPUT_VIDEO_PATH` in `.env` to match your filename:
   ```env
   INPUT_VIDEO_PATH=./videos/input/my_video.mp4
   ```

### Video Requirements

- **Format**: MP4 recommended (H.264 video, AAC audio)
- **Size**: Under 287.6 MB per part (so under ~860MB total)
- **Duration**: Minimum 3 seconds (after splitting, each part should be ≥1s)
- **Resolution**: 720p or 1080p recommended
- **Aspect Ratio**: 9:16 (vertical) recommended for TikTok

## Step 7: Test the Setup

### Test Video Splitting Only

```bash
# Run just to test video splitting (without posting)
node -e "import('./src/videoSplitter.js').then(m => new m.default('./videos/input/my_video.mp4', './videos/output').splitIntoThreeParts())"
```

Check `videos/output/` for the 3 split parts.

### Test Full Agent (Test Mode)

```bash
npm start -- --test
```

This will:
1. Split the video
2. Immediately attempt to post Part 1 to TikTok
3. Exit after posting

Check your TikTok account to verify the post appeared.

## Step 8: Run in Production Mode

Once testing is successful, run the agent normally:

```bash
npm start
```

The agent will:
1. Split your video into 3 parts
2. Schedule posts for 12pm, 1pm, and 2pm (or your configured times)
3. Run continuously, posting every day at those times
4. Keep running until you stop it (Ctrl+C)

### Keep Agent Running 24/7

Use PM2 process manager:

```bash
# Install PM2 globally
npm install -g pm2

# Start agent
pm2 start src/index.js --name tiktok-agent

# Agent will now run in background

# View logs
pm2 logs tiktok-agent

# Stop agent
pm2 stop tiktok-agent

# Restart agent
pm2 restart tiktok-agent

# Make agent start on system boot
pm2 startup
pm2 save
```

## Troubleshooting

### "FFmpeg not found"

**Solution**: Install FFmpeg (see Step 1) and verify with `ffmpeg -version`

### "TikTok authentication failed"

**Causes**:
- Access token expired
- Invalid credentials
- Wrong scope permissions

**Solution**:
1. Verify your credentials in `.env`
2. Generate a new access token
3. Ensure token has `video.upload` and `video.publish` scopes

### "Video file not found"

**Solution**:
- Check video path in `.env`
- Verify file exists: `ls videos/input/`
- Try absolute path instead of relative

### "Error splitting video"

**Causes**:
- Video format not supported
- FFmpeg not installed correctly
- Corrupted video file

**Solution**:
1. Convert video to MP4: `ffmpeg -i input.mov -c:v libx264 -c:a aac output.mp4`
2. Test FFmpeg: `ffmpeg -i videos/input/my_video.mp4`

### "Cannot connect to TikTok API"

**Solution**:
- Check internet connection
- Verify TikTok API is not down: [status.tiktok.com](https://status.tiktok.com)
- Check if your IP is blocked (try different network)

### "Posts not appearing at scheduled time"

**Solution**:
- Verify system time is correct: `date`
- Check timezone in `.env`
- Ensure agent is running: `pm2 status` or check terminal
- Check logs for errors

## Next Steps

### Customize Your Setup

1. **Change post times**: Edit `POST_TIME_PART1`, `POST_TIME_PART2`, `POST_TIME_PART3` in `.env`
2. **Update title/hashtags**: Edit `POST_TITLE` and `POST_HASHTAGS`
3. **Switch video**: Replace file in `videos/input/` and restart agent
4. **Multiple videos**: Create separate instances with different `.env` files

### Monitor Performance

```bash
# View logs
pm2 logs tiktok-agent

# Check post history
cat videos/output/post_log.json
```

### Security Best Practices

1. **Never commit `.env`** - Already in `.gitignore`
2. **Rotate access tokens** regularly
3. **Use environment variables** in production
4. **Restrict file permissions**: `chmod 600 .env`

## Support

- **TikTok API Docs**: [developers.tiktok.com/doc](https://developers.tiktok.com/doc)
- **FFmpeg Docs**: [ffmpeg.org/documentation.html](https://ffmpeg.org/documentation.html)
- **Node.js Docs**: [nodejs.org/docs](https://nodejs.org/docs)

## Appendix: Useful Commands

```bash
# Check if agent is running
ps aux | grep "node src/index.js"

# Kill all node processes (be careful!)
pkill -f "node src/index.js"

# Test TikTok API connectivity
curl https://open.tiktokapis.com/v2/oauth/token/info/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Check video info
ffprobe -v error -show_format -show_streams videos/input/my_video.mp4

# Convert video to TikTok-friendly format
ffmpeg -i input.mov -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k output.mp4
```

---

You're all set! Your TikTok Video Splitter Agent should now be running and posting videos automatically.
