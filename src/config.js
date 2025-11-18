import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

/**
 * Configuration Module
 * Centralized configuration management
 */

const config = {
  // TikTok API credentials
  tiktok: {
    clientKey: process.env.TIKTOK_CLIENT_KEY,
    clientSecret: process.env.TIKTOK_CLIENT_SECRET,
    accessToken: process.env.TIKTOK_ACCESS_TOKEN
  },

  // Video settings
  video: {
    inputPath: process.env.INPUT_VIDEO_PATH || './videos/input/video.mp4',
    outputDir: process.env.OUTPUT_DIRECTORY || './videos/output'
  },

  // Schedule settings
  schedule: {
    part1Time: process.env.POST_TIME_PART1 || '12:00',
    part2Time: process.env.POST_TIME_PART2 || '13:00',
    part3Time: process.env.POST_TIME_PART3 || '14:00',
    timezone: process.env.TIMEZONE || 'America/New_York'
  },

  // Post settings
  post: {
    title: process.env.POST_TITLE || 'My Video Series',
    hashtags: process.env.POST_HASHTAGS
      ? process.env.POST_HASHTAGS.split(',').map(tag => tag.trim())
      : ['viral', 'trending']
  }
};

/**
 * Validate configuration
 */
export function validateConfig() {
  const errors = [];

  if (!config.tiktok.clientKey) {
    errors.push('TIKTOK_CLIENT_KEY is not set');
  }

  if (!config.tiktok.clientSecret) {
    errors.push('TIKTOK_CLIENT_SECRET is not set');
  }

  if (!config.tiktok.accessToken) {
    errors.push('TIKTOK_ACCESS_TOKEN is not set');
  }

  if (!config.video.inputPath) {
    errors.push('INPUT_VIDEO_PATH is not set');
  }

  if (errors.length > 0) {
    console.error('\n❌ Configuration errors:');
    errors.forEach(error => console.error(`   - ${error}`));
    console.error('\nPlease check your .env file.\n');
    return false;
  }

  return true;
}

/**
 * Display current configuration (safe - no secrets)
 */
export function displayConfig() {
  console.log('\n📋 Current Configuration:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Video Input:     ${config.video.inputPath}`);
  console.log(`Output Directory: ${config.video.outputDir}`);
  console.log(`Part 1 Time:     ${config.schedule.part1Time}`);
  console.log(`Part 2 Time:     ${config.schedule.part2Time}`);
  console.log(`Part 3 Time:     ${config.schedule.part3Time}`);
  console.log(`Timezone:        ${config.schedule.timezone}`);
  console.log(`Post Title:      ${config.post.title}`);
  console.log(`Hashtags:        ${config.post.hashtags.join(', ')}`);
  console.log(`TikTok Token:    ${config.tiktok.accessToken ? '✓ Set' : '✗ Not Set'}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

export default config;
