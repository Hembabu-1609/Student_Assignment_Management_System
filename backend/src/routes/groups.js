const express = require('express');
const router = express.Router();
const { Group, User, GroupMember, Assignment, SubmissionConfirmation } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { sendInvitation } = require('../utils/email');

// create group (student creates and becomes owner)
router.post('/', authMiddleware, async (req, res) => {
    const { name, description } = req.body;
    const group = await Group.create({ name, description, ownerId: req.user.id });
    await GroupMember.create({ groupId: group.id, userId: req.user.id, role: 'owner' });
    res.json(group);
});

// add member by email or studentId
router.post('/:id/members', authMiddleware, async (req, res) => {
    const groupId = req.params.id;
    const { email, studentId } = req.body;

    // First check if the group exists
    const group = await Group.findByPk(groupId);
    if (!group) {
        return res.status(404).json({ message: 'Group not found' });
    }

    // Check if inviter is member of the group
    const inviterMember = await GroupMember.findOne({
        where: { groupId, userId: req.user.id }
    });
    if (!inviterMember) {
        return res.status(403).json({ message: 'You are not a member of this group' });
    }

    // Find the user to invite
    const user = await User.findOne({ where: email ? { email } : { studentId } });
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    // Check if user is already a member
    const existing = await GroupMember.findOne({ where: { groupId, userId: user.id } });
    if (existing) {
        return res.status(400).json({ message: 'Already a member' });
    }

    const inviter = await User.findByPk(req.user.id);

    // Create member and send invitation
    const member = await GroupMember.create({ groupId, userId: user.id, role: 'member' });

    try {
        await sendInvitation(user.email, group.name, inviter.name);
        res.json({ ...member.toJSON(), emailSent: true });
    } catch (err) {
        console.error('Email error:', err);
        res.json({ ...member.toJSON(), emailSent: false });
    }
});

// list groups for current user
router.get('/', authMiddleware, async (req, res) => {
    const groups = await Group.findAll({ include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email'] }], where: { '$members.id$': req.user.id }, raw: false });
    // if above doesn't work due to sequelize complexities, fallback to finding by membership table
    if (!groups || groups.length === 0) {
        const memberships = await GroupMember.findAll({ where: { userId: req.user.id } });
        const ids = memberships.map(m => m.groupId);
        const gs = await Group.findAll({ where: { id: ids }, include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email'] }] });
        return res.json(gs);
    }
    res.json(groups);
});

// confirm submission: two-step
router.post('/:id/assignments/:assignmentId/confirm', authMiddleware, async (req, res) => {
    const { id, assignmentId } = req.params;
    const { step } = req.body; // step 1 -> 'submitted' step 2 -> 'confirm'
    const group = await Group.findByPk(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    // check membership
    const member = await GroupMember.findOne({ where: { groupId: id, userId: req.user.id } });
    if (!member) return res.status(403).json({ message: 'Not a group member' });

    let confirmation = await SubmissionConfirmation.findOne({ where: { groupId: id, assignmentId } });
    if (!confirmation) {
        confirmation = await SubmissionConfirmation.create({ groupId: id, assignmentId, confirmedBy: req.user.id, step: step || 1, status: 'pending' });
    } else {
        // advance or set status
        if (step === 2) { confirmation.step = 2; confirmation.status = 'confirmed'; confirmation.confirmedBy = req.user.id; }
        else { confirmation.step = 1; confirmation.status = 'pending'; confirmation.confirmedBy = req.user.id; }
        await confirmation.save();
    }
    res.json(confirmation);
});

// admin: get group confirmations
router.get('/:id/confirmations', authMiddleware, async (req, res) => {
    const groupId = req.params.id;
    const confirmations = await SubmissionConfirmation.findAll({ where: { groupId } });
    res.json(confirmations);
});

module.exports = router;
