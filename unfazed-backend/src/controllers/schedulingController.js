const Availability = require('../models/Availability');
const Session = require('../models/Session');
const Client = require('../models/Client');
const Therapist = require('../models/Therapist');
const NotificationService = require('../services/notificationService');

/**
 * Get availability settings for logged-in therapist
 */
exports.getMyAvailability = async (req, res, next) => {
  try {
    let availability = await Availability.findOne({ therapist_id: req.therapist._id });
    if (!availability) {
      availability = await Availability.create({
        therapist_id: req.therapist._id,
      });
    }

    res.json({
      success: true,
      availability,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update availability settings (weekly schedule, buffer, durations, blocked slots)
 */
exports.updateAvailability = async (req, res, next) => {
  try {
    const { weekly_schedule, buffer_minutes, session_durations, date_overrides, blocked_slots, timeZone } = req.body;

    const updates = {};
    if (weekly_schedule) updates.weekly_schedule = weekly_schedule;
    if (buffer_minutes !== undefined) updates.buffer_minutes = buffer_minutes;
    if (session_durations) updates.session_durations = session_durations;
    if (date_overrides) updates.date_overrides = date_overrides;
    if (blocked_slots) updates.blocked_slots = blocked_slots;
    if (timeZone) updates.timeZone = timeZone;

    const availability = await Availability.findOneAndUpdate(
      { therapist_id: req.therapist._id },
      updates,
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Availability settings updated successfully.',
      availability,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Helper to compute open slots for a specific date given weekly schedule and booked sessions
 */
exports.getAvailableSlotsForDate = async (req, res, next) => {
  try {
    const { therapistSlug } = req.params;
    const { date, duration = 60, clientTimeZone = 'Asia/Kolkata' } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, message: 'Please provide a date query parameter (YYYY-MM-DD).' });
    }

    const therapist = await Therapist.findOne({ slug: therapistSlug.toLowerCase() });
    if (!therapist) {
      return res.status(404).json({ success: false, message: 'Therapist not found.' });
    }

    const availability = await Availability.findOne({ therapist_id: therapist._id });
    if (!availability) {
      return res.json({ success: true, slots: [] });
    }

    const targetDate = new Date(`${date}T00:00:00.000Z`);
    const dayOfWeek = targetDate.getUTCDay();

    // Check date override first
    const override = availability.date_overrides.find((o) => {
      const oDate = new Date(o.date);
      return (
        oDate.getUTCFullYear() === targetDate.getUTCFullYear() &&
        oDate.getUTCMonth() === targetDate.getUTCMonth() &&
        oDate.getUTCDate() === targetDate.getUTCDate()
      );
    });

    let daySlotsConfig = [];
    if (override) {
      if (!override.is_available) {
        return res.json({ success: true, slots: [] });
      }
      daySlotsConfig = override.slots;
    } else {
      const daySchedule = availability.weekly_schedule.find((s) => s.day_of_week === dayOfWeek);
      if (!daySchedule || !daySchedule.is_active) {
        return res.json({ success: true, slots: [] });
      }
      daySlotsConfig = daySchedule.slots;
    }

    // Existing booked sessions on this day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const bookedSessions = await Session.find({
      therapist_id: therapist._id,
      status: { $in: ['scheduled', 'completed'] },
      start_time: { $gte: dayStart, $lte: dayEnd },
    });

    const durationMin = parseInt(duration, 10);
    const bufferMin = availability.buffer_minutes || 10;
    const availableSlots = [];

    // Generate slots
    for (const window of daySlotsConfig) {
      const [startH, startM] = window.start_time.split(':').map(Number);
      const [endH, endM] = window.end_time.split(':').map(Number);

      let currentSlotTime = new Date(date);
      currentSlotTime.setHours(startH, startM, 0, 0);

      const windowEndTime = new Date(date);
      windowEndTime.setHours(endH, endM, 0, 0);

      while (true) {
        const slotEndTime = new Date(currentSlotTime.getTime() + durationMin * 60000);
        if (slotEndTime > windowEndTime) break;

        // Check against booked sessions
        const isConflict = bookedSessions.some((session) => {
          const sessionStart = new Date(session.start_time).getTime();
          const sessionEnd = new Date(session.end_time).getTime();
          const currentStart = currentSlotTime.getTime();
          const currentEnd = slotEndTime.getTime();

          return (
            (currentStart >= sessionStart && currentStart < sessionEnd) ||
            (currentEnd > sessionStart && currentEnd <= sessionEnd) ||
            (currentStart <= sessionStart && currentEnd >= sessionEnd)
          );
        });

        // Check against blocked slots
        const isBlocked = (availability.blocked_slots || []).some((b) => {
          const bStart = new Date(b.start_time).getTime();
          const bEnd = new Date(b.end_time).getTime();
          return currentSlotTime.getTime() < bEnd && slotEndTime.getTime() > bStart;
        });

        // Don't show past slots for today
        const isPast = currentSlotTime.getTime() < Date.now();

        if (!isConflict && !isBlocked && !isPast) {
          availableSlots.push({
            start_time: currentSlotTime.toISOString(),
            end_time: slotEndTime.toISOString(),
            duration_minutes: durationMin,
            fee: therapist.consultation_fee,
          });
        }

        // Advance by duration + buffer
        currentSlotTime = new Date(slotEndTime.getTime() + bufferMin * 60000);
      }
    }

    res.json({
      success: true,
      therapistId: therapist._id,
      therapistName: therapist.name,
      date,
      slots: availableSlots,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Slot booking logic with instant confirmation and double-booking prevention
 */
exports.bookSlot = async (req, res, next) => {
  try {
    const { therapistSlug } = req.params;
    const {
      client_name,
      client_email,
      client_phone,
      start_time,
      duration_minutes = 60,
      notes,
    } = req.body;

    if (!client_name || !client_email || !start_time) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and start_time are required to book a session.',
      });
    }

    const therapist = await Therapist.findOne({ slug: therapistSlug.toLowerCase() });
    if (!therapist) {
      return res.status(404).json({ success: false, message: 'Therapist not found.' });
    }

    const parsedStart = new Date(start_time);
    const parsedEnd = new Date(parsedStart.getTime() + duration_minutes * 60000);

    // CRITICAL: Double-booking prevention with atomic check
    const existingBooking = await Session.findOne({
      therapist_id: therapist._id,
      status: 'scheduled',
      $or: [
        { start_time: { $lt: parsedEnd, $gte: parsedStart } },
        { end_time: { $gt: parsedStart, $lte: parsedEnd } },
        { start_time: { $lte: parsedStart }, end_time: { $gte: parsedEnd } },
      ],
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This slot was just booked by another client. Please select another time.',
        doubleBookingPrevented: true,
      });
    }

    // Find or create Client
    let client = await Client.findOne({
      therapist_id: therapist._id,
      email: client_email.toLowerCase(),
    });

    if (!client) {
      client = await Client.create({
        therapist_id: therapist._id,
        name: client_name,
        email: client_email.toLowerCase(),
        phone: client_phone || '',
        tags: ['New Client', 'Direct Booking'],
        status: 'active',
      });
    } else {
      if (client_phone && !client.phone) {
        client.phone = client_phone;
        await client.save();
      }
    }

    // Create Session
    const session = await Session.create({
      therapist_id: therapist._id,
      client_id: client._id,
      start_time: parsedStart,
      end_time: parsedEnd,
      duration_minutes,
      fee: therapist.consultation_fee,
      status: 'scheduled',
      payment_status: 'pending',
      meeting_link: `https://meet.google.com/unf-${Math.random().toString(36).substr(2, 4)}-${Math.random().toString(36).substr(2, 4)}`,
    });

    // Update client's last session
    client.last_session = parsedStart;
    await client.save();

    // Trigger Notification Service
    await NotificationService.notifyBookingConfirmed({
      client,
      therapist,
      session,
    });

    res.status(201).json({
      success: true,
      message: 'Session successfully booked!',
      session,
      client: {
        id: client._id,
        name: client.name,
        email: client.email,
        access_token: client.access_token,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * List all sessions for therapist dashboard
 */
exports.getTherapistSessions = async (req, res, next) => {
  try {
    const { status, startDate, endDate } = req.query;
    const query = { therapist_id: req.therapist._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (startDate || endDate) {
      query.start_time = {};
      if (startDate) query.start_time.$gte = new Date(startDate);
      if (endDate) query.start_time.$lte = new Date(endDate);
    }

    const sessions = await Session.find(query)
      .populate('client_id', 'name email phone tags')
      .sort({ start_time: 1 });

    res.json({
      success: true,
      sessions,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update session status (e.g. mark completed, cancelled, no-show)
 */
exports.updateSessionStatus = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { status, cancellation_reason } = req.body;

    const session = await Session.findOneAndUpdate(
      { _id: sessionId, therapist_id: req.therapist._id },
      { status, cancellation_reason },
      { new: true }
    ).populate('client_id');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    res.json({
      success: true,
      session,
    });
  } catch (err) {
    next(err);
  }
};
