import {
  Booking,
  LedgerTransaction,
  Member,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import { STARTING_CREDITS } from '../engine/skillswapEngine';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function createSeedMembers(): Member[] {
  return [
    {
      id: 'mem_alex',
      name: 'Alex Morgan',
      initials: 'AM',
      department: 'Computer Science',
      bio: 'Senior CS undergrad specializing in TypeScript, React architecture, and system design.',
      avatarTone: 'bg-indigo-600 text-white',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem_sarah',
      name: 'Sarah Chen',
      initials: 'SC',
      department: 'Interaction Design',
      bio: 'Product design fellow teaching Figma systems, UX critique, and visual typography.',
      avatarTone: 'bg-sky-600 text-white',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem_daniel',
      name: 'Daniel Smith',
      initials: 'DS',
      department: 'Applied Mathematics',
      bio: 'Math & quantitative reasoning tutor covering linear algebra, calculus, and acoustic fingerstyle.',
      avatarTone: 'bg-emerald-600 text-white',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem_priya',
      name: 'Priya Sharma',
      initials: 'PS',
      department: 'Media & Strategy',
      bio: 'Debate captain and freelance documentary photographer sharing storytelling and speaking skills.',
      avatarTone: 'bg-amber-600 text-white',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem_rahul',
      name: 'Rahul Verma',
      initials: 'RV',
      department: 'Data & Linguistics',
      bio: 'Polyglot and Python data engineering lead helping peers automate workflows and learn Spanish.',
      avatarTone: 'bg-violet-600 text-white',
      startingCredits: STARTING_CREDITS,
    },
  ];
}

export function createInitialSkillSwapState(now = Date.now()): SkillSwapState {
  const members = createSeedMembers();

  // Helper to round cleanly to nearest 15-minute mark for neat display
  const baseTime = Math.ceil(now / (15 * MINUTE)) * (15 * MINUTE);

  const offers: SkillOffer[] = [
    {
      id: 'off_ts_react',
      mentorId: 'mem_alex',
      title: 'TypeScript & React Architecture',
      description: 'Structure scalable React apps, strict TypeScript patterns, and state management without boilerplate.',
      category: 'Web Development',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: now - 6 * DAY,
    },
    {
      id: 'off_figma_systems',
      mentorId: 'mem_sarah',
      title: 'UI Design Systems in Figma',
      description: 'Build reusable component libraries, auto-layout grids, and clean typographic scales from scratch.',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: now - 5 * DAY,
    },
    {
      id: 'off_linear_algebra',
      mentorId: 'mem_daniel',
      title: 'Linear Algebra Intuition & Proofs',
      description: 'Visualizing eigenvalues, vector spaces, and matrix transformations for engineering and ML.',
      category: 'Mathematics',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      createdAt: now - 5 * DAY,
    },
    {
      id: 'off_public_speaking',
      mentorId: 'mem_priya',
      title: 'Confident Technical Presentations',
      description: 'Structure project demos, eliminate filler words, and command Q&A sessions with clarity.',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: now - 4 * DAY,
    },
    {
      id: 'off_python_data',
      mentorId: 'mem_rahul',
      title: 'Python Data Cleaning with Pandas',
      description: 'Practical lab on cleaning messy CSV datasets, vectorized transforms, and exploratory charts.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      createdAt: now - 4 * DAY,
    },
    {
      id: 'off_street_photo',
      mentorId: 'mem_priya',
      title: 'Natural Light & Composition',
      description: 'Master framing, exposure triangles, and storytelling in manual mode using any camera.',
      category: 'Photography',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: now - 3 * DAY,
    },
    {
      id: 'off_acoustic_guitar',
      mentorId: 'mem_daniel',
      title: 'Fingerstyle Guitar Fundamentals',
      description: 'Learn alternating thumb basslines, clean chord transitions, and rhythm independence.',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: now - 3 * DAY,
    },
    {
      id: 'off_spanish_conv',
      mentorId: 'mem_rahul',
      title: 'Conversational Spanish Practice',
      description: 'Guided 30-minute speaking drills covering travel, campus life, and everyday idioms.',
      category: 'Languages',
      level: 'Intermediate',
      duration: 30,
      creditCost: 1,
      createdAt: now - 2 * DAY,
    },
    {
      id: 'off_pitch_deck',
      mentorId: 'mem_priya',
      title: 'Startup Pitch & Unit Economics',
      description: 'Refine your problem narrative, market sizing, and early traction slides for demo days.',
      category: 'Business',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      createdAt: now - 2 * DAY,
    },
    {
      id: 'off_notion_study',
      mentorId: 'mem_sarah',
      title: 'Personal Knowledge & Study Systems',
      description: 'Design a low-friction weekly planner, spaced repetition tracker, and project archive.',
      category: 'Productivity',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      createdAt: now - 2 * DAY,
    },
    {
      id: 'off_algo_prep',
      mentorId: 'mem_alex',
      title: 'Dynamic Programming Problem Solving',
      description: 'Break down state transitions, memoization vs tabulation, and common interview patterns.',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      createdAt: now - 1 * DAY,
    },
    {
      id: 'off_css_grid',
      mentorId: 'mem_sarah',
      title: 'Responsive CSS Grid & Tailwind',
      description: 'Build fluid, accessible editorial layouts without media-query headaches.',
      category: 'Web Development',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      createdAt: now - 18 * HOUR,
    },
    {
      id: 'off_calculus_prep',
      mentorId: 'mem_daniel',
      title: 'Multivariable Calculus Workshop',
      description: 'Gradients, line integrals, and divergence theorem worked through step by step.',
      category: 'Mathematics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      createdAt: now - 12 * HOUR,
    },
    {
      id: 'off_rust_cli',
      mentorId: 'mem_alex',
      title: 'Building Fast CLI Tools in Rust',
      description: 'Ownership basics, clap argument parsing, and error handling for practical utilities.',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      createdAt: now - 6 * HOUR,
    },
  ];

  // Helper to construct slots cleanly
  const makeSlot = (
    id: string,
    offerId: string,
    startOffsetMs: number,
    durationMin: 30 | 60,
    bookedByBookingId: string | null = null
  ): TimeSlot => {
    const startTime = baseTime + startOffsetMs;
    return {
      id,
      offerId,
      startTime,
      endTime: startTime + durationMin * MINUTE,
      bookedByBookingId,
    };
  };

  // Slots spread across the next 7 days (plus past completed slots and 1 past-due booked slot)
  // Notice: off_rust_cli has ONLY 1 slot and it is already booked -> shows "Fully Booked" immediately!
  // Also include slots ~1 hour from now so <2h partial refund rule can be tested immediately.
  const slots: TimeSlot[] = [
    // Past completed session slots (for balanced seeded history & genuine ratings)
    makeSlot('slt_hist_1', 'off_figma_systems', -4 * DAY, 60, 'BK-SEED01'),
    makeSlot('slt_hist_2', 'off_linear_algebra', -4 * DAY + 3 * HOUR, 60, 'BK-SEED02'),
    makeSlot('slt_hist_3', 'off_public_speaking', -3 * DAY, 30, 'BK-SEED03'),
    makeSlot('slt_hist_4', 'off_python_data', -3 * DAY + 2 * HOUR, 60, 'BK-SEED04'),
    makeSlot('slt_hist_5', 'off_acoustic_guitar', -2 * DAY, 30, 'BK-SEED05'),
    makeSlot('slt_hist_6', 'off_css_grid', -2 * DAY + 4 * HOUR, 30, 'BK-SEED06'),

    // Past-due Booked slot (started 45m ago) so Alex Morgan can test completing a session in Mentor Desk!
    makeSlot('slt_alex_past_booked', 'off_ts_react', -45 * MINUTE, 60, 'BK-SEED07'),

    // Upcoming Booked slot for Fully Booked demonstration on off_rust_cli
    makeSlot('slt_rust_only', 'off_rust_cli', 2 * DAY + 2 * HOUR, 60, 'BK-SEED08'),

    // Open future slots for off_ts_react (Alex)
    makeSlot('slt_ts_1', 'off_ts_react', 6 * HOUR, 60),
    makeSlot('slt_ts_2', 'off_ts_react', 1 * DAY + 4 * HOUR, 60),
    makeSlot('slt_ts_3', 'off_ts_react', 3 * DAY + 2 * HOUR, 60),

    // Open future slots for off_figma_systems (Sarah) - includes ~60m slot for <2h test & +5h slot
    makeSlot('slt_fig_1', 'off_figma_systems', 60 * MINUTE, 60),
    makeSlot('slt_fig_2', 'off_figma_systems', 5 * HOUR, 60),
    makeSlot('slt_fig_3', 'off_figma_systems', 2 * DAY + 3 * HOUR, 60),
    makeSlot('slt_fig_4', 'off_figma_systems', 4 * DAY + 5 * HOUR, 60),

    // Open future slots for off_linear_algebra (Daniel)
    makeSlot('slt_la_1', 'off_linear_algebra', 8 * HOUR, 60),
    makeSlot('slt_la_2', 'off_linear_algebra', 2 * DAY + 6 * HOUR, 60),
    makeSlot('slt_la_3', 'off_linear_algebra', 5 * DAY + 1 * HOUR, 60),

    // Open future slots for off_public_speaking (Priya)
    makeSlot('slt_ps_1', 'off_public_speaking', 75 * MINUTE, 30),
    makeSlot('slt_ps_2', 'off_public_speaking', 1 * DAY + 1 * HOUR, 30),
    makeSlot('slt_ps_3', 'off_public_speaking', 3 * DAY + 4 * HOUR, 30),

    // Open future slots for off_python_data (Rahul) - includes ~60m slot & +5h slot
    makeSlot('slt_py_1', 'off_python_data', 60 * MINUTE, 60),
    makeSlot('slt_py_2', 'off_python_data', 5 * HOUR, 60),
    makeSlot('slt_py_3', 'off_python_data', 2 * DAY + 1 * HOUR, 60),
    makeSlot('slt_py_4', 'off_python_data', 6 * DAY + 2 * HOUR, 60),

    // Open future slots for off_street_photo (Priya)
    makeSlot('slt_ph_1', 'off_street_photo', 4 * HOUR, 30),
    makeSlot('slt_ph_2', 'off_street_photo', 1 * DAY + 6 * HOUR, 30),
    makeSlot('slt_ph_3', 'off_street_photo', 4 * DAY + 2 * HOUR, 30),

    // Open future slots for off_acoustic_guitar (Daniel)
    makeSlot('slt_ag_1', 'off_acoustic_guitar', 3 * HOUR, 30),
    makeSlot('slt_ag_2', 'off_acoustic_guitar', 2 * DAY + 5 * HOUR, 30),
    makeSlot('slt_ag_3', 'off_acoustic_guitar', 5 * DAY + 3 * HOUR, 30),

    // Open future slots for off_spanish_conv (Rahul)
    makeSlot('slt_sp_1', 'off_spanish_conv', 90 * MINUTE, 30),
    makeSlot('slt_sp_2', 'off_spanish_conv', 1 * DAY + 3 * HOUR, 30),
    makeSlot('slt_sp_3', 'off_spanish_conv', 3 * DAY + 6 * HOUR, 30),
    makeSlot('slt_sp_4', 'off_spanish_conv', 6 * DAY + 1 * HOUR, 30),

    // Open future slots for off_pitch_deck (Priya)
    makeSlot('slt_pd_1', 'off_pitch_deck', 10 * HOUR, 60),
    makeSlot('slt_pd_2', 'off_pitch_deck', 3 * DAY + 1 * HOUR, 60),

    // Open future slots for off_notion_study (Sarah)
    makeSlot('slt_ns_1', 'off_notion_study', 2 * HOUR, 30),
    makeSlot('slt_ns_2', 'off_notion_study', 1 * DAY + 5 * HOUR, 30),
    makeSlot('slt_ns_3', 'off_notion_study', 4 * DAY + 4 * HOUR, 30),

    // Open future slots for off_algo_prep (Alex)
    makeSlot('slt_al_1', 'off_algo_prep', 1 * DAY + 2 * HOUR, 60),
    makeSlot('slt_al_2', 'off_algo_prep', 4 * DAY + 1 * HOUR, 60),

    // Open future slots for off_css_grid (Sarah)
    makeSlot('slt_cg_1', 'off_css_grid', 7 * HOUR, 30),
    makeSlot('slt_cg_2', 'off_css_grid', 2 * DAY + 4 * HOUR, 30),
    makeSlot('slt_cg_3', 'off_css_grid', 5 * DAY + 2 * HOUR, 30),

    // Open future slots for off_calculus_prep (Daniel)
    makeSlot('slt_mc_1', 'off_calculus_prep', 60 * MINUTE, 60),
    makeSlot('slt_mc_2', 'off_calculus_prep', 5 * HOUR, 60),
    makeSlot('slt_mc_3', 'off_calculus_prep', 3 * DAY + 3 * HOUR, 60),
  ];

  // Seeded bookings:
  // Completed sessions give genuine initial ratings & leaderboard stats.
  // Notice Alex Morgan starts with 10 credits and 0 active learner bookings so Test 1 works immediately!
  const bookings: Booking[] = [
    {
      id: 'BK-SEED01',
      offerId: 'off_figma_systems',
      slotId: 'slt_hist_1',
      mentorId: 'mem_sarah',
      learnerId: 'mem_daniel',
      skillTitle: 'UI Design Systems in Figma',
      category: 'Design',
      startTime: baseTime - 4 * DAY,
      endTime: baseTime - 4 * DAY + 60 * MINUTE,
      duration: 60,
      credits: 3,
      status: 'Completed',
      createdAt: baseTime - 5 * DAY,
      completedAt: baseTime - 4 * DAY + 65 * MINUTE,
      rating: {
        stars: 5,
        comment: 'Clear auto-layout walkthrough and practical token naming tips.',
        createdAt: baseTime - 4 * DAY + 70 * MINUTE,
      },
    },
    {
      id: 'BK-SEED02',
      offerId: 'off_linear_algebra',
      slotId: 'slt_hist_2',
      mentorId: 'mem_daniel',
      learnerId: 'mem_sarah',
      skillTitle: 'Linear Algebra Intuition & Proofs',
      category: 'Mathematics',
      startTime: baseTime - 4 * DAY + 3 * HOUR,
      endTime: baseTime - 4 * DAY + 4 * HOUR,
      duration: 60,
      credits: 4,
      status: 'Completed',
      createdAt: baseTime - 5 * DAY,
      completedAt: baseTime - 4 * DAY + 4 * HOUR,
      rating: {
        stars: 5,
        comment: 'Finally understood eigenvectors geometrically.',
        createdAt: baseTime - 4 * DAY + 5 * HOUR,
      },
    },
    {
      id: 'BK-SEED03',
      offerId: 'off_public_speaking',
      slotId: 'slt_hist_3',
      mentorId: 'mem_priya',
      learnerId: 'mem_rahul',
      skillTitle: 'Confident Technical Presentations',
      category: 'Communication',
      startTime: baseTime - 3 * DAY,
      endTime: baseTime - 3 * DAY + 30 * MINUTE,
      duration: 30,
      credits: 2,
      status: 'Completed',
      createdAt: baseTime - 4 * DAY,
      completedAt: baseTime - 3 * DAY + 35 * MINUTE,
      rating: {
        stars: 5,
        comment: 'Immediate actionable feedback on pacing and slide structure.',
        createdAt: baseTime - 3 * DAY + 45 * MINUTE,
      },
    },
    {
      id: 'BK-SEED04',
      offerId: 'off_python_data',
      slotId: 'slt_hist_4',
      mentorId: 'mem_rahul',
      learnerId: 'mem_priya',
      skillTitle: 'Python Data Cleaning with Pandas',
      category: 'Programming',
      startTime: baseTime - 3 * DAY + 2 * HOUR,
      endTime: baseTime - 3 * DAY + 3 * HOUR,
      duration: 60,
      credits: 3,
      status: 'Completed',
      createdAt: baseTime - 4 * DAY,
      completedAt: baseTime - 3 * DAY + 3 * HOUR,
      rating: {
        stars: 4,
        comment: 'Great real-world CSV examples and clean notebooks.',
        createdAt: baseTime - 3 * DAY + 4 * HOUR,
      },
    },
    {
      id: 'BK-SEED05',
      offerId: 'off_acoustic_guitar',
      slotId: 'slt_hist_5',
      mentorId: 'mem_daniel',
      learnerId: 'mem_priya',
      skillTitle: 'Fingerstyle Guitar Fundamentals',
      category: 'Music',
      startTime: baseTime - 2 * DAY,
      endTime: baseTime - 2 * DAY + 30 * MINUTE,
      duration: 30,
      credits: 2,
      status: 'Completed',
      createdAt: baseTime - 3 * DAY,
      completedAt: baseTime - 2 * DAY + 35 * MINUTE,
      rating: {
        stars: 5,
        comment: 'Patient tempo guidance—played my first pattern cleanly!',
        createdAt: baseTime - 2 * DAY + 45 * MINUTE,
      },
    },
    {
      id: 'BK-SEED06',
      offerId: 'off_css_grid',
      slotId: 'slt_hist_6',
      mentorId: 'mem_sarah',
      learnerId: 'mem_rahul',
      skillTitle: 'Responsive CSS Grid & Tailwind',
      category: 'Web Development',
      startTime: baseTime - 2 * DAY + 4 * HOUR,
      endTime: baseTime - 2 * DAY + 4 * HOUR + 30 * MINUTE,
      duration: 30,
      credits: 2,
      status: 'Completed',
      createdAt: baseTime - 3 * DAY,
      completedAt: baseTime - 2 * DAY + 5 * HOUR,
      rating: {
        stars: 4,
        comment: 'Cleared up minmax() and responsive grid tracks quickly.',
        createdAt: baseTime - 2 * DAY + 6 * HOUR,
      },
    },
    // Past-due Booked session for Alex Morgan (Mentor) -> Rahul Verma (Learner)
    // Allows immediate testing of "Mentor completes a session after its start"
    {
      id: 'BK-SEED07',
      offerId: 'off_ts_react',
      slotId: 'slt_alex_past_booked',
      mentorId: 'mem_alex',
      learnerId: 'mem_rahul',
      skillTitle: 'TypeScript & React Architecture',
      category: 'Web Development',
      startTime: baseTime - 45 * MINUTE,
      endTime: baseTime + 15 * MINUTE,
      duration: 60,
      credits: 3,
      status: 'Booked',
      createdAt: baseTime - 1 * DAY,
    },
    // Upcoming Booked session for Fully Booked offer (off_rust_cli)
    {
      id: 'BK-SEED08',
      offerId: 'off_rust_cli',
      slotId: 'slt_rust_only',
      mentorId: 'mem_alex',
      learnerId: 'mem_priya',
      skillTitle: 'Building Fast CLI Tools in Rust',
      category: 'Programming',
      startTime: baseTime + 2 * DAY + 2 * HOUR,
      endTime: baseTime + 2 * DAY + 3 * HOUR,
      duration: 60,
      credits: 5,
      status: 'Booked',
      createdAt: baseTime - 5 * HOUR,
    },
  ];

  // Every booking & completion has exact matching ledger transactions so all 5 wallets reconcile 100%!
  // Alex Morgan: 10 (no learner bookings or earnings yet) -> Balance = 10
  // Sarah Chen: 10 - 4 (BK-SEED02) + 3 (BK-SEED01) + 2 (BK-SEED06) = 11
  // Daniel Smith: 10 - 3 (BK-SEED01) + 4 (BK-SEED02) + 2 (BK-SEED05) = 13
  // Priya Sharma: 10 - 3 (BK-SEED04) - 2 (BK-SEED05) - 5 (BK-SEED08) + 2 (BK-SEED03) = 2
  // Rahul Verma: 10 - 2 (BK-SEED03) - 2 (BK-SEED06) - 3 (BK-SEED07) + 3 (BK-SEED04) = 6
  // Note: Notice Priya has 2 credits -> allows instant testing of "Book 5-credit session with <5 credits -> blocked!"
  const transactions: LedgerTransaction[] = [
    {
      id: 'TXN-SEED14',
      memberId: 'mem_priya',
      type: 'Booking',
      amount: -5,
      bookingId: 'BK-SEED08',
      description: 'Booked "Building Fast CLI Tools in Rust" with Alex Morgan',
      createdAt: baseTime - 5 * HOUR,
    },
    {
      id: 'TXN-SEED13',
      memberId: 'mem_rahul',
      type: 'Booking',
      amount: -3,
      bookingId: 'BK-SEED07',
      description: 'Booked "TypeScript & React Architecture" with Alex Morgan',
      createdAt: baseTime - 1 * DAY,
    },
    {
      id: 'TXN-SEED12',
      memberId: 'mem_sarah',
      type: 'Earning',
      amount: 2,
      bookingId: 'BK-SEED06',
      description: 'Earned from teaching "Responsive CSS Grid & Tailwind" to Rahul Verma',
      createdAt: baseTime - 2 * DAY + 5 * HOUR,
    },
    {
      id: 'TXN-SEED11',
      memberId: 'mem_rahul',
      type: 'Booking',
      amount: -2,
      bookingId: 'BK-SEED06',
      description: 'Booked "Responsive CSS Grid & Tailwind" with Sarah Chen',
      createdAt: baseTime - 3 * DAY,
    },
    {
      id: 'TXN-SEED10',
      memberId: 'mem_daniel',
      type: 'Earning',
      amount: 2,
      bookingId: 'BK-SEED05',
      description: 'Earned from teaching "Fingerstyle Guitar Fundamentals" to Priya Sharma',
      createdAt: baseTime - 2 * DAY + 35 * MINUTE,
    },
    {
      id: 'TXN-SEED09',
      memberId: 'mem_priya',
      type: 'Booking',
      amount: -2,
      bookingId: 'BK-SEED05',
      description: 'Booked "Fingerstyle Guitar Fundamentals" with Daniel Smith',
      createdAt: baseTime - 3 * DAY,
    },
    {
      id: 'TXN-SEED08',
      memberId: 'mem_rahul',
      type: 'Earning',
      amount: 3,
      bookingId: 'BK-SEED04',
      description: 'Earned from teaching "Python Data Cleaning with Pandas" to Priya Sharma',
      createdAt: baseTime - 3 * DAY + 3 * HOUR,
    },
    {
      id: 'TXN-SEED07',
      memberId: 'mem_priya',
      type: 'Booking',
      amount: -3,
      bookingId: 'BK-SEED04',
      description: 'Booked "Python Data Cleaning with Pandas" with Rahul Verma',
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'TXN-SEED06',
      memberId: 'mem_priya',
      type: 'Earning',
      amount: 2,
      bookingId: 'BK-SEED03',
      description: 'Earned from teaching "Confident Technical Presentations" to Rahul Verma',
      createdAt: baseTime - 3 * DAY + 35 * MINUTE,
    },
    {
      id: 'TXN-SEED05',
      memberId: 'mem_rahul',
      type: 'Booking',
      amount: -2,
      bookingId: 'BK-SEED03',
      description: 'Booked "Confident Technical Presentations" with Priya Sharma',
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'TXN-SEED04',
      memberId: 'mem_daniel',
      type: 'Earning',
      amount: 4,
      bookingId: 'BK-SEED02',
      description: 'Earned from teaching "Linear Algebra Intuition & Proofs" to Sarah Chen',
      createdAt: baseTime - 4 * DAY + 4 * HOUR,
    },
    {
      id: 'TXN-SEED03',
      memberId: 'mem_sarah',
      type: 'Booking',
      amount: -4,
      bookingId: 'BK-SEED02',
      description: 'Booked "Linear Algebra Intuition & Proofs" with Daniel Smith',
      createdAt: baseTime - 5 * DAY,
    },
    {
      id: 'TXN-SEED02',
      memberId: 'mem_sarah',
      type: 'Earning',
      amount: 3,
      bookingId: 'BK-SEED01',
      description: 'Earned from teaching "UI Design Systems in Figma" to Daniel Smith',
      createdAt: baseTime - 4 * DAY + 65 * MINUTE,
    },
    {
      id: 'TXN-SEED01',
      memberId: 'mem_daniel',
      type: 'Booking',
      amount: -3,
      bookingId: 'BK-SEED01',
      description: 'Booked "UI Design Systems in Figma" with Sarah Chen',
      createdAt: baseTime - 5 * DAY,
    },
  ];

  return {
    version: 1,
    activeMemberId: 'mem_alex',
    members,
    offers,
    slots,
    bookings,
    transactions,
    darkMode: false,
  };
}
