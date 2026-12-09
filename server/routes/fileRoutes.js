const express = require('express');
const fileController = require('../controllers/fileController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');

const router = express.Router();

router.get('/public/:id', asyncHandler(fileController.servePublicAsset));
router.get('/download/:id', authenticate, asyncHandler(fileController.downloadProtectedAsset));

module.exports = router;
