const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

// Create reusable transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendInvitation = async (to, groupName, inviter) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject: `Invitation to join group: ${groupName}`,
        html: `
      <h2>Group Invitation</h2>
      <p>You have been invited to join the group "${groupName}" by ${inviter}.</p>
      <p>Please log in to the Student Assignment Management System to accept the invitation.</p>
    `
    };

    return transporter.sendMail(mailOptions);
};

module.exports = { sendInvitation };