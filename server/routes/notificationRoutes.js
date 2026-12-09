const express = require('express');
const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const roleAudience = req.user.role === 'super_admin' ? 'admin' : req.user.role;
    const notifications = await Notification.find({
      isDeleted: false,
      $or: [
        { targetAudience: 'all' },
        { targetAudience: roleAudience },
        { targetAudience: 'individual', recipientUser: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = notifications.filter(
      (n) => !n.readBy.some((id) => id.toString() === req.user._id.toString())
    ).length;

    res.json({ success: true, notifications, unreadCount });
  })
);

router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: req.user._id },
    });
    res.json({ success: true });
  })
);

module.exports = router;
