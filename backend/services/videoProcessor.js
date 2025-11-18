const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

class VideoProcessor {
  constructor() {
    this.uploadsDir = path.join(__dirname, '../storage/uploads');
    this.clipsDir = path.join(__dirname, '../storage/clips');
  }

  /**
   * Get video duration in seconds
   */
  async getVideoDuration(videoPath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          const duration = metadata.format.duration;
          resolve(duration);
        }
      });
    });
  }

  /**
   * Split video into 3 equal parts
   */
  async splitVideoIntoThreeParts(videoPath, videoId) {
    try {
      console.log(`Processing video: ${videoPath}`);
      
      // Get video duration
      const duration = await this.getVideoDuration(videoPath);
      console.log(`Video duration: ${duration} seconds`);
      
      // Calculate segment duration (divide by 3)
      const segmentDuration = duration / 3;
      
      // Create clips
      const clips = [];
      
      for (let i = 0; i < 3; i++) {
        const partNumber = i + 1;
        const startTime = i * segmentDuration;
        const outputPath = path.join(this.clipsDir, `${videoId}_part${partNumber}.mp4`);
        
        await this.extractSegment(videoPath, outputPath, startTime, segmentDuration);
        
        clips.push({
          partNumber,
          path: outputPath,
          filename: `${videoId}_part${partNumber}.mp4`,
          duration: segmentDuration
        });
        
        console.log(`Created part ${partNumber}: ${outputPath}`);
      }
      
      return clips;
    } catch (error) {
      console.error('Error splitting video:', error);
      throw error;
    }
  }

  /**
   * Extract a segment from video
   */
  async extractSegment(inputPath, outputPath, startTime, duration) {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .setStartTime(startTime)
        .setDuration(duration)
        .output(outputPath)
        .videoCodec('libx264')
        .audioCodec('aac')
        .outputOptions([
          '-preset fast',
          '-crf 23',
          '-movflags +faststart'
        ])
        .on('start', (commandLine) => {
          console.log('FFmpeg command:', commandLine);
        })
        .on('progress', (progress) => {
          if (progress.percent) {
            console.log(`Processing: ${Math.round(progress.percent)}% done`);
          }
        })
        .on('end', () => {
          console.log('Segment extraction completed');
          resolve();
        })
        .on('error', (err) => {
          console.error('FFmpeg error:', err);
          reject(err);
        })
        .run();
    });
  }

  /**
   * Process uploaded video
   */
  async processVideo(uploadedFilePath, originalFilename) {
    try {
      const videoId = uuidv4();
      const ext = path.extname(originalFilename);
      const newFilename = `${videoId}${ext}`;
      const videoPath = path.join(this.uploadsDir, newFilename);
      
      // Move uploaded file to uploads directory
      await fs.rename(uploadedFilePath, videoPath);
      
      // Split video into 3 parts
      const clips = await this.splitVideoIntoThreeParts(videoPath, videoId);
      
      return {
        videoId,
        originalFilename,
        videoPath,
        clips,
        processedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error processing video:', error);
      throw error;
    }
  }

  /**
   * Clean up old videos and clips
   */
  async cleanupOldFiles(daysOld = 7) {
    try {
      const now = Date.now();
      const maxAge = daysOld * 24 * 60 * 60 * 1000;
      
      // Clean uploads
      const uploads = await fs.readdir(this.uploadsDir);
      for (const file of uploads) {
        const filePath = path.join(this.uploadsDir, file);
        const stats = await fs.stat(filePath);
        if (now - stats.mtimeMs > maxAge) {
          await fs.unlink(filePath);
          console.log(`Deleted old upload: ${file}`);
        }
      }
      
      // Clean clips
      const clips = await fs.readdir(this.clipsDir);
      for (const file of clips) {
        const filePath = path.join(this.clipsDir, file);
        const stats = await fs.stat(filePath);
        if (now - stats.mtimeMs > maxAge) {
          await fs.unlink(filePath);
          console.log(`Deleted old clip: ${file}`);
        }
      }
    } catch (error) {
      console.error('Error cleaning up files:', error);
    }
  }
}

module.exports = new VideoProcessor();
