const { persistUploadedFile } = require('../middleware/upload');
const { sanitizeHttpUrl } = require('./helpers');

/**
 * Shared helper for both Admin and Client project conversation comments.
 * Supports text message, safe http/https external URL (e.g. GitHub / preview),
 * and secure file attachment (PDF, doc, or image) stored via FileAsset.
 */
async function appendProjectConversationEntry(project, req, senderRole) {
  const message = String(req.body?.message || '').trim();
  const rawUrl = String(req.body?.externalUrl || '').trim();
  const externalUrlLabel = String(req.body?.externalUrlLabel || '').trim();

  let externalUrl = '';
  if (rawUrl) {
    const clean = sanitizeHttpUrl(rawUrl);
    if (!clean) {
      const err = new Error('Please enter a valid http:// or https:// URL.');
      err.statusCode = 400;
      throw err;
    }
    externalUrl = clean;
  }

  if (!message && !externalUrl && !req.file) {
    const err = new Error('Please enter a comment, paste a URL, or attach a file/image.');
    err.statusCode = 400;
    throw err;
  }

  let fileAsset = null;
  if (req.file) {
    fileAsset = await persistUploadedFile(req.file, {
      category: 'project_attachment',
      visibility: 'project_participants',
      project: project._id,
      uploadedBy: req.user._id,
    });
  }

  const entry = {
    senderUser: req.user._id,
    senderName: req.user.name,
    senderRole,
    message,
    externalUrl,
    externalUrlLabel: externalUrl ? externalUrlLabel || 'Reference Link' : '',
    attachmentFileId: fileAsset ? fileAsset._id : null,
    attachmentName: fileAsset ? fileAsset.originalName : '',
    attachmentMimeType: fileAsset ? fileAsset.mimeType : '',
    createdAt: new Date(),
  };

  project.communicationLogs.push(entry);
  await project.save();
  return entry;
}

module.exports = { appendProjectConversationEntry };
