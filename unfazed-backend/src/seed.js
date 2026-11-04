const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const Therapist = require('./models/Therapist');
const Client = require('./models/Client');
const Session = require('./models/Session');
const SessionNote = require('./models/SessionNote');
const Availability = require('./models/Availability');
const Payment = require('./models/Payment');
const Package = require('./models/Package');
const ClientPackage = require('./models/ClientPackage');
const SubscriptionTierConfig = require('./models/SubscriptionTierConfig');

async function seedData() {
  try {
    console.log('[Seed] Connecting to database...');
    await connectDB();

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      Therapist.deleteMany({}),
      Client.deleteMany({}),
      Session.deleteMany({}),
      SessionNote.deleteMany({}),
      Availability.deleteMany({}),
      Payment.deleteMany({}),
      Package.deleteMany({}),
      ClientPackage.deleteMany({}),
      SubscriptionTierConfig.deleteMany({}),
    ]);

    // 1. Seed Subscription Tier Configurations
    console.log('[Seed] Seeding Subscription Tier Configs...');
    await SubscriptionTierConfig.create([
      {
        tier_id: 'Starter',
        name: 'Starter Plan',
        tagline: 'Ideal for solo therapists beginning their private practice journey',
        monthly_price: 0,
        annual_price: 0,
        caps: {
          max_active_clients: 5,
          max_packages: 1,
          analytics_history_days: 30,
          storage_mb: 250,
        },
        feature_flags: {
          soap_dap_templates: false,
          advanced_analytics: false,
          whatsapp_reminders: false,
          custom_branding: false,
          session_packages: true,
          export_invoices: true,
          priority_support: false,
        },
      },
      {
        tier_id: 'Pro',
        name: 'Professional Practice',
        tagline: 'Full practice acceleration for high-volume independent therapists',
        monthly_price: 1499,
        annual_price: 14990,
        caps: {
          max_active_clients: 30,
          max_packages: 5,
          analytics_history_days: 365,
          storage_mb: 2000,
        },
        feature_flags: {
          soap_dap_templates: true,
          advanced_analytics: true,
          whatsapp_reminders: true,
          custom_branding: true,
          session_packages: true,
          export_invoices: true,
          priority_support: true,
        },
      },
      {
        tier_id: 'Practice',
        name: 'Group Practice & Clinic',
        tagline: 'Uncapped power for thriving clinics and multi-therapist practices',
        monthly_price: 3499,
        annual_price: 34990,
        caps: {
          max_active_clients: -1, // Unlimited
          max_packages: 20,
          analytics_history_days: -1,
          storage_mb: 10000,
        },
        feature_flags: {
          soap_dap_templates: true,
          advanced_analytics: true,
          whatsapp_reminders: true,
          custom_branding: true,
          session_packages: true,
          export_invoices: true,
          priority_support: true,
        },
      },
    ]);

    // 2. Seed Therapists
    console.log('[Seed] Seeding Therapists...');
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    const therapist1 = await Therapist.create({
      name: 'Dr. Aditi Sharma',
      email: 'aditi.sharma@example.com',
      password_hash: passwordHash,
      slug: 'dr-sharma',
      title: 'Senior Clinical Psychologist & Psychotherapist',
      bio: 'Over 8 years of clinical experience specializing in Anxiety, Mood Disorders, Adult ADHD, and CBT. Passionate about empowering clients towards emotional resilience and mindful living.',
      specializations: ['Anxiety & Depression', 'Cognitive Behavioral Therapy (CBT)', 'Adult ADHD', 'Work Stress & Burnout'],
      languages: ['English', 'Hindi'],
      credentials: 'Ph.D. Clinical Psychology (NIMHANS), RCI Reg. A-78901',
      experience_years: 8,
      consultation_fee: 1800,
      currency: 'INR',
      avatar: 'https://images.unsplash.com/photo-1594824813637-c737976e1966?w=500&auto=format&fit=crop&q=80',
      phone: '+91 98765 43210',
      clinic_address: 'Indiranagar 100ft Road, Bengaluru & Secure Telehealth',
      subscription_tier: 'Pro', // Has SOAP/DAP and Advanced Analytics unlocked!
      subscription_status: 'active',
    });

    const therapist2 = await Therapist.create({
      name: 'Dr. Rohan Mehta',
      email: 'rohan.mehta@example.com',
      password_hash: passwordHash,
      slug: 'dr-mehta',
      title: 'Counseling Psychologist & Relationship Coach',
      bio: 'Dedicated to helping individuals and couples build authentic connections, resolve conflict, and develop healthy boundary systems.',
      specializations: ['Relationship & Couples Therapy', 'Grief Counseling', 'Life Transitions', 'Mindfulness'],
      languages: ['English', 'Hindi', 'Gujarati'],
      credentials: 'M.Sc. Counseling Psychology, Certified EFT Practitioner',
      experience_years: 5,
      consultation_fee: 1400,
      currency: 'INR',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&auto=format&fit=crop&q=80',
      phone: '+91 91234 56789',
      subscription_tier: 'Starter', // Starter tier: test entitlement limits!
      subscription_status: 'active',
    });

    // 3. Seed Availability
    console.log('[Seed] Seeding Availability...');
    await Availability.create({
      therapist_id: therapist1._id,
      timeZone: 'Asia/Kolkata',
      buffer_minutes: 10,
      session_durations: [30, 45, 60, 90],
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
      therapist_id: therapist2._id,
      timeZone: 'Asia/Kolkata',
      buffer_minutes: 15,
      session_durations: [45, 60],
      weekly_schedule: [
        { day_of_week: 1, is_active: true, slots: [{ start_time: '10:00', end_time: '17:00' }] },
        { day_of_week: 3, is_active: true, slots: [{ start_time: '10:00', end_time: '17:00' }] },
        { day_of_week: 5, is_active: true, slots: [{ start_time: '10:00', end_time: '17:00' }] },
      ],
    });

    // 4. Seed Packages
    console.log('[Seed] Seeding Packages...');
    const package3 = await Package.create({
      therapist_id: therapist1._id,
      title: '3-Session Kickstart Package',
      description: 'Ideal for short-term acute stress management or targeted goal setting.',
      total_sessions: 3,
      price: 4900,
      per_session_rate: 1633,
      discount_percentage: 10,
      validity_days: 60,
    });

    const package6 = await Package.create({
      therapist_id: therapist1._id,
      title: '6-Session Healing Bundle',
      description: 'Recommended for anxiety reduction, cognitive restructuring, and consistent habit change.',
      total_sessions: 6,
      price: 9200,
      per_session_rate: 1533,
      discount_percentage: 15,
      validity_days: 90,
    });

    const package12 = await Package.create({
      therapist_id: therapist1._id,
      title: '12-Session Transformation Journey',
      description: 'Comprehensive deep clinical therapy with ongoing homework and regular progress tracking.',
      total_sessions: 12,
      price: 17200,
      per_session_rate: 1433,
      discount_percentage: 20,
      validity_days: 180,
    });

    // 5. Seed Clients
    console.log('[Seed] Seeding Clients...');
    const client1 = await Client.create({
      therapist_id: therapist1._id,
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      phone: '+91 98111 22233',
      status: 'active',
      tags: ['Anxiety', 'CBT', 'Weekly'],
      access_token: 'portal_tok_ananya_01',
      intake: {
        demographics: {
          age: 28,
          gender: 'Female',
          occupation: 'Senior UX Designer',
          emergency_contact_name: 'Vikram Verma',
          emergency_contact_phone: '+91 98111 22244',
          relationship: 'Spouse',
        },
        presenting_concern: 'Severe generalized anxiety and persistent panic symptoms during quarterly team reviews.',
        history: 'Occasional mild depressive symptoms in college, first clinical intervention.',
        previous_therapy: false,
        current_medications: 'None',
        goals_for_therapy: 'Acquire concrete coping tools for panic attacks and reframe catastrophic cognitive distortions.',
      },
      consent: {
        agreed: true,
        timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        ip_address: '152.58.12.44',
        terms_version: 'v1.0-2025',
        client_signature_name: 'Ananya Verma',
      },
    });

    const client2 = await Client.create({
      therapist_id: therapist1._id,
      name: 'Rahul Sen',
      email: 'rahul.sen@example.com',
      phone: '+91 98333 44455',
      status: 'active',
      tags: ['Work Burnout', 'Bi-weekly'],
      access_token: 'portal_tok_rahul_02',
      intake: {
        demographics: {
          age: 34,
          gender: 'Male',
          occupation: 'VP Engineering',
          emergency_contact_name: 'Pooja Sen',
          emergency_contact_phone: '+91 98333 44400',
          relationship: 'Sister',
        },
        presenting_concern: 'Chronic sleep disruption and emotional exhaustion from corporate workload.',
        history: 'No prior mental health admissions.',
        previous_therapy: true,
        current_medications: 'Melatonin 3mg',
        goals_for_therapy: 'Establish firm boundaries and disconnect from after-hours work communication.',
      },
      consent: {
        agreed: true,
        timestamp: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        ip_address: '152.58.19.82',
        terms_version: 'v1.0-2025',
        client_signature_name: 'Rahul Sen',
      },
    });

    const client3 = await Client.create({
      therapist_id: therapist1._id,
      name: 'Sneha Kulkarni',
      email: 'sneha.k@example.com',
      phone: '+91 98555 66677',
      status: 'active',
      tags: ['Depression', 'Self-Esteem'],
      access_token: 'portal_tok_sneha_03',
      intake: {
        demographics: { age: 24, gender: 'Female', occupation: 'Postgraduate Student' },
        presenting_concern: 'Persistent low mood and loss of motivation following competitive exam setback.',
        goals_for_therapy: 'Rebuild self-worth and manage negative self-talk.',
      },
      consent: { agreed: true, timestamp: new Date(), ip_address: '127.0.0.1', client_signature_name: 'Sneha Kulkarni' },
    });

    // 6. Seed ClientPackage
    await ClientPackage.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      package_id: package6._id,
      total_sessions: 6,
      used_sessions: 2,
      remaining_sessions: 4,
      purchased_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      expires_at: new Date(Date.now() + 70 * 24 * 60 * 60 * 1000),
      status: 'active',
    });

    // 7. Seed Sessions (past completed, upcoming scheduled, and one no-show for analytics pipeline)
    console.log('[Seed] Seeding Sessions...');
    const pastDate1 = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    pastDate1.setHours(10, 0, 0, 0);
    const pastEnd1 = new Date(pastDate1.getTime() + 60 * 60 * 1000);

    const session1 = await Session.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      start_time: pastDate1,
      end_time: pastEnd1,
      duration_minutes: 60,
      fee: 1800,
      status: 'completed',
      payment_status: 'paid',
      meeting_link: 'https://meet.google.com/unf-session-01',
    });

    const pastDate2 = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    pastDate2.setHours(14, 0, 0, 0);
    const pastEnd2 = new Date(pastDate2.getTime() + 60 * 60 * 1000);

    const session2 = await Session.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      start_time: pastDate2,
      end_time: pastEnd2,
      duration_minutes: 60,
      fee: 1800,
      status: 'completed',
      payment_status: 'paid',
      meeting_link: 'https://meet.google.com/unf-session-02',
    });

    const noShowDate = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
    noShowDate.setHours(11, 0, 0, 0);
    await Session.create({
      therapist_id: therapist1._id,
      client_id: client2._id,
      start_time: noShowDate,
      end_time: new Date(noShowDate.getTime() + 60 * 60 * 1000),
      duration_minutes: 60,
      fee: 1800,
      status: 'no_show',
      payment_status: 'paid',
    });

    const upcomingDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    upcomingDate.setHours(11, 0, 0, 0);
    const upcomingEnd = new Date(upcomingDate.getTime() + 60 * 60 * 1000);

    await Session.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      start_time: upcomingDate,
      end_time: upcomingEnd,
      duration_minutes: 60,
      fee: 1800,
      status: 'scheduled',
      payment_status: 'paid',
      meeting_link: 'https://meet.google.com/unf-session-upcoming',
    });

    // 8. Seed Clinical Notes (SOAP, DAP, and Freeform; Private vs Shared)
    console.log('[Seed] Seeding Session Notes (Private vs Shared)...');

    // Private SOAP note (Only visible to therapist!)
    await SessionNote.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      session_id: session1._id,
      type: 'private',
      format: 'soap',
      title: 'Clinical SOAP Note - Intake & Cognitive Assessment',
      soap_data: {
        subjective: 'Client reports sudden onset of shortness of breath and intense trembling preceding presentation in executive meeting. Rates distress as 8/10 on SUD scale.',
        objective: 'Client was cooperative, speech slightly hurried, affect anxious with mild psychomotor agitation. Thought process coherent without delusional ideation.',
        assessment: 'Generalized Anxiety Disorder (F41.1) with situational panic triggers. High introspective capacity and motivated for CBT homework.',
        plan: 'Introduced 4-7-8 diaphragmatic breathing. Assigned thought record worksheet for catastrophic appraisals. Follow up next Tuesday.',
      },
      tags: ['Intake', 'GAD', 'CBT'],
      session_date: pastDate1,
    });

    // Shared note with Client (Client CAN see this in Client Portal!)
    await SessionNote.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      session_id: session1._id,
      type: 'shared',
      format: 'freeform',
      title: 'Session Summary & Mindfulness Exercise',
      content: `<h3>Key Insights from Session 1</h3>
<p>Today we explored how physical tension and rapid catastrophic thoughts amplify anxiety. Remember that physical sensations like a racing heart are a natural adrenaline surge, not an actual physical danger.</p>
<h4>Your Action Plan for This Week:</h4>
<ul>
  <li>Practice the <strong>4-7-8 breathing technique</strong> twice daily for 3 minutes.</li>
  <li>Whenever you notice the thought <em>"I cannot handle this meeting"</em>, write down: <em>"This is uncomfortable, but I have handled challenging meetings before."</em></li>
</ul>`,
      tags: ['Action Items', 'Homework', 'Breathing Exercise'],
      session_date: pastDate1,
    });

    // Another Private DAP note
    await SessionNote.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      session_id: session2._id,
      type: 'private',
      format: 'dap',
      title: 'DAP Clinical Follow-Up - Exposure & Homework Review',
      dap_data: {
        description: 'Reviewed thought record worksheet completed by client. Client successfully utilized 4-7-8 breathing before 2 presentations this week.',
        assessment: 'Reduction in reported panic peak from 8/10 to 5/10. Client demonstrated understanding of automatic negative thoughts (ANTs).',
        plan: 'Proceed to hierarchical behavioral exposure exercises. Continue with weekly cadence.',
      },
      tags: ['Progress', 'CBT Exposure'],
      session_date: pastDate2,
    });

    // 9. Seed Payments with GST and Invoices
    console.log('[Seed] Seeding Payments...');
    const payment1 = await Payment.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      session_id: session1._id,
      amount: 1800,
      currency: 'INR',
      platform_fee: 36,
      net_amount: 1764,
      gst_amount: 274.58,
      status: 'paid',
      gateway_order_id: 'order_seed_001',
      gateway_transaction_id: 'pay_sim_001',
      invoice_number: 'INV-2025-100234',
      invoice_generated_at: pastDate1,
    });

    const payment2 = await Payment.create({
      therapist_id: therapist1._id,
      client_id: client1._id,
      package_id: package6._id,
      amount: 9200,
      currency: 'INR',
      platform_fee: 184,
      net_amount: 9016,
      gst_amount: 1403.39,
      status: 'paid',
      gateway_order_id: 'order_seed_002',
      gateway_transaction_id: 'pay_sim_002',
      invoice_number: 'INV-2025-100235',
      invoice_generated_at: pastDate2,
    });

    console.log('✅ [Seed Completed Successfully!]');
    console.log('--------------------------------------------------');
    console.log('Therapist Login Credentials:');
    console.log('  1) Dr. Aditi Sharma (Pro Plan):');
    console.log('     Email: aditi.sharma@example.com | Password: password123');
    console.log('     Public Profile: /dr-sharma');
    console.log('  2) Dr. Rohan Mehta (Starter Plan - test limits):');
    console.log('     Email: rohan.mehta@example.com | Password: password123');
    console.log('     Public Profile: /dr-mehta');
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('❌ [Seed Error]:', error);
    process.exit(1);
  }
}

seedData();
