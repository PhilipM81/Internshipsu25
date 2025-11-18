const cron = require('node-cron');
const fs = require('fs').promises;
const path = require('path');
const tiktokPoster = require('./tiktokPoster');

class Scheduler {
  constructor() {
    this.jobs = [];
    this.metadataPath = path.join(__dirname, '../storage/metadata.json');
    this.isInitialized = false;
  }

  /**
   * Initialize scheduler with cron jobs
   */
  init() {
    if (this.isInitialized) {
      console.log('Scheduler already initialized');
      return;
    }

    console.log('Initializing scheduler...');

    // Get posting times from environment or use defaults
    const postTime1 = process.env.POST_TIME_1 || '12:00';
    const postTime2 = process.env.POST_TIME_2 || '13:00';
    const postTime3 = process.env.POST_TIME_3 || '14:00';

    // Parse times (format: HH:MM)
    const [hour1, min1] = postTime1.split(':');
    const [hour2, min2] = postTime2.split(':');
    const [hour3, min3] = postTime3.split(':');

    // Schedule Part 1 posting
    const job1 = cron.schedule(`${min1} ${hour1} * * *`, async () => {
      console.log(`\n⏰ Scheduled post time: ${postTime1} - Part 1`);
      await this.postNextClip(1);
    });

    // Schedule Part 2 posting
    const job2 = cron.schedule(`${min2} ${hour2} * * *`, async () => {
      console.log(`\n⏰ Scheduled post time: ${postTime2} - Part 2`);
      await this.postNextClip(2);
    });

    // Schedule Part 3 posting
    const job3 = cron.schedule(`${min3} ${hour3} * * *`, async () => {
      console.log(`\n⏰ Scheduled post time: ${postTime3} - Part 3`);
      await this.postNextClip(3);
    });

    this.jobs.push(job1, job2, job3);
    this.isInitialized = true;

    console.log(`✅ Scheduler initialized with posting times:`);
    console.log(`   Part 1: ${postTime1}`);
    console.log(`   Part 2: ${postTime2}`);
    console.log(`   Part 3: ${postTime3}`);
  }

  /**
   * Post the next clip in queue
   */
  async postNextClip(partNumber) {
    try {
      // Load metadata
      const metadata = await this.loadMetadata();
      
      if (metadata.length === 0) {
        console.log('No videos in queue');
        return;
      }

      // Find the next video that needs this part posted
      const video = metadata.find(v => {
        const part = v.clips.find(c => c.partNumber === partNumber);
        return part && !part.posted;
      });

      if (!video) {
        console.log(`No pending clips for part ${partNumber}`);
        return;
      }

      const clip = video.clips.find(c => c.partNumber === partNumber);
      
      console.log(`Posting: ${video.originalFilename} - Part ${partNumber}`);
      
      // Initialize TikTok poster if needed
      if (!tiktokPoster.isLoggedIn) {
        await tiktokPoster.init();
        
        // Check if we need to login
        const isLoggedIn = await tiktokPoster.checkLoginStatus();
        if (!isLoggedIn) {
          const username = process.env.TIKTOK_USERNAME;
          const password = process.env.TIKTOK_PASSWORD;
          
          if (!username || !password) {
            console.error('❌ TikTok credentials not found in .env file');
            return;
          }
          
          await tiktokPoster.login(username, password);
        }
      }

      // Post the video
      const caption = `Part ${partNumber}/3`;
      const hashtags = ['fyp', 'viral', 'part' + partNumber];
      
      const success = await tiktokPoster.postVideo(clip.path, caption, hashtags);
      
      if (success) {
        // Mark as posted
        clip.posted = true;
        clip.postedAt = new Date().toISOString();
        
        // Save metadata
        await this.saveMetadata(metadata);
        
        console.log(`✅ Successfully posted part ${partNumber}`);
        
        // Check if all parts are posted
        const allPosted = video.clips.every(c => c.posted);
        if (allPosted) {
          console.log(`🎉 All parts of "${video.originalFilename}" have been posted!`);
        }
      } else {
        console.log(`⚠️  Failed to post part ${partNumber}`);
      }
      
    } catch (error) {
      console.error('Error posting clip:', error);
    }
  }

  /**
   * Load metadata from file
   */
  async loadMetadata() {
    try {
      const data = await fs.readFile(this.metadataPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading metadata:', error);
      return [];
    }
  }

  /**
   * Save metadata to file
   */
  async saveMetadata(metadata) {
    try {
      await fs.writeFile(this.metadataPath, JSON.stringify(metadata, null, 2));
    } catch (error) {
      console.error('Error saving metadata:', error);
      throw error;
    }
  }

  /**
   * Add video to queue
   */
  async addToQueue(videoData) {
    try {
      const metadata = await this.loadMetadata();
      
      // Add posted flag to clips
      videoData.clips = videoData.clips.map(clip => ({
        ...clip,
        posted: false,
        postedAt: null
      }));
      
      metadata.push(videoData);
      await this.saveMetadata(metadata);
      
      console.log(`Added video to queue: ${videoData.originalFilename}`);
      return true;
    } catch (error) {
      console.error('Error adding to queue:', error);
      throw error;
    }
  }

  /**
   * Get queue status
   */
  async getQueueStatus() {
    try {
      const metadata = await this.loadMetadata();
      
      return metadata.map(video => ({
        videoId: video.videoId,
        originalFilename: video.originalFilename,
        processedAt: video.processedAt,
        clips: video.clips.map(clip => ({
          partNumber: clip.partNumber,
          filename: clip.filename,
          posted: clip.posted,
          postedAt: clip.postedAt
        }))
      }));
    } catch (error) {
      console.error('Error getting queue status:', error);
      return [];
    }
  }

  /**
   * Stop all scheduled jobs
   */
  stop() {
    this.jobs.forEach(job => job.stop());
    this.jobs = [];
    this.isInitialized = false;
    console.log('Scheduler stopped');
  }

  /**
   * Manually trigger posting (for testing)
   */
  async triggerManualPost(partNumber) {
    console.log(`Manually triggering post for part ${partNumber}`);
    await this.postNextClip(partNumber);
  }
}

module.exports = new Scheduler();
