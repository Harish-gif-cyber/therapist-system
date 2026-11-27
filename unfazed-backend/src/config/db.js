const mongoose = require('mongoose');

const connectDB = async () => {
  const autoSeedIfEmpty = async () => {
    try {
      const Therapist = require('../models/Therapist');
      const count = await Therapist.countDocuments();
      if (count === 0) {
        console.log('[MongoDB] Empty database detected. Running initial seed...');
        // Run internal seeder
        const bcrypt = require('bcryptjs');
        const SubscriptionTierConfig = require('../models/SubscriptionTierConfig');
        const Availability = require('../models/Availability');
        const Package = require('../models/Package');
        const Client = require('../models/Client');
        const Session = require('../models/Session');
        const SessionNote = require('../models/SessionNote');
        const Payment = require('../models/Payment');

        // Tiers
        await SubscriptionTierConfig.create([
          {
            tier_id: 'Starter',
            name: 'Starter Plan',
            monthly_price: 0,
            annual_price: 0,
            caps: { max_active_clients: 5, max_packages: 1, analytics_history_days: 30, storage_mb: 250 },
            feature_flags: { soap_dap_templates: false, advanced_analytics: false, whatsapp_reminders: false, custom_branding: false, session_packages: true, export_invoices: true },
          },
          {
            tier_id: 'Pro',
            name: 'Professional Practice',
            monthly_price: 1499,
            annual_price: 14990,
            caps: { max_active_clients: 30, max_packages: 5, analytics_history_days: 365, storage_mb: 2000 },
            feature_flags: { soap_dap_templates: true, advanced_analytics: true, whatsapp_reminders: true, custom_branding: true, session_packages: true, export_invoices: true, priority_support: true },
          },
          {
            tier_id: 'Practice',
            name: 'Group Practice & Clinic',
            monthly_price: 3499,
            annual_price: 34990,
            caps: { max_active_clients: -1, max_packages: 20, analytics_history_days: -1, storage_mb: 10000 },
            feature_flags: { soap_dap_templates: true, advanced_analytics: true, whatsapp_reminders: true, custom_branding: true, session_packages: true, export_invoices: true, priority_support: true },
          },
        ]);

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash('password123', salt);

        const t1 = await Therapist.create({
          name: 'Dr. Aditi Sharma',
          email: 'aditi.sharma@example.com',
          password_hash: passwordHash,
          slug: 'dr-sharma',
          title: 'Senior Clinical Psychologist & Psychotherapist',
          bio: 'Over 8 years of clinical experience specializing in Anxiety, Mood Disorders, Adult ADHD, and CBT.',
          specializations: ['Anxiety & Depression', 'Cognitive Behavioral Therapy (CBT)', 'Adult ADHD', 'Work Stress & Burnout'],
          languages: ['English', 'Hindi'],
          credentials: 'Ph.D. Clinical Psychology (NIMHANS), RCI Reg. A-78901',
          experience_years: 8,
          consultation_fee: 1800,
          currency: 'INR',
          avatar: 'https://images.unsplash.com/photo-1594824813637-c737976e1966?w=500&auto=format&fit=crop&q=80',
          phone: '+91 98765 43210',
          subscription_tier: 'Pro',
          subscription_status: 'active',
        });

        const t2 = await Therapist.create({
          name: 'Dr. Rohan Mehta',
          email: 'rohan.mehta@example.com',
          password_hash: passwordHash,
          slug: 'dr-mehta',
          title: 'Counseling Psychologist & Relationship Coach',
          bio: 'Dedicated to helping individuals and couples build authentic connections and emotional resilience.',
          specializations: ['Relationship & Couples Therapy', 'Grief Counseling', 'Life Transitions'],
          languages: ['English', 'Hindi', 'Gujarati'],
          credentials: 'M.Sc. Counseling Psychology, Certified EFT Practitioner',
          experience_years: 5,
          consultation_fee: 1400,
          currency: 'INR',
          avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&auto=format&fit=crop&q=80',
          phone: '+91 91234 56789',
          subscription_tier: 'Starter',
          subscription_status: 'active',
        });

        await Availability.create({
          therapist_id: t1._id,
          weekly_schedule: [
            { day_of_week: 1, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] },
            { day_of_week: 2, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] },
            { day_of_week: 3, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] },
            { day_of_week: 4, is_active: true, slots: [{ start_time: '09:00', end_time: '18:00' }] },
            { day_of_week: 5, is_active: true, slots: [{ start_time: '09:00', end_time: '17:00' }] },
            { day_of_week: 6, is_active: true, slots: [{ start_time: '10:00', end_time: '14:00' }] },
            { day_of_week: 0, is_active: false, slots: [] },
          ],
        });

        await Availability.create({
          therapist_id: t2._id,
          weekly_schedule: [
            { day_of_week: 1, is_active: true, slots: [{ start_time: '10:00', end_time: '17:00' }] },
            { day_of_week: 3, is_active: true, slots: [{ start_time: '10:00', end_time: '17:00' }] },
            { day_of_week: 5, is_active: true, slots: [{ start_time: '10:00', end_time: '17:00' }] },
          ],
        });

        const p3 = await Package.create({
          therapist_id: t1._id,
          title: '3-Session Kickstart Package',
          total_sessions: 3,
          price: 4900,
          per_session_rate: 1633,
        });

        const p6 = await Package.create({
          therapist_id: t1._id,
          title: '6-Session Healing Bundle',
          total_sessions: 6,
          price: 9200,
          per_session_rate: 1533,
        });

        const c1 = await Client.create({
          therapist_id: t1._id,
          name: 'Ananya Verma',
          email: 'ananya.verma@example.com',
          phone: '+91 98111 22233',
          status: 'active',
          tags: ['Anxiety', 'CBT'],
          access_token: 'portal_tok_ananya_01',
          intake: {
            demographics: { age: 28, gender: 'Female', occupation: 'UX Designer' },
            presenting_concern: 'Severe generalized anxiety and persistent panic symptoms during meetings.',
            goals_for_therapy: 'Acquire concrete coping tools for panic attacks.',
          },
          consent: { agreed: true, timestamp: new Date(), ip_address: '127.0.0.1', client_signature_name: 'Ananya Verma' },
        });

        const s1 = await Session.create({
          therapist_id: t1._id,
          client_id: c1._id,
          start_time: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          end_time: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 3600000),
          duration_minutes: 60,
          fee: 1800,
          status: 'completed',
          payment_status: 'paid',
        });

        await Session.create({
          therapist_id: t1._id,
          client_id: c1._id,
          start_time: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          end_time: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 3600000),
          duration_minutes: 60,
          fee: 1800,
          status: 'scheduled',
          payment_status: 'paid',
        });

        await SessionNote.create({
          therapist_id: t1._id,
          client_id: c1._id,
          session_id: s1._id,
          type: 'private',
          format: 'soap',
          title: 'Intake Assessment (Private Note)',
          soap_data: {
            subjective: 'Client reports panic sensations during team meetings, rated 8/10.',
            objective: 'Affect anxious, speech hurried. High motivation for CBT.',
            assessment: 'Generalized Anxiety Disorder with panic triggers.',
            plan: 'Introduced 4-7-8 breathing. Assigned thought record.',
          },
        });

        await SessionNote.create({
          therapist_id: t1._id,
          client_id: c1._id,
          session_id: s1._id,
          type: 'shared',
          format: 'freeform',
          title: 'Session 1 Summary & Homework',
          content: '<p>Practice 4-7-8 diaphragmatic breathing twice daily. Reframing catastrophic thoughts.</p>',
        });

        await Payment.create({
          therapist_id: t1._id,
          client_id: c1._id,
          session_id: s1._id,
          amount: 1800,
          platform_fee: 36,
          net_amount: 1764,
          status: 'paid',
          invoice_number: 'INV-2025-100234',
        });

        console.log('[MongoDB] Auto-seeding completed successfully.');
      }
    } catch (seedErr) {
      console.warn('[MongoDB AutoSeed Warning]:', seedErr.message);
    }
  };

  try {
    const mongoUri = process.env.MONGO_URI;

    if (mongoUri && mongoUri.startsWith('mongodb')) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
      console.log(`[MongoDB] Connected to database: ${mongoose.connection.host}`);
      await autoSeedIfEmpty();
      return;
    }

    throw new Error('No valid external MONGO_URI configured.');
  } catch (error) {
    console.warn(`[MongoDB Notice] ${error.message}. Initializing MongoMemoryServer...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create({
        instance: {
          startupTimeout: 60000,
        },
      });
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log(`[MongoDB] Connected to In-Memory MongoDB at: ${uri}`);
      await autoSeedIfEmpty();
    } catch (memError) {
      console.error(`[MongoDB Fatal Error] ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
