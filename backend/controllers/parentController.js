const Notification = require('../models/Notification');
const ParentResponse = require('../models/ParentResponse');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const getDetailsByToken = async (req, res) => {
  try {
    const { token } = req.params;

    const notification = await Notification.findOne({ token }).populate({
      path: 'student',
      populate: { path: 'batch' }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Invalid or expired response link' });
    }

    const existingResponse = await ParentResponse.findOne({ token });

    res.json({
      student: {
        _id: notification.student._id,
        name: notification.student.name,
        rollNumber: notification.student.rollNumber,
        className: notification.student.className,
        batchName: notification.student.batch ? notification.student.batch.batchName : 'General'
      },
      date: notification.date,
      token,
      alreadyResponded: Boolean(existingResponse),
      response: existingResponse || null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const submitParentResponse = async (req, res) => {
  try {
    const { token, responseType, expectedArrivalTime, parentNote } = req.body;

    if (!token || !responseType) {
      return res.status(400).json({ message: 'Token and responseType are required' });
    }

    const notification = await Notification.findOne({ token }).populate('student');
    if (!notification) {
      return res.status(404).json({ message: 'Invalid or expired notification token' });
    }

    const student = notification.student;

    const parentResponse = await ParentResponse.findOneAndUpdate(
      { token },
      {
        student: student._id,
        batch: student.batch,
        date: notification.date,
        responseType,
        expectedArrivalTime: expectedArrivalTime || '',
        parentNote: parentNote || '',
        token
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (responseType === 'will_not_come') {
      await Attendance.findOneAndUpdate(
        { student: student._id, date: notification.date },
        {
          student: student._id,
          batch: student.batch,
          date: notification.date,
          status: 'Leave',
          remarks: 'Parent reported: Child will not come today'
        },
        { upsert: true }
      );
    }

    res.json({
      message: 'Thank you! Your response has been recorded successfully and notified to the teacher.',
      parentResponse
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllParentResponses = async (req, res) => {
  try {
    const { date, batchId } = req.query;
    let query = {};

    if (date) query.date = date;
    if (batchId) query.batch = batchId;

    const responses = await ParentResponse.find(query)
      .populate('student', 'name rollNumber className fatherMobile')
      .populate('batch', 'batchName')
      .sort({ createdAt: -1 });

    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const myVerifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'coaching_webhook_token_123';

  if (mode && token) {
    if (mode === 'subscribe' && token === myVerifyToken) {
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
};

const handleWebhook = async (req, res) => {
  try {
    res.status(200).send('EVENT_RECEIVED');
  } catch (error) {
    console.error('Webhook error:', error);
  }
};

module.exports = {
  getDetailsByToken,
  submitParentResponse,
  getAllParentResponses,
  verifyWebhook,
  handleWebhook
};
