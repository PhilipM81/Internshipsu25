import cron from 'node-cron';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Scheduler Module
 * Handles scheduling of TikTok posts at specified times
 */

class Scheduler {
  constructor(tiktokClient, outputDir) {
    this.tiktokClient = tiktokClient;
    this.outputDir = outputDir;
    this.jobs = [];
    this.splitVideos = [];
    this.posted = {
      part1: false,
      part2: false,
      part3: false
    };
  }

  /**
   * Set the split video files
   */
  setVideos(videoPaths) {
    this.splitVideos = videoPaths;
    console.log('\nScheduler configured with video parts:');
    videoPaths.forEach((path, index) => {
      console.log(`  Part ${index + 1}: ${path}`);
    });
  }

  /**
   * Parse time string (HH:MM) to cron expression
   * @param {string} timeString - Time in format "HH:MM"
   * @returns {string} Cron expression
   */
  parseToCron(timeString) {
    const [hours, minutes] = timeString.split(':');
    // Cron format: minute hour * * *
    return `${minutes} ${hours} * * *`;
  }

  /**
   * Schedule all three posts
   * @param {string} time1 - Time for part 1 (e.g., "12:00")
   * @param {string} time2 - Time for part 2 (e.g., "13:00")
   * @param {string} time3 - Time for part 3 (e.g., "14:00")
   * @param {object} config - Additional configuration (title, hashtags, etc.)
   */
  scheduleAllPosts(time1, time2, time3, config = {}) {
    if (this.splitVideos.length !== 3) {
      throw new Error('Must have exactly 3 video parts to schedule');
    }

    const baseTitle = config.title || 'My TikTok Video';
    const hashtags = config.hashtags || [];

    // Schedule Part 1
    const job1 = cron.schedule(this.parseToCron(time1), async () => {
      if (!this.posted.part1) {
        console.log(`\n[${new Date().toLocaleString()}] Posting Part 1...`);
        await this.postPart(1, this.splitVideos[0], `${baseTitle} - Part 1/3`, hashtags);
        this.posted.part1 = true;
      }
    });

    // Schedule Part 2
    const job2 = cron.schedule(this.parseToCron(time2), async () => {
      if (!this.posted.part2) {
        console.log(`\n[${new Date().toLocaleString()}] Posting Part 2...`);
        await this.postPart(2, this.splitVideos[1], `${baseTitle} - Part 2/3`, hashtags);
        this.posted.part2 = true;
      }
    });

    // Schedule Part 3
    const job3 = cron.schedule(this.parseToCron(time3), async () => {
      if (!this.posted.part3) {
        console.log(`\n[${new Date().toLocaleString()}] Posting Part 3...`);
        await this.postPart(3, this.splitVideos[2], `${baseTitle} - Part 3/3`, hashtags);
        this.posted.part3 = true;

        // After all parts are posted, reset for next day
        setTimeout(() => this.resetPostedFlags(), 60000);
      }
    });

    this.jobs = [job1, job2, job3];

    console.log('\nScheduled posts:');
    console.log(`  Part 1 at ${time1}`);
    console.log(`  Part 2 at ${time2}`);
    console.log(`  Part 3 at ${time3}`);
    console.log('\nAgent is now running. Press Ctrl+C to stop.');
  }

  /**
   * Post a specific part
   */
  async postPart(partNumber, videoPath, title, hashtags) {
    try {
      // Check if video file exists
      await fs.access(videoPath);

      const result = await this.tiktokClient.postVideo(
        videoPath,
        title,
        '',
        hashtags,
        partNumber
      );

      if (result.success) {
        console.log(`✓ Part ${partNumber} posted successfully!`);
        this.logPost(partNumber, videoPath, result);
      } else {
        console.error(`✗ Failed to post Part ${partNumber}:`, result.error);
      }
    } catch (error) {
      console.error(`Error posting Part ${partNumber}:`, error.message);
    }
  }

  /**
   * Log post details to file
   */
  async logPost(partNumber, videoPath, result) {
    try {
      const logEntry = {
        timestamp: new Date().toISOString(),
        part: partNumber,
        video: videoPath,
        publishId: result.publishId,
        status: result.status
      };

      const logPath = path.join(this.outputDir, 'post_log.json');
      let logs = [];

      try {
        const existingLog = await fs.readFile(logPath, 'utf-8');
        logs = JSON.parse(existingLog);
      } catch (err) {
        // File doesn't exist yet, start fresh
      }

      logs.push(logEntry);
      await fs.writeFile(logPath, JSON.stringify(logs, null, 2));
    } catch (error) {
      console.error('Error logging post:', error.message);
    }
  }

  /**
   * Reset posted flags for daily repeat
   */
  resetPostedFlags() {
    console.log('\n--- Resetting for next day ---');
    this.posted = {
      part1: false,
      part2: false,
      part3: false
    };
  }

  /**
   * Stop all scheduled jobs
   */
  stopAll() {
    this.jobs.forEach(job => job.stop());
    console.log('\nAll scheduled jobs stopped.');
  }

  /**
   * Start all scheduled jobs
   */
  startAll() {
    this.jobs.forEach(job => job.start());
    console.log('\nAll scheduled jobs started.');
  }

  /**
   * Schedule an immediate test post (for testing)
   */
  async testPost(partNumber = 1) {
    if (this.splitVideos.length < partNumber) {
      throw new Error(`Part ${partNumber} not available`);
    }

    console.log(`\nTesting post for Part ${partNumber}...`);
    await this.postPart(
      partNumber,
      this.splitVideos[partNumber - 1],
      `Test Video - Part ${partNumber}/3`,
      ['test']
    );
  }
}

export default Scheduler;
