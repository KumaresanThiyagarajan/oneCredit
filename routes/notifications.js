const express = require('express');
const Notification = require('../models/Notification');
const { authenticateToken, requireOwner } = require('../middleware/auth');
const router = express.Router();

// @desc    Get all notifications for owner
// @route   GET /api/notifications
router.get('/', authenticateToken, requireOwner, async (req, res) => {
  try {
    const { page = 1, limit = 20, read } = req.query;
    
    let query = { recipient: req.user._id };
    
    if (read === 'true') {
      query.isRead = true;
    } else if (read === 'false') {
      query.isRead = false;
    }
    
    const skip = (page - 1) * limit;
    
    const notifications = await Notification.find(query)
      .populate('relatedOrder')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);
    
    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ 
      recipient: req.user._id, 
      isRead: false 
    });
    
    res.json({
      success: true,
      notifications,
      unreadCount,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalNotifications: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching notifications' 
    });
  }
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:notificationId/read
router.put('/:notificationId/read', authenticateToken, requireOwner, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.notificationId);
    
    if (!notification) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found' 
      });
    }
    
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized access to this notification' 
      });
    }
    
    await notification.markAsRead();
    
    res.json({
      success: true,
      message: 'Notification marked as read',
      notification
    });
    
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating notification' 
    });
  }
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
router.put('/mark-all-read', authenticateToken, requireOwner, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    
    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
    
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating notifications' 
    });
  }
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:notificationId
router.delete('/:notificationId', authenticateToken, requireOwner, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.notificationId);
    
    if (!notification) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found' 
      });
    }
    
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized access to this notification' 
      });
    }
    
    await Notification.findByIdAndDelete(req.params.notificationId);
    
    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while deleting notification' 
    });
  }
});

module.exports = router;