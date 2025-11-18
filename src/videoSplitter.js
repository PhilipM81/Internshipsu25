import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Video Splitter Module
 * Handles splitting a video into 3 equal parts
 */

class VideoSplitter {
  constructor(inputPath, outputDir) {
    this.inputPath = inputPath;
    this.outputDir = outputDir;
  }

  /**
   * Get video duration in seconds
   */
  async getVideoDuration() {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(this.inputPath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          resolve(metadata.format.duration);
        }
      });
    });
  }

  /**
   * Split video into 3 equal parts
   * @returns {Promise<string[]>} Array of output file paths
   */
  async splitIntoThreeParts() {
    try {
      console.log('Starting video splitting process...');

      // Get video duration
      const duration = await this.getVideoDuration();
      console.log(`Video duration: ${duration} seconds`);

      // Calculate part duration (divide by 3)
      const partDuration = duration / 3;

      // Ensure output directory exists
      await fs.mkdir(this.outputDir, { recursive: true });

      const outputFiles = [];
      const basename = path.basename(this.inputPath, path.extname(this.inputPath));

      // Split into 3 parts
      for (let i = 0; i < 3; i++) {
        const startTime = i * partDuration;
        const outputPath = path.join(this.outputDir, `${basename}_part${i + 1}.mp4`);

        console.log(`Creating part ${i + 1}: ${startTime}s - ${startTime + partDuration}s`);

        await this.extractPart(startTime, partDuration, outputPath);
        outputFiles.push(outputPath);

        console.log(`Part ${i + 1} created: ${outputPath}`);
      }

      console.log('Video splitting completed successfully!');
      return outputFiles;
    } catch (error) {
      console.error('Error splitting video:', error);
      throw error;
    }
  }

  /**
   * Extract a specific part of the video
   */
  extractPart(startTime, duration, outputPath) {
    return new Promise((resolve, reject) => {
      ffmpeg(this.inputPath)
        .setStartTime(startTime)
        .setDuration(duration)
        .output(outputPath)
        .videoCodec('libx264')
        .audioCodec('aac')
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });
  }

  /**
   * Clean up old split videos
   */
  async cleanup() {
    try {
      const files = await fs.readdir(this.outputDir);
      for (const file of files) {
        if (file.endsWith('.mp4')) {
          await fs.unlink(path.join(this.outputDir, file));
        }
      }
      console.log('Cleaned up old split videos');
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }
}

export default VideoSplitter;
