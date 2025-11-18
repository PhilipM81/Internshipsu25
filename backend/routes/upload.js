const express = require('express');
const multer = require('multer');
const path = require('path');
const videoProcessor = require('../services/videoProcessor');
const scheduler = require('../services/scheduler');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../storage/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'temp-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: (process.env.MAX_VIDEO_SIZE_MB || 500) * 1024 * 1024 // Default 500MB
  },
  fileFilter: (req, file, cb) => {
    const allowedFormats = (process.env.SUPPORTED_FORMATS || 'mp4,mov,avi,mkv').split(',');
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    
    if (allowedFormats.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file format. Allowed formats: ${allowedFormats.join(', ')}`));
    }
  }
});

/**
 * POST /api/upload
 * Upload and process a video
 */
router.post('/', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }

    console.log('Video uploaded:', req.file.originalname);

    // Process the video
    const result = await videoProcessor.processVideo(
      req.file.path,
      req.file.originalname
    );

    // Add to posting queue
    await scheduler.addToQueue(result);

    res.json({
      success: true,
      message: 'Video uploaded and processed successfully',
      data: {
        videoId: result.videoId,
        originalFilename: result.originalFilename,
        clips: result.clips.map(clip => ({
          partNumber: clip.partNumber,
          filename: clip.filename,
          duration: Math.round(clip.duration)
        })),
        processedAt: result.processedAt
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'Failed to process video',
      message: error.message
    });
  }
});

/**
 * GET /api/upload/status
 * Get upload and processing status
 */
router.get('/status', async (req, res) => {
  try {
    const queueStatus = await scheduler.getQueueStatus();
    
    res.json({
      success: true,
      queue: queueStatus,
      totalVideos: queueStatus.length
    });
  } catch (error) {
    console.error('Status error:', error);
    res.status(500).json({
      error: 'Failed to get status',
      message: error.message
    });
  }
});

module.exports = router;
