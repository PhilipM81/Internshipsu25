#!/usr/bin/env node

import VideoSplitter from './videoSplitter.js';
import TikTokClient from './tiktokClient.js';
import Scheduler from './scheduler.js';
import config, { validateConfig, displayConfig } from './config.js';
import { promises as fs } from 'fs';

/**
 * TikTok Video Splitter Agent
 * Main application entry point
 */

class TikTokAgent {
  constructor() {
    this.splitter = null;
    this.tiktokClient = null;
    this.scheduler = null;
    this.splitVideos = [];
  }

  /**
   * Initialize the agent
   */
  async initialize() {
    console.log('\n🤖 TikTok Video Splitter Agent');
    console.log('═══════════════════════════════════════\n');

    // Validate configuration
    if (!validateConfig()) {
      process.exit(1);
    }

    // Display configuration
    displayConfig();

    // Initialize components
    this.splitter = new VideoSplitter(
      config.video.inputPath,
      config.video.outputDir
    );

    this.tiktokClient = new TikTokClient(
      config.tiktok.clientKey,
      config.tiktok.clientSecret,
      config.tiktok.accessToken
    );

    this.scheduler = new Scheduler(
      this.tiktokClient,
      config.video.outputDir
    );

    console.log('✓ Agent initialized successfully\n');
  }

  /**
   * Check if video file exists
   */
  async checkVideoFile() {
    try {
      await fs.access(config.video.inputPath);
      console.log(`✓ Video file found: ${config.video.inputPath}\n`);
      return true;
    } catch (error) {
      console.error(`✗ Video file not found: ${config.video.inputPath}`);
      console.error('  Please place your video file in the correct location.\n');
      return false;
    }
  }

  /**
   * Verify TikTok credentials
   */
  async verifyTikTokAuth() {
    console.log('Verifying TikTok credentials...');
    const tokenInfo = await this.tiktokClient.verifyToken();

    if (tokenInfo) {
      console.log('✓ TikTok authentication successful\n');
      return true;
    } else {
      console.error('✗ TikTok authentication failed');
      console.error('  Please check your access token.\n');
      return false;
    }
  }

  /**
   * Split the video into 3 parts
   */
  async splitVideo() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Step 1: Splitting video into 3 parts');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Clean up old files first
    await this.splitter.cleanup();

    // Split video
    this.splitVideos = await this.splitter.splitIntoThreeParts();

    console.log('\n✓ Video splitting complete!\n');
    return this.splitVideos;
  }

  /**
   * Schedule the posts
   */
  async schedulePosts() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Step 2: Scheduling TikTok posts');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    this.scheduler.setVideos(this.splitVideos);

    this.scheduler.scheduleAllPosts(
      config.schedule.part1Time,
      config.schedule.part2Time,
      config.schedule.part3Time,
      {
        title: config.post.title,
        hashtags: config.post.hashtags
      }
    );

    console.log('\n✓ Posts scheduled successfully!\n');
  }

  /**
   * Run the agent
   */
  async run() {
    try {
      // Initialize
      await this.initialize();

      // Check video file exists
      const videoExists = await this.checkVideoFile();
      if (!videoExists) {
        process.exit(1);
      }

      // Verify TikTok authentication
      const authValid = await this.verifyTikTokAuth();
      if (!authValid) {
        console.log('⚠️  Continuing without TikTok verification (you may need to update your token)\n');
      }

      // Split video
      await this.splitVideo();

      // Schedule posts
      await this.schedulePosts();

      // Keep the process running
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🎬 Agent is now active and monitoring schedule');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      // Handle graceful shutdown
      process.on('SIGINT', () => {
        console.log('\n\nShutting down agent...');
        this.scheduler.stopAll();
        console.log('Goodbye!\n');
        process.exit(0);
      });

    } catch (error) {
      console.error('\n❌ Error running agent:', error.message);
      console.error(error.stack);
      process.exit(1);
    }
  }

  /**
   * Test mode - post one part immediately
   */
  async testMode() {
    try {
      await this.initialize();

      const videoExists = await this.checkVideoFile();
      if (!videoExists) {
        process.exit(1);
      }

      await this.splitVideo();

      this.scheduler.setVideos(this.splitVideos);

      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🧪 Test Mode: Posting Part 1 immediately');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      await this.scheduler.testPost(1);

      console.log('\n✓ Test complete!\n');
      process.exit(0);
    } catch (error) {
      console.error('\n❌ Error in test mode:', error.message);
      process.exit(1);
    }
  }
}

// Main execution
const agent = new TikTokAgent();

// Check for test mode
const args = process.argv.slice(2);
if (args.includes('--test')) {
  agent.testMode();
} else {
  agent.run();
}
