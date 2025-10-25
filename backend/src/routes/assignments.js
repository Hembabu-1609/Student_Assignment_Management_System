const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { Assignment, SubmissionConfirmation, Group, GroupMember } = require('../models');
const { authMiddleware, requireRole } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB file size limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'), false);
        }
    }
});

// create assignment (admin)
router.post('/', authMiddleware, requireRole('admin'), async (req, res) => {
    const { title, description, dueDate, onedriveLink, target } = req.body;
    const a = await Assignment.create({ title, description, dueDate, onedriveLink, target: target || 'all' });
    res.json(a);
});

// list assignments (all authenticated)
router.get('/', authMiddleware, async (req, res) => {
    const assignments = await Assignment.findAll({ order: [['createdAt', 'DESC']] });
    res.json(assignments);
});

// get single assignment
router.get('/:id', authMiddleware, async (req, res) => {
    const id = req.params.id;
    const assignment = await Assignment.findByPk(id);
    if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
    }
    res.json(assignment);
});

// get assignment with confirmations by group (admin)
router.get('/:id/confirmations', authMiddleware, requireRole('admin'), async (req, res) => {
    const id = req.params.id;
    const confirms = await SubmissionConfirmation.findAll({ where: { assignmentId: id }, include: [{ model: Group }] });
    res.json(confirms);
});

// handle file submission for assignment
router.post('/:id/submit', authMiddleware, upload.single('file'), async (req, res) => {
    try {
        const assignmentId = req.params.id;
        const userId = req.user.id;

        // Check if assignment exists
        const assignment = await Assignment.findByPk(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Get user's group membership
        const groupMember = await GroupMember.findOne({
            where: { userId },
            include: {
                model: Group,
                required: true
            }
        });

        if (!groupMember || !groupMember.Group) {
            return res.status(403).json({ message: 'Must be in a group to submit' });
        }

        // Create or update submission record
        let submission = await SubmissionConfirmation.findOne({
            where: {
                assignmentId,
                groupId: groupMember.groupId
            }
        });

        if (!submission) {
            submission = await SubmissionConfirmation.create({
                assignmentId,
                groupId: groupMember.groupId,
                status: 'pending',
                step: 1,
                confirmedBy: userId,
                filePath: req.file.path
            });
        } else {
            submission.filePath = req.file.path;
            submission.status = 'pending';
            submission.step = 1;
            submission.confirmedBy = userId;
            await submission.save();
        }

        res.json(submission);
    } catch (error) {
        console.error('File upload error:', error);
        res.status(500).json({ message: 'Error processing file upload' });
    }
});

module.exports = router;
