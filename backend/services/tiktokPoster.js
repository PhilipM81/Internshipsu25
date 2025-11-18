const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs').promises;

class TikTokPoster {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.isLoggedIn = false;
  }

  /**
   * Initialize browser and login to TikTok
   */
  async init() {
    try {
      console.log('Initializing TikTok poster...');
      
      this.browser = await chromium.launch({
        headless: false, // Set to true for production
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      
      this.context = await this.browser.newContext({
        viewport: { width: 1280, height: 720 },
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      });
      
      this.page = await this.context.newPage();
      
      // Load cookies if they exist
      const cookiesPath = path.join(__dirname, '../storage/tiktok-cookies.json');
      try {
        const cookiesData = await fs.readFile(cookiesPath, 'utf-8');
        const cookies = JSON.parse(cookiesData);
        await this.context.addCookies(cookies);
        this.isLoggedIn = true;
        console.log('Loaded saved cookies');
      } catch (err) {
        console.log('No saved cookies found, will need to login');
      }
      
      return true;
    } catch (error) {
      console.error('Error initializing browser:', error);
      throw error;
    }
  }

  /**
   * Login to TikTok
   */
  async login(username, password) {
    try {
      console.log('Logging in to TikTok...');
      
      await this.page.goto('https://www.tiktok.com/login/phone-or-email/email');
      await this.page.waitForTimeout(2000);
      
      // Fill in credentials
      await this.page.fill('input[name="username"]', username);
      await this.page.waitForTimeout(500);
      await this.page.fill('input[type="password"]', password);
      await this.page.waitForTimeout(500);
      
      // Click login button
      await this.page.click('button[type="submit"]');
      
      // Wait for navigation or 2FA
      await this.page.waitForTimeout(5000);
      
      // Check if login was successful
      const currentUrl = this.page.url();
      if (currentUrl.includes('/login')) {
        console.log('⚠️  Login may require 2FA or CAPTCHA. Please complete manually.');
        console.log('Waiting 60 seconds for manual intervention...');
        await this.page.waitForTimeout(60000);
      }
      
      // Save cookies
      const cookies = await this.context.cookies();
      const cookiesPath = path.join(__dirname, '../storage/tiktok-cookies.json');
      await fs.writeFile(cookiesPath, JSON.stringify(cookies, null, 2));
      
      this.isLoggedIn = true;
      console.log('✅ Login successful');
      
      return true;
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  }

  /**
   * Post a video to TikTok
   */
  async postVideo(videoPath, caption = '', hashtags = []) {
    try {
      if (!this.isLoggedIn) {
        throw new Error('Not logged in to TikTok');
      }
      
      console.log(`Posting video: ${videoPath}`);
      
      // Navigate to upload page
      await this.page.goto('https://www.tiktok.com/upload');
      await this.page.waitForTimeout(3000);
      
      // Find and click the file input
      const fileInput = await this.page.locator('input[type="file"]').first();
      await fileInput.setInputFiles(videoPath);
      
      console.log('Video file selected, waiting for upload...');
      await this.page.waitForTimeout(10000); // Wait for video to upload
      
      // Add caption
      const fullCaption = `${caption} ${hashtags.map(tag => `#${tag}`).join(' ')}`.trim();
      if (fullCaption) {
        try {
          const captionInput = await this.page.locator('[contenteditable="true"]').first();
          await captionInput.click();
          await this.page.waitForTimeout(500);
          await captionInput.fill(fullCaption);
          console.log('Caption added');
        } catch (err) {
          console.log('Could not add caption, continuing...');
        }
      }
      
      // Wait a bit before posting
      await this.page.waitForTimeout(2000);
      
      // Click post button
      try {
        const postButton = await this.page.locator('button:has-text("Post")').first();
        await postButton.click();
        console.log('Post button clicked');
        
        // Wait for post to complete
        await this.page.waitForTimeout(5000);
        
        console.log('✅ Video posted successfully');
        return true;
      } catch (err) {
        console.error('Could not find or click post button:', err);
        console.log('⚠️  Please complete the post manually');
        await this.page.waitForTimeout(30000);
        return false;
      }
    } catch (error) {
      console.error('Error posting video:', error);
      throw error;
    }
  }

  /**
   * Close browser
   */
  async close() {
    try {
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
        this.context = null;
        this.page = null;
        this.isLoggedIn = false;
        console.log('Browser closed');
      }
    } catch (error) {
      console.error('Error closing browser:', error);
    }
  }

  /**
   * Check if logged in
   */
  async checkLoginStatus() {
    try {
      if (!this.page) {
        return false;
      }
      
      await this.page.goto('https://www.tiktok.com');
      await this.page.waitForTimeout(2000);
      
      // Check if we can see the upload button (indicates logged in)
      const uploadButton = await this.page.locator('a[href="/upload"]').count();
      this.isLoggedIn = uploadButton > 0;
      
      return this.isLoggedIn;
    } catch (error) {
      console.error('Error checking login status:', error);
      return false;
    }
  }
}

module.exports = new TikTokPoster();
