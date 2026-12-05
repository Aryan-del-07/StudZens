/**
 * Seed verified colleges and exam data into a development Firestore project.
 *
 * Set SEED_PROJECT_ID to the development Firebase project ID before running.
 * The service account project ID must match it exactly.
 */

const { cert, initializeApp } = require('firebase-admin/app');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const serviceAccountPath = path.resolve(__dirname, '..', '..', 'serviceAccountKey.json');
if (!fs.existsSync(serviceAccountPath)) {
  console.error('serviceAccountKey.json not found. See Firebase Console > Project Settings > Service Accounts.');
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);
const expectedProjectId = process.env.SEED_PROJECT_ID;

if (!expectedProjectId) {
  console.error('Set SEED_PROJECT_ID to the development Firebase project ID before running this script.');
  process.exit(1);
}

if (serviceAccount.project_id !== expectedProjectId) {
  console.error('Seed cancelled: SEED_PROJECT_ID does not match the service account project ID.');
  process.exit(1);
}

initializeApp({
  credential: cert(serviceAccount),
  projectId: serviceAccount.project_id,
});

const db = getFirestore();
db.settings({ ignoreUndefinedProperties: true });

const NIRF_YEAR = 2025;
const CHECKED_ON = '2026-12-05';
const timestamp = () => FieldValue.serverTimestamp();

const college = (record) => ({
  NIRF_rank: null,
  NIRF_year: NIRF_YEAR,
  NIRF_category: 'Engineering',
  annual_fee_lpa: null,
  fee_year: null,
  avg_package_lpa: null,
  median_package_lpa: null,
  highest_package_lpa: null,
  placement_year: null,
  placement_rate: null,
  programs: ['B.Tech'],
  last_verified: CHECKED_ON,
  created_at: timestamp(),
  ...record,
});

const collegesData = [
  // IITs (NIRF 2025 Engineering ranks).
  college({
    id: 'iit-madras',
    name: 'Indian Institute of Technology Madras',
    short_name: 'IIT Madras',
    city: 'Chennai',
    state: 'Tamil Nadu',
    tier: 'TIER_1',
    ownership: 'Government',
    NIRF_rank: 1,
    examsAccepted: ['jee-advanced'],
    website: 'https://www.iitm.ac.in',
  }),
  college({
    id: 'iit-delhi',
    name: 'Indian Institute of Technology Delhi',
    short_name: 'IIT Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    tier: 'TIER_1',
    ownership: 'Government',
    NIRF_rank: 2,
    examsAccepted: ['jee-advanced'],
    website: 'https://www.iitd.ac.in',
  }),
  college({
    id: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay',
    short_name: 'IIT Bombay',
    city: 'Mumbai',
    state: 'Maharashtra',
    tier: 'TIER_1',
    ownership: 'Government',
    NIRF_rank: 3,
    examsAccepted: ['jee-advanced'],
    website: 'https://www.iitb.ac.in',
  }),
  college({
    id: 'iit-kanpur',
    name: 'Indian Institute of Technology Kanpur',
    short_name: 'IIT Kanpur',
    city: 'Kanpur',
    state: 'Uttar Pradesh',
    tier: 'TIER_1',
    ownership: 'Government',
    NIRF_rank: 4,
    examsAccepted: ['jee-advanced'],
    website: 'https://www.iitk.ac.in',
  }),

  // Private universities (NIRF 2025 Engineering ranks where available).
  college({
    id: 'bits-pilani',
    name: 'Birla Institute of Technology & Science, Pilani',
    short_name: 'BITS Pilani',
    city: 'Pilani',
    state: 'Rajasthan',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 11,
    examsAccepted: ['bitsat'],
    website: 'https://www.bits-pilani.ac.in',
  }),
  college({
    id: 'srm-kattankulathur',
    name: 'SRM Institute of Science and Technology',
    short_name: 'SRM Kattankulathur',
    city: 'Kattankulathur (Chennai)',
    state: 'Tamil Nadu',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 14,
    examsAccepted: ['srmjeee'],
    website: 'https://www.srmist.edu.in',
  }),
  college({
    id: 'vit-vellore',
    name: 'Vellore Institute of Technology',
    short_name: 'VIT Vellore',
    city: 'Vellore',
    state: 'Tamil Nadu',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 16,
    examsAccepted: ['viteee'],
    website: 'https://vit.ac.in',
  }),
  college({
    id: 'amrita-coimbatore',
    name: 'Amrita Vishwa Vidyapeetham',
    short_name: 'Amrita Coimbatore',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 23,
    examsAccepted: ['aeee', 'jee-main'],
    website: 'https://www.amrita.edu',
  }),
  college({
    id: 'thapar-patiala',
    name: 'Thapar Institute of Engineering and Technology',
    short_name: 'Thapar',
    city: 'Patiala',
    state: 'Punjab',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 29,
    examsAccepted: ['jee-main'],
    website: 'https://www.thapar.edu',
  }),
  college({
    id: 'kiit-bhubaneswar',
    name: 'Kalinga Institute of Industrial Technology',
    short_name: 'KIIT',
    city: 'Bhubaneswar',
    state: 'Odisha',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 36,
    examsAccepted: ['kiitee', 'jee-main'],
    website: 'https://kiit.ac.in',
  }),
  college({
    id: 'sastra-thanjavur',
    name: 'Shanmugha Arts, Science, Technology & Research Academy',
    short_name: 'SASTRA',
    city: 'Thanjavur',
    state: 'Tamil Nadu',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 40,
    examsAccepted: ['jee-main'],
    website: 'https://www.sastra.edu',
  }),
  college({
    id: 'lpu-phagwara',
    name: 'Lovely Professional University',
    short_name: 'LPU',
    city: 'Phagwara',
    state: 'Punjab',
    tier: 'TIER_3',
    ownership: 'Private',
    NIRF_rank: 48,
    examsAccepted: ['lpunest', 'jee-main'],
    website: 'https://www.lpu.in',
  }),
  college({
    id: 'manipal-mit',
    name: 'Manipal Academy of Higher Education (Manipal Institute of Technology)',
    short_name: 'Manipal (MIT)',
    city: 'Manipal',
    state: 'Karnataka',
    tier: 'TIER_2',
    ownership: 'Private',
    NIRF_rank: 59,
    examsAccepted: ['met'],
    website: 'https://manipal.edu',
  }),
  college({
    id: 'mahindra-hyderabad',
    name: 'Mahindra University',
    short_name: 'Mahindra University',
    city: 'Hyderabad',
    state: 'Telangana',
    tier: 'TIER_3',
    ownership: 'Private',
    NIRF_rank: null,
    examsAccepted: ['jee-main'],
    website: 'https://www.mahindrauniversity.edu.in',
  }),
];

const exam = (record) => ({
  category: 'Engineering',
  last_verified: CHECKED_ON,
  dates_tentative: false,
  created_at: timestamp(),
  ...record,
});

const examsData = [
  exam({
    id: 'jee-main',
    name: 'JEE Main',
    full_name: 'Joint Entrance Examination Main',
    level: 'National',
    mode: 'Online',
    exam_date: '2027-01-22',
    exam_date_note: 'Session 1: 22, 23, 24, 28, 29, 30 Jan 2027 (31 Jan buffer). Session 2 planned for April 2027; dates not confirmed.',
    application_deadline: '2026-11-22',
    website: 'https://jeemain.nta.nic.in',
  }),
  exam({
    id: 'viteee',
    name: 'VITEEE',
    full_name: 'VIT Engineering Entrance Examination',
    level: 'University',
    mode: 'Online',
    exam_date: '2027-04-27',
    exam_date_note: 'Tentative window: 27 Apr - 2 May 2027',
    application_deadline: '2027-03-31',
    dates_tentative: true,
    website: 'https://viteee.vit.ac.in',
  }),
  exam({
    id: 'srmjeee',
    name: 'SRMJEEE',
    full_name: 'SRM Joint Engineering Entrance Exam',
    level: 'University',
    mode: 'Online',
    exam_date: '2027-04-17',
    exam_date_note: 'Phase 1: 17-18 Apr 2027 (apply by 2 Apr). Phase 2: 19-20 Jun 2027 (apply by 4 Jun). SRM lists these dates as tentative.',
    application_deadline: '2027-04-02',
    dates_tentative: true,
    website: 'https://www.srmist.edu.in/admission-india',
  }),
  exam({
    id: 'jee-advanced',
    name: 'JEE Advanced',
    full_name: 'Joint Entrance Examination Advanced',
    level: 'National',
    mode: 'Online',
    exam_date: null,
    application_deadline: null,
    website: 'https://jeeadv.ac.in',
  }),
  exam({
    id: 'bitsat',
    name: 'BITSAT',
    full_name: 'Birla Institute of Technology and Science Admission Test',
    level: 'University',
    mode: 'Online',
    exam_date: null,
    application_deadline: null,
    website: 'https://www.bitsadmission.com',
  }),
  exam({
    id: 'met',
    name: 'MET',
    full_name: 'Manipal Entrance Test',
    level: 'University',
    mode: 'Online',
    exam_date: null,
    application_deadline: null,
    website: null,
  }),
  exam({
    id: 'lpunest',
    name: 'LPUNEST',
    full_name: 'LPU National Entrance and Scholarship Test',
    level: 'University',
    mode: 'Online',
    exam_date: null,
    application_deadline: null,
    website: null,
  }),
  exam({
    id: 'aeee',
    name: 'AEEE',
    full_name: 'Amrita Engineering Entrance Examination',
    level: 'University',
    mode: 'Online',
    exam_date: null,
    application_deadline: null,
    website: null,
  }),
  exam({
    id: 'kiitee',
    name: 'KIITEE',
    full_name: 'KIIT Entrance Examination',
    level: 'University',
    mode: 'Online',
    exam_date: null,
    application_deadline: null,
    website: null,
  }),
];

const examsWithAcceptedColleges = examsData.map((record) => ({
  ...record,
  acceptedBy: collegesData
    .filter((collegeRecord) => collegeRecord.examsAccepted.includes(record.id))
    .map((collegeRecord) => collegeRecord.short_name),
}));

function validate() {
  const examIds = new Set(examsData.map((record) => record.id));
  const collegeIds = new Set();

  for (const record of collegesData) {
    if (collegeIds.has(record.id)) {
      throw new Error(`Duplicate college id: ${record.id}`);
    }
    collegeIds.add(record.id);

    for (const examId of record.examsAccepted) {
      if (!examIds.has(examId)) {
        throw new Error(`${record.id} references missing exam id "${examId}"`);
      }
    }
  }
}

async function seedFirestore() {
  try {
    validate();
    console.log(`Seeding development project: ${serviceAccount.project_id}`);
    console.log('Matching college and exam documents will be replaced; other documents will remain.');

    for (const record of collegesData) {
      await db.collection('colleges').doc(record.id).set(record);
      console.log(`College: ${record.short_name}`);
    }

    for (const record of examsWithAcceptedColleges) {
      await db.collection('exams').doc(record.id).set(record);
      console.log(`Exam: ${record.name}`);
    }

    console.log(`Seed complete: ${collegesData.length} colleges, ${examsData.length} exams.`);
    process.exit(0);
  } catch (error) {
    console.error('Firestore seeding failed:', error);
    process.exit(1);
  }
}

seedFirestore();
