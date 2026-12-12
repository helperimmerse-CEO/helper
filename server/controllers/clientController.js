const User = require('../models/User');
const Client = require('../models/Client');
const ClientEnquiry = require('../models/ClientEnquiry');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const TechnicalProblemRequest = require('../models/TechnicalProblemRequest');
const { sendClientEnquiryConfirmationEmail, sendAdminNotificationEmail } = require('../services/emailService');
const { appendProjectConversationEntry } = require('../utils/projectMessages');

async function getClientProfile(userId) {
  return Client.findOne({ user: userId, isDeleted: false }).populate({
    path: 'assignedEmployee',
    populate: { path: 'user', select: 'name email phone' },
  });
}

exports.getDashboard = async (req, res) => {
  const client = await getClientProfile(req.user._id);
  if (!client) {
    return res.status(404).json({ success: false, message: 'Client profile not found.' });
  }

  const [enquiries, projects, supportRequests, notifications] = await Promise.all([
    ClientEnquiry.find({
      isDeleted: false,
      $or: [{ client: client._id }, { user: req.user._id }],
    })
      .populate({ path: 'assignedEmployee', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 }),
    Project.find({ client: client._id, isDeleted: false })
      .populate({ path: 'assignedEmployees', populate: { path: 'user', select: 'name email phone' } })
      .populate('documentFileIds', 'originalName mimeType size')
      .sort({ createdAt: -1 }),
    TechnicalProblemRequest.find({ user: req.user._id, isDeleted: false }).sort({ createdAt: -1 }),
    Notification.find({
      isDeleted: false,
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'client' },
        { targetAudience: 'individual', recipientUser: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20),
  ]);

  res.json({
    success: true,
    user: req.user.toJSON(),
    client,
    enquiries,
    projects,
    supportRequests,
    notifications,
  });
};

exports.updateProfile = async (req, res) => {
  const client = await getClientProfile(req.user._id);
  if (!client) {
    return res.status(404).json({ success: false, message: 'Client profile not found.' });
  }

  const { name, phone, companyName, industry, website, companySize, billingAddress, gstOrTaxId } = req.body;

  if (name || phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(name ? { name: name.trim() } : {}),
      ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
    });
  }

  if (companyName) client.companyName = companyName;
  if (industry !== undefined) client.industry = industry;
  if (website !== undefined) client.website = website;
  if (companySize !== undefined) client.companySize = companySize;
  if (billingAddress !== undefined) client.billingAddress = billingAddress;
  if (gstOrTaxId !== undefined) client.gstOrTaxId = gstOrTaxId;

  await client.save();
  const updatedUser = await User.findById(req.user._id);
  res.json({ success: true, message: 'Client profile updated.', user: updatedUser.toJSON(), client });
};

exports.submitServiceRequest = async (req, res) => {
  const client = await getClientProfile(req.user._id);
  if (!client) {
    return res.status(404).json({ success: false, message: 'Client profile not found.' });
  }

  const enquiry = await ClientEnquiry.create({
    client: client._id,
    user: req.user._id,
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone || '',
    companyName: client.companyName,
    serviceType: req.body.serviceType || 'Software Development',
    budgetRange: req.body.budgetRange || 'To Be Discussed',
    timeline: req.body.timeline || 'Flexible',
    requirements: req.body.requirements,
    assignedEmployee: client.assignedEmployee?._id || null,
  });

  await sendClientEnquiryConfirmationEmail({
    name: req.user.name,
    email: req.user.email,
    serviceType: enquiry.serviceType,
  });
  await sendAdminNotificationEmail({
    subject: `Client Service Request (${client.companyName})`,
    heading: 'New Authenticated Client Request',
    detailsHtml: `<p><strong>Company:</strong> ${client.companyName}</p><p><strong>Service:</strong> ${enquiry.serviceType}</p><p>${enquiry.requirements}</p>`,
  });

  res.status(201).json({ success: true, message: 'Project / service request submitted.', enquiry });
};

exports.postProjectMessage = async (req, res) => {
  const client = await getClientProfile(req.user._id);
  const project = await Project.findOne({ _id: req.params.projectId, client: client._id, isDeleted: false });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found or access denied.' });
  }

  const entry = await appendProjectConversationEntry(project, req, 'client');

  await sendAdminNotificationEmail({
    subject: `Client Reply on Project ${project.projectCode}: ${project.title}`,
    heading: 'New Client Project Message',
    detailsHtml: `<p><strong>Client:</strong> ${req.user.name} (${client.companyName})</p><p><strong>Message:</strong> ${entry.message || '(Attachment / URL only)'}</p>${entry.externalUrl ? `<p><strong>Link:</strong> ${entry.externalUrl}</p>` : ''}${entry.attachmentName ? `<p><strong>Attachment:</strong> ${entry.attachmentName}</p>` : ''}`,
  });

  res.json({ success: true, message: 'Message added to project communication log.', project });
};

exports.createSupportTicket = async (req, res) => {
  const ticket = await TechnicalProblemRequest.create({
    user: req.user._id,
    requesterRole: 'client',
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone || '',
    category: req.body.category || 'Client System',
    priority: req.body.priority || 'High',
    subject: req.body.subject,
    description: req.body.description,
  });

  await sendAdminNotificationEmail({
    subject: `Client Support [${ticket.priority}]: ${ticket.subject}`,
    heading: 'New Client Support Request',
    detailsHtml: `<p><strong>Client:</strong> ${req.user.name} (${req.user.email})</p><p><strong>Subject:</strong> ${ticket.subject}</p><p>${ticket.description}</p>`,
  });

  res.status(201).json({ success: true, message: 'Technical support ticket created.', ticket });
};
