import axios from 'axios';
import FormData from 'form-data';
import { createReadStream } from 'fs';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * TikTok API Client
 * Handles authentication and video uploads to TikTok
 */

class TikTokClient {
  constructor(clientKey, clientSecret, accessToken) {
    this.clientKey = clientKey;
    this.clientSecret = clientSecret;
    this.accessToken = accessToken;
    this.baseUrl = 'https://open.tiktokapis.com/v2';
  }

  /**
   * Initialize video upload
   * Step 1: Get upload URL and video ID
   */
  async initializeUpload(videoSize) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/post/publish/video/init/`,
        {
          post_info: {
            title: '',
            privacy_level: 'SELF_ONLY', // Change to PUBLIC_TO_EVERYONE when ready
            disable_duet: false,
            disable_comment: false,
            disable_stitch: false,
            video_cover_timestamp_ms: 1000
          },
          source_info: {
            source: 'FILE_UPLOAD',
            video_size: videoSize,
            chunk_size: videoSize,
            total_chunk_count: 1
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json; charset=UTF-8'
          }
        }
      );

      return response.data.data;
    } catch (error) {
      console.error('Error initializing upload:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Upload video file
   * Step 2: Upload the video chunks
   */
  async uploadVideo(uploadUrl, videoPath) {
    try {
      const videoBuffer = await fs.readFile(videoPath);

      const response = await axios.put(uploadUrl, videoBuffer, {
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Length': videoBuffer.length
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error uploading video:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Publish the uploaded video
   * Step 3: Publish the video with metadata
   */
  async publishVideo(publishId, title, description = '', hashtags = []) {
    try {
      const captionText = this.buildCaption(title, description, hashtags);

      const response = await axios.post(
        `${this.baseUrl}/post/publish/status/fetch/`,
        {
          publish_id: publishId
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json; charset=UTF-8'
          }
        }
      );

      return response.data.data;
    } catch (error) {
      console.error('Error publishing video:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Complete workflow: Upload and publish a video to TikTok
   */
  async postVideo(videoPath, title, description = '', hashtags = [], partNumber = 1) {
    try {
      console.log(`\nPosting Part ${partNumber} to TikTok...`);
      console.log(`Video: ${videoPath}`);

      // Get video file size
      const stats = await fs.stat(videoPath);
      const videoSize = stats.size;

      console.log(`Video size: ${(videoSize / 1024 / 1024).toFixed(2)} MB`);

      // Step 1: Initialize upload
      console.log('Initializing upload...');
      const initData = await this.initializeUpload(videoSize);
      const { publish_id, upload_url } = initData;

      console.log(`Upload URL received. Publish ID: ${publish_id}`);

      // Step 2: Upload video
      console.log('Uploading video...');
      await this.uploadVideo(upload_url, videoPath);

      console.log('Video uploaded successfully!');

      // Step 3: Wait a bit for processing
      console.log('Waiting for video processing...');
      await this.sleep(5000);

      // Step 4: Check publish status
      console.log('Checking publish status...');
      const publishStatus = await this.publishVideo(publish_id, title, description, hashtags);

      console.log(`Part ${partNumber} posted successfully!`);
      console.log('Status:', publishStatus.status);

      return {
        success: true,
        publishId: publish_id,
        status: publishStatus
      };
    } catch (error) {
      console.error(`Error posting Part ${partNumber}:`, error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Build caption with title, description, and hashtags
   */
  buildCaption(title, description, hashtags) {
    let caption = title;

    if (description) {
      caption += `\n\n${description}`;
    }

    if (hashtags && hashtags.length > 0) {
      const hashtagString = hashtags.map(tag => `#${tag}`).join(' ');
      caption += `\n\n${hashtagString}`;
    }

    return caption;
  }

  /**
   * Helper function to sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Verify access token is valid
   */
  async verifyToken() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/oauth/token/info/`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Token verification failed:', error.response?.data || error.message);
      return null;
    }
  }
}

export default TikTokClient;
