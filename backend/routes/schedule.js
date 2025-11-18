const express = require('express');
const scheduler = require('../services/scheduler');

const router = express.Router();

/**
 * GET /api/schedule/status
 * Get current schedule status
 */
router.get('/status', async (req, res) => {
  try {
    const queueStatus = await scheduler.getQueueStatus();
    
    // Calculate statistics
    const stats = {
      totalVideos: queueStatus.length,
      totalClips: queueStatus.reduce((sum, v) => sum + v.clips.length, 0),
      postedClips: queueStatus.reduce((sum, v) => 
        sum + v.clips.filter(c => c.posted).length, 0
      ),
      pendingClips: queueStatus.reduce((sum, v) => 
        sum + v.clips.filter(c => !c.posted).length, 0
      )
    };
    
    res.json({
      success: true,
      stats,
      queue: queueStatus,
      scheduleTimes: {
        part1: process.env.POST_TIME_1 || '12:00',
        part2: process.env.POST_TIME_2 || '13:00',
        part3: process.env.POST_TIME_3 || '14:00'
      }
    });
  } catch (error) {
    console.error('Schedule status error:', error);
    res.status(500).json({
      error: 'Failed to get schedule status',
      message: error.message
    });
  }
});

/**
 * POST /api/schedule/trigger/:partNumber
 * Manually trigger posting for a specific part (for testing)
 */
router.post('/trigger/:partNumber', async (req, res) => {
  try {
    const partNumber = parseInt(req.params.partNumber);
    
    if (![1, 2, 3].includes(partNumber)) {
      return res.status(400).json({
        error: 'Invalid part number. Must be 1, 2, or 3'
      });
    }
    
    // Trigger manual post
    await scheduler.triggerManualPost(partNumber);
    
    res.json({
      success: true,
      message: `Triggered posting for part ${partNumber}`
    });
  } catch (error) {
    console.error('Trigger error:', error);
    res.status(500).json({
      error: 'Failed to trigger post',
      message: error.message
    });
  }
});

/**
 * GET /api/schedule/next
 * Get next scheduled posts
 */
router.get('/next', async (req, res) => {
  try {
    const queueStatus = await scheduler.getQueueStatus();
    
    // Find next clips to be posted
    const nextPosts = [];
    
    for (let partNumber = 1; partNumber <= 3; partNumber++) {
      const video = queueStatus.find(v => {
        const part = v.clips.find(c => c.partNumber === partNumber);
        return part && !part.posted;
      });
      
      if (video) {
        const clip = video.clips.find(c => c.partNumber === partNumber);
        nextPosts.push({
          partNumber,
          videoId: video.videoId,
          originalFilename: video.originalFilename,
          clipFilename: clip.filename,
          scheduledTime: partNumber === 1 ? process.env.POST_TIME_1 || '12:00' :
                        partNumber === 2 ? process.env.POST_TIME_2 || '13:00' :
                        process.env.POST_TIME_3 || '14:00'
        });
      }
    }
    
    res.json({
      success: true,
      nextPosts
    });
  } catch (error) {
    console.error('Next posts error:', error);
    res.status(500).json({
      error: 'Failed to get next posts',
      message: error.message
    });
  }
});

module.exports = router;
