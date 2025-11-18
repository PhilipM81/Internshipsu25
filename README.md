# TikTok Auto-Poster Agent

An automated system that splits uploaded videos into 3 equal parts and posts them to TikTok daily at scheduled times (12pm, 1pm, 2pm).

## 🎯 Features

- **Video Upload Interface**: Easy-to-use web interface for uploading videos
- **Automatic Video Splitting**: Uses FFmpeg to split videos into 3 equal parts
- **Scheduled Posting**: Automatically posts clips at 12pm, 1pm, and 2pm daily
- **Queue Management**: Handles multiple videos in rotation
- **Status Dashboard**: View upload history and posting schedule
- **Browser Automation**: Uses Playwright to automate TikTok posting

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Video Processing**: FFmpeg-based video splitting
- **Scheduling**: node-cron for daily automated posts
- **TikTok Automation**: Playwright for browser automation
- **Storage**: File-based system for videos and metadata

### Frontend (React + Tailwind CSS)
- **Upload Interface**: Drag-and-drop video upload
- **Schedule Dashboard**: View posting schedule and status
- **Real-time Stats**: Track uploaded, posted, and pending clips

## 📋 Prerequisites

- Node.js 18+ and npm
- FFmpeg installed on your system
- TikTok account credentials

## 🚀 Installation

### 1. Install FFmpeg

**Linux (Amazon Linux 2023):**
```bash
sudo dnf install -y ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
Download from [ffmpeg.org](https://ffmpeg.org/download.html)

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your TikTok credentials:

```env
# TikTok Credentials
TIKTOK_USERNAME=your_tiktok_username
TIKTOK_PASSWORD=your_tiktok_password

# Server Configuration
PORT=5000
NODE_ENV=development

# Scheduling (24-hour format)
POST_TIME_1=12:00
POST_TIME_2=13:00
POST_TIME_3=14:00

# Video Settings
MAX_VIDEO_SIZE_MB=500
SUPPORTED_FORMATS=mp4,mov,avi,mkv
```

### 5. Install Playwright Browsers

```bash
cd backend
npx playwright install chromium
```

## 🎬 Usage

### Start the Backend Server

```bash
cd backend
npm start
```

The backend will run on `http://localhost:5000`

### Start the Frontend

In a new terminal:

```bash
cd frontend
npm start
```

The frontend will run on `http://localhost:3000`

### Upload a Video

1. Open `http://localhost:3000` in your browser
2. Click "Upload Video" tab
3. Drag and drop a video or click to browse
4. Click "Upload and Process Video"
5. Wait for the video to be split into 3 parts

### View Schedule

1. Click "Schedule & Status" tab
2. View posting schedule and queue status
3. Use "Test" buttons to manually trigger posts (for testing)

## 📅 How It Works

1. **Upload**: User uploads a video via the web interface
2. **Processing**: Backend splits the video into 3 equal parts using FFmpeg
3. **Storage**: Clips are saved with metadata (video ID, parts, schedule)
4. **Scheduling**: Cron jobs trigger at scheduled times (12pm, 1pm, 2pm)
5. **Posting**: Playwright automates TikTok login and upload process
6. **Tracking**: System marks clips as posted and rotates to next video

## 🔧 API Endpoints

### Upload Video
```
POST /api/upload
Content-Type: multipart/form-data
Body: { video: File }
```

### Get Upload Status
```
GET /api/upload/status
```

### Get Schedule Status
```
GET /api/schedule/status
```

### Trigger Manual Post (Testing)
```
POST /api/schedule/trigger/:partNumber
Params: partNumber (1, 2, or 3)
```

### Get Next Scheduled Posts
```
GET /api/schedule/next
```

## ⚙️ Configuration

### Change Posting Times

Edit the `.env` file in the backend directory:

```env
POST_TIME_1=09:00  # Part 1 at 9am
POST_TIME_2=15:00  # Part 2 at 3pm
POST_TIME_3=21:00  # Part 3 at 9pm
```

### Change Video Size Limit

```env
MAX_VIDEO_SIZE_MB=1000  # Allow up to 1GB videos
```

### Supported Video Formats

```env
SUPPORTED_FORMATS=mp4,mov,avi,mkv,webm
```

## 🧪 Testing

### Test Video Processing

Upload a test video and verify:
- 3 clips are created in `backend/storage/clips/`
- Metadata is updated in `backend/storage/metadata.json`
- Clip durations are approximately equal

### Test Scheduled Posting

Use the "Test" buttons in the Schedule dashboard to manually trigger posts without waiting for scheduled times.

### Test TikTok Login

The first time you trigger a post, the system will:
1. Open a browser window
2. Navigate to TikTok login page
3. Attempt to login with your credentials
4. Wait for 2FA if required (complete manually)
5. Save cookies for future sessions

## 🔒 Security Notes

⚠️ **Important**: TikTok automation may violate TikTok's Terms of Service. This tool is for educational purposes only.

- Store credentials securely in `.env` file
- Never commit `.env` to version control
- Use strong, unique passwords
- Enable 2FA on your TikTok account
- Monitor for unusual account activity

## 🐛 Troubleshooting

### FFmpeg Not Found
```bash
# Verify FFmpeg installation
ffmpeg -version

# If not installed, install it:
sudo dnf install -y ffmpeg  # Amazon Linux
brew install ffmpeg         # macOS
```

### Playwright Browser Issues
```bash
# Reinstall browsers
cd backend
npx playwright install --force chromium
```

### TikTok Login Fails
- Check credentials in `.env` file
- Complete 2FA manually when prompted
- Check if TikTok has blocked automation (try different IP/browser)

### Video Processing Fails
- Check video format is supported
- Verify video file is not corrupted
- Check disk space for storing clips

## 📁 Project Structure

```
/vercel/sandbox/
├── backend/
│   ├── routes/
│   │   ├── upload.js          # Video upload endpoints
│   │   └── schedule.js        # Scheduling endpoints
│   ├── services/
│   │   ├── videoProcessor.js  # FFmpeg video splitting
│   │   ├── tiktokPoster.js    # TikTok automation
│   │   └── scheduler.js       # Cron job management
│   ├── storage/
│   │   ├── uploads/           # Original videos
│   │   ├── clips/             # Processed 3-part clips
│   │   └── metadata.json      # Video tracking data
│   ├── server.js              # Express server
│   ├── package.json
│   └── .env                   # Configuration (create from .env.example)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VideoUploader.js
│   │   │   └── ScheduleStatus.js
│   │   ├── App.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## 🤝 Contributing

This is an educational project. Use responsibly and in accordance with TikTok's Terms of Service.

## 📄 License

MIT License - Use at your own risk

## ⚠️ Disclaimer

This tool automates TikTok posting, which may violate TikTok's Terms of Service. The authors are not responsible for any account suspensions, bans, or other consequences resulting from the use of this tool. Use at your own risk and consider using TikTok's official API for production applications.
