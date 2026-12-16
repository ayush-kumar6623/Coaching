const axios = require('axios');
const crypto = require('crypto');
const Notification = require('../models/Notification');

const generateToken = () => {
  return crypto.randomBytes(16).toString('hex');
};

const sendAbsentNotification = async ({ student, date }) => {
  try {
    const parentMobile = student.fatherMobile || student.motherMobile || student.studentMobile;
    const token = generateToken();
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const responseLink = `${frontendUrl}/parent-response/${token}`;

    const message = `Dear Parent, your child ${student.name} has not arrived at coaching today (${date}). Please confirm whether they will come or not: ${responseLink}`;

    let status = 'Test Mode';

    const tokenEnv = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (tokenEnv && phoneId && tokenEnv !== 'your_whatsapp_token') {
      try {
        const cleanNumber = parentMobile.replace(/[^0-9]/g, '');

        await axios.post(
          `https://graph.facebook.com/v19.0/${phoneId}/messages`,
          {
            messaging_product: 'whatsapp',
            to: cleanNumber,
            type: 'text',
            text: { body: message }
          },
          {
            headers: {
              Authorization: `Bearer ${tokenEnv}`,
              'Content-Type': 'application/json'
            }
          }
        );
        status = 'Sent';
      } catch (apiError) {
        status = 'Failed';
      }
    }

    const notification = await Notification.create({
      student: student._id,
      parentMobile,
      message,
      channel: 'WhatsApp',
      status,
      token,
      date
    });

    return {
      success: true,
      notification,
      token,
      link: responseLink
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendAbsentNotification,
  generateToken
};
