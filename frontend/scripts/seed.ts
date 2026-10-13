import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import {
  User,
  Patient,
  Doctor,
  Department,
  QueueEntry,
  Visit,
  Report,
  Counter,
  AuditLog,
} from "../lib/db/models";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mediqueue";

export async function seedDatabase() {
  console.log("🌱 [Seed] Connecting to MongoDB at:", MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  console.log("🧹 [Seed] Clearing existing MediQueue collections...");
  await Promise.all([
    User.deleteMany({}),
    Patient.deleteMany({}),
    Doctor.deleteMany({}),
    Department.deleteMany({}),
    QueueEntry.deleteMany({}),
    Visit.deleteMany({}),
    Report.deleteMany({}),
    Counter.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  console.log("🔨 [Seed] Ensuring collection indexes...");
  await Promise.all([
    User.syncIndexes(),
    Patient.syncIndexes(),
    Doctor.syncIndexes(),
    Department.syncIndexes(),
    QueueEntry.syncIndexes(),
    Visit.syncIndexes(),
    Report.syncIndexes(),
    AuditLog.syncIndexes(),
  ]);

  const passwordSaltRounds = 12;
  const adminPasswordHash = await bcrypt.hash("Admin@123", passwordSaltRounds);
  const doctorPasswordHash = await bcrypt.hash("Doctor@123", passwordSaltRounds);
  const patientPasswordHash = await bcrypt.hash("Patient@123", passwordSaltRounds);

  // 1. Create Departments
  console.log("🏥 [Seed] Creating departments...");
  const departmentsData = [
    {
      name: "Cardiology",
      code: "CARD",
      description: "Heart, coronary circulation, and cardiovascular diagnostics",
      avgConsultationMin: 15,
      isActive: true,
    },
    {
      name: "Neurology",
      code: "NEUR",
      description: "Brain, spinal cord, and neuro-muscular disorders",
      avgConsultationMin: 18,
      isActive: true,
    },
    {
      name: "Orthopedics",
      code: "ORTH",
      description: "Bones, joints, ligaments, tendons, and musculoskeletal trauma",
      avgConsultationMin: 12,
      isActive: true,
    },
    {
      name: "General Medicine",
      code: "GENM",
      description: "Comprehensive adult medical care, diagnostics, and prevention",
      avgConsultationMin: 10,
      isActive: true,
    },
  ];

  const createdDepartments = await Department.insertMany(departmentsData);
  const deptMap = new Map(
    createdDepartments.map((dept) => [dept.code, dept])
  );

  // 2. Create 1 Admin
  console.log("👤 [Seed] Creating admin user...");
  const adminUser = await User.create({
    email: "admin@hospital.test",
    passwordHash: adminPasswordHash,
    name: "Dr. Alok Verma (Chief Medical Administrator)",
    phone: "+91 98110 00001",
    role: "admin",
  });

  // 3. Create 5 Doctors across Cardiology, Neurology, Orthopedics, General Medicine
  console.log("🩺 [Seed] Creating 5 doctors...");
  const doctorsConfig = [
    {
      email: "cardio@hospital.test",
      name: "Dr. Rajesh Sharma",
      phone: "+91 98201 11001",
      department: deptMap.get("CARD")!,
      specialization: "Interventional Cardiology & Electrophysiology",
      registrationNo: "MCI-CARD-44821",
      avgConsultationMin: 15,
    },
    {
      email: "neuro@hospital.test",
      name: "Dr. Ananya Roy",
      phone: "+91 98202 22002",
      department: deptMap.get("NEUR")!,
      specialization: "Cerebrovascular & Clinical Neurophysiology",
      registrationNo: "MCI-NEUR-77192",
      avgConsultationMin: 18,
    },
    {
      email: "ortho@hospital.test",
      name: "Dr. Vikram Patel",
      phone: "+91 98203 33003",
      department: deptMap.get("ORTH")!,
      specialization: "Joint Reconstruction & Arthroscopic Surgery",
      registrationNo: "MCI-ORTH-33910",
      avgConsultationMin: 12,
    },
    {
      email: "general1@hospital.test",
      name: "Dr. Sneha Kulkarni",
      phone: "+91 98204 44004",
      department: deptMap.get("GENM")!,
      specialization: "Internal Medicine & Metabolic Disorders",
      registrationNo: "MCI-GENM-55201",
      avgConsultationMin: 10,
    },
    {
      email: "general2@hospital.test",
      name: "Dr. Amit Verma",
      phone: "+91 98205 55005",
      department: deptMap.get("GENM")!,
      specialization: "Preventive Healthcare & Geriatric Medicine",
      registrationNo: "MCI-GENM-88314",
      avgConsultationMin: 10,
    },
  ];

  const createdDoctors = [];
  for (const doc of doctorsConfig) {
    const docUser = await User.create({
      email: doc.email,
      passwordHash: doctorPasswordHash,
      name: doc.name,
      phone: doc.phone,
      role: "doctor",
    });

    const docProfile = await Doctor.create({
      userId: docUser._id,
      departmentId: doc.department._id,
      specialization: doc.specialization,
      registrationNo: doc.registrationNo,
      avgConsultationMin: doc.avgConsultationMin,
      status: "available",
    });

    createdDoctors.push({ user: docUser, profile: docProfile, config: doc });
  }

  // 4. Create 20 Patients
  console.log("👥 [Seed] Creating 20 patients...");
  const patientsRaw = [
    { name: "Ravi Kumar", dob: "1982-04-12", gender: "male", addr: "B-402 Palm Heights, New Delhi", ec: "Sunita Kumar (+91 98101 11223)" },
    { name: "Priya Sharma", dob: "1991-08-25", gender: "female", addr: "A-12 Green Glen, Bengaluru", ec: "Rohan Sharma (+91 98102 22334)" },
    { name: "Sunita Devi", dob: "1968-11-03", gender: "female", addr: "54 Civil Lines, Jaipur", ec: "Manoj Devi (+91 98103 33445)" },
    { name: "Arjun Mehta", dob: "1995-02-17", gender: "male", addr: "701 Skyline Towers, Mumbai", ec: "Kavita Mehta (+91 98104 44556)" },
    { name: "Pooja Reddy", dob: "1989-07-29", gender: "female", addr: "22 Jubilee Hills, Hyderabad", ec: "Suresh Reddy (+91 98105 55667)" },
    { name: "Mohammad Irfan", dob: "1974-05-14", gender: "male", addr: "88 Park Circus, Kolkata", ec: "Nasreen Irfan (+91 98106 66778)" },
    { name: "Lakshmi Narayan", dob: "1960-09-08", gender: "male", addr: "14 Mylapore, Chennai", ec: "Venkatesh N (+91 98107 77889)" },
    { name: "Anita Desai", dob: "1984-12-22", gender: "female", addr: "9 Alkapuri, Vadodara", ec: "Ketan Desai (+91 98108 88990)" },
    { name: "Vikram Malhotra", dob: "1978-03-31", gender: "male", addr: "403 Defence Colony, New Delhi", ec: "Simran Malhotra (+91 98109 99001)" },
    { name: "Deepa Nair", dob: "1993-10-15", gender: "female", addr: "17 Panampilly Nagar, Kochi", ec: "Gopal Nair (+91 98110 00112)" },
    { name: "Suresh Prabhu", dob: "1965-01-20", gender: "male", addr: "128 Sadashiv Peth, Pune", ec: "Radhika Prabhu (+91 98111 11223)" },
    { name: "Kavita Iyer", dob: "1987-06-11", gender: "female", addr: "31 Indiranagar, Bengaluru", ec: "Raghav Iyer (+91 98112 22334)" },
    { name: "Rajesh Pillai", dob: "1979-04-05", gender: "male", addr: "65 MG Road, Trivandrum", ec: "Lata Pillai (+91 98113 33445)" },
    { name: "Meenakshi Sundaram", dob: "1956-11-19", gender: "female", addr: "44 TTK Road, Chennai", ec: "Sundaram R (+91 98114 44556)" },
    { name: "Harpreet Singh", dob: "1990-08-02", gender: "male", addr: "92 Model Town, Ludhiana", ec: "Jaspreet Kaur (+91 98115 55667)" },
    { name: "Swati Bose", dob: "1986-03-18", gender: "female", addr: "21 Salt Lake Sector 1, Kolkata", ec: "Anirban Bose (+91 98116 66778)" },
    { name: "Manoj Joshi", dob: "1972-07-24", gender: "male", addr: "105 Gomti Nagar, Lucknow", ec: "Neelam Joshi (+91 98117 77889)" },
    { name: "Ritu Ganguly", dob: "1998-12-09", gender: "female", addr: "12 South Ext, New Delhi", ec: "Subhash Ganguly (+91 98118 88990)" },
    { name: "Dinesh Agarwal", dob: "1963-05-30", gender: "male", addr: "73 C-Scheme, Jaipur", ec: "Mamta Agarwal (+91 98119 99001)" },
    { name: "Shalini Tiwari", dob: "1992-09-14", gender: "female", addr: "80 Arera Colony, Bhopal", ec: "Alok Tiwari (+91 98120 00112)" },
  ];

  const createdPatients = [];
  for (let i = 0; i < patientsRaw.length; i++) {
    const raw = patientsRaw[i];
    const patientIndex = i + 1;
    const email = `patient${patientIndex}@hospital.test`;
    const hospitalId = `HSP-2025-${String(patientIndex).padStart(6, "0")}`;

    const pUser = await User.create({
      email,
      passwordHash: patientPasswordHash,
      name: raw.name,
      phone: `+91 98100 ${String(10000 + patientIndex).slice(1)}`,
      role: "patient",
    });

    const pProfile = await Patient.create({
      userId: pUser._id,
      hospitalId,
      abhaRef: `ABHA-IN-9102-5544-${String(patientIndex).padStart(4, "0")}`,
      name: raw.name,
      dob: raw.dob,
      gender: raw.gender as "male" | "female" | "other",
      address: raw.addr,
      emergencyContact: raw.ec,
    });

    createdPatients.push({ user: pUser, profile: pProfile });
  }

  // 5. Create 10 Completed Visits with prescriptions for Patients 0..9
  console.log("📋 [Seed] Creating 10 completed visits with clinical prescriptions...");
  const clinicalCases = [
    {
      complaint: "Exertional chest tightness and shortness of breath upon brisk walking for 2 weeks",
      observations: "BP 148/92 mmHg, PR 82 bpm regular, S1/S2 heard, no audible murmurs, lungs clear to auscultation.",
      assessment: "Class II Angina with Stage 1 Systemic Hypertension",
      diagnosis: "Essential Hypertension & Chronic Stable Angina",
      docIndex: 0, // Cardio
      deptCode: "CARD",
      prescription: [
        { drug: "Tab. Amlodipine", dose: "5mg", frequency: "1-0-0", duration: "30 days", notes: "Post-breakfast" },
        { drug: "Tab. Atorvastatin", dose: "20mg", frequency: "0-0-1", duration: "30 days", notes: "At bedtime" },
        { drug: "Tab. Aspirin (Ecosprin)", dose: "75mg", frequency: "0-1-0", duration: "30 days", notes: "Post-lunch" },
      ],
      requestedTests: [
        { name: "12-Lead ECG", urgency: "Routine" as const },
        { name: "2D Echocardiogram with Doppler", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Recurrent unilateral throbbing headache accompanied by nausea and photophobia",
      observations: "Cranial nerves intact, no focal neurological deficits, fundus examination normal.",
      assessment: "Episodic Migraine without Aura",
      diagnosis: "Migraine with Tension-type Headache overlap",
      docIndex: 1, // Neuro
      deptCode: "NEUR",
      prescription: [
        { drug: "Tab. Naproxen", dose: "500mg", frequency: "SOS", duration: "10 days", notes: "Take at headache onset with food" },
        { drug: "Tab. Propranolol ER", dose: "40mg", frequency: "1-0-0", duration: "30 days", notes: "Prophylaxis daily" },
      ],
      requestedTests: [
        { name: "Brain MRI Scan with Angiography", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Bilateral knee pain, crepitus, and morning stiffness for 6 months, worsening with stair climbing",
      observations: "Mild joint effusion in right knee, medial joint line tenderness, ROM limited to 110 deg.",
      assessment: "Bilateral primary osteoarthritis of knees (Kellgren-Lawrence Grade II/III)",
      diagnosis: "Bilateral Osteoarthritis of Knee",
      docIndex: 2, // Ortho
      deptCode: "ORTH",
      prescription: [
        { drug: "Tab. Paracetamol", dose: "650mg", frequency: "1-0-1", duration: "14 days", notes: "Analgesic" },
        { drug: "Tab. Glucosamine + Chondroitin", dose: "1500mg/1200mg", frequency: "1-0-0", duration: "60 days", notes: "With lunch" },
        { drug: "Cap. Diacerein", dose: "50mg", frequency: "0-0-1", duration: "30 days", notes: "Post-dinner" },
      ],
      requestedTests: [
        { name: "Bilateral Knee X-Ray (AP & Lateral Weight-bearing)", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Polydipsia, polyuria, fatigue, and unintended weight loss of 4 kg over past month",
      observations: "BMI 28.4 kg/m2, Random Blood Sugar 242 mg/dL, HbA1c pending, no peripheral edema.",
      assessment: "Uncontrolled Type 2 Diabetes Mellitus with Metabolic Syndrome",
      diagnosis: "Type 2 Diabetes Mellitus with Dyslipidemia",
      docIndex: 3, // General 1
      deptCode: "GENM",
      prescription: [
        { drug: "Tab. Metformin HCl", dose: "500mg", frequency: "1-0-1", duration: "30 days", notes: "With meals" },
        { drug: "Tab. Teneligliptin", dose: "20mg", frequency: "1-0-0", duration: "30 days", notes: "Pre-breakfast" },
      ],
      requestedTests: [
        { name: "Fasting Blood Sugar & HbA1c", urgency: "Urgent" as const },
        { name: "Complete Lipid Profile", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Persistent dry cough, mild wheezing, and nocturnal breathlessness triggers by cold weather",
      observations: "Bilateral expiratory rhonchi present, SpO2 96% on room air, RR 18/min.",
      assessment: "Moderate persistent bronchial asthma with acute allergic trigger",
      diagnosis: "Bronchial Asthma Exacerbation",
      docIndex: 4, // General 2
      deptCode: "GENM",
      prescription: [
        { drug: "Inhaler Budesonide + Formoterol", dose: "200/6 mcg", frequency: "2 puffs BD", duration: "30 days", notes: "Rinse mouth post use" },
        { drug: "Tab. Montelukast + Levocetirizine", dose: "10mg/5mg", frequency: "0-0-1", duration: "14 days", notes: "At night" },
      ],
      requestedTests: [
        { name: "Spirometry (Pulmonary Function Test)", urgency: "Routine" as const },
        { name: "Chest X-Ray PA View", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Palpitations and dizziness on sudden posture change from sitting to standing",
      observations: "Postural drop in BP (130/80 to 110/68), Holter monitor advisable.",
      assessment: "Benign postural orthostatic tachycardia syndrome vs dehydration",
      diagnosis: "Orthostatic Hypotension & Sinus Tachycardia",
      docIndex: 0, // Cardio
      deptCode: "CARD",
      prescription: [
        { drug: "Oral Rehydration Salts (ORS)", dose: "1 packet/day", frequency: "1-0-1", duration: "7 days", notes: "Dilute in 1L water" },
        { drug: "Tab. Metoprolol Tartrate", dose: "25mg", frequency: "1-0-0", duration: "14 days", notes: "Morning" },
      ],
      requestedTests: [
        { name: "Serum Electrolytes (Na/K/Cl)", urgency: "STAT" as const },
      ],
    },
    {
      complaint: "Numbness and tingling sensation in hands and feet (stocking-glove distribution) for 3 months",
      observations: "Decreased vibration sense at ankles, ankle reflex diminished bilaterally.",
      assessment: "Distal symmetrical polyneuropathy secondary to Vitamin B12 deficiency",
      diagnosis: "Peripheral Neuropathy & Vitamin B12 Deficiency",
      docIndex: 1, // Neuro
      deptCode: "NEUR",
      prescription: [
        { drug: "Tab. Methylcobalamin + Alpha Lipoic Acid", dose: "1500mcg", frequency: "1-0-0", duration: "60 days", notes: "Post-breakfast" },
        { drug: "Tab. Pregabalin", dose: "75mg", frequency: "0-0-1", duration: "30 days", notes: "Bedtime" },
      ],
      requestedTests: [
        { name: "Serum Vitamin B12 & Vitamin D3", urgency: "Routine" as const },
        { name: "Nerve Conduction Velocity (NCV) Study", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Sharp lower back pain radiating down the posterior left thigh and calf after lifting heavy weight",
      observations: "Straight Leg Raise (SLR) positive on left at 45 degrees, lumbar paraspinal spasm.",
      assessment: "Acute L4-L5 Lumbar Disc Prolapse with Left Sciatic Radiculopathy",
      diagnosis: "Lumbar Disc Herniation with Radiculopathy",
      docIndex: 2, // Ortho
      deptCode: "ORTH",
      prescription: [
        { drug: "Tab. Aceclofenac + Paracetamol + Thiocolchicoside", dose: "100/325/4mg", frequency: "1-0-1", duration: "5 days", notes: "Post-meals" },
        { drug: "Cap. Pantoprazole", dose: "40mg", frequency: "1-0-0", duration: "5 days", notes: "Empty stomach" },
      ],
      requestedTests: [
        { name: "MRI Lumbo-Sacral Spine", urgency: "Urgent" as const },
      ],
    },
    {
      complaint: "Retro-sternal burning sensation and acid regurgitation post heavy meals, especially at night",
      observations: "Abdomen soft, non-tender, epigastric fullness without organomegaly.",
      assessment: "Gastroesophageal Reflux Disease (GERD) with Non-ulcer Dyspepsia",
      diagnosis: "GERD & Antral Gastritis",
      docIndex: 3, // General 1
      deptCode: "GENM",
      prescription: [
        { drug: "Cap. Rabeprazole + Domperidone", dose: "20mg/30mg", frequency: "1-0-0", duration: "21 days", notes: "30 mins before breakfast" },
        { drug: "Syrup Sucralfate + Oxetacaine", dose: "10ml", frequency: "1-1-1", duration: "10 days", notes: "1 hour before meals" },
      ],
      requestedTests: [
        { name: "Upper GI Endoscopy", urgency: "Routine" as const },
      ],
    },
    {
      complaint: "Chronic generalized weakness, pallor, mild exertional dyspnea, and brittle nails",
      observations: "Conjunctival pallor ++, koilonychia present, systemic examination unremarkable.",
      assessment: "Microcytic hypochromic anemia secondary to chronic nutritional iron deficiency",
      diagnosis: "Iron Deficiency Anemia",
      docIndex: 4, // General 2
      deptCode: "GENM",
      prescription: [
        { drug: "Tab. Ferrous Ascorbate + Folic Acid", dose: "100mg/1.5mg", frequency: "0-1-0", duration: "60 days", notes: "With citrus juice, avoid dairy" },
        { drug: "Tab. Vitamin C", dose: "500mg", frequency: "1-0-0", duration: "30 days", notes: "Aids iron absorption" },
      ],
      requestedTests: [
        { name: "Complete Blood Count & Peripheral Blood Smear", urgency: "Routine" as const },
        { name: "Serum Ferritin & Iron Profile", urgency: "Routine" as const },
      ],
    },
  ];

  const todayStr = new Date().toISOString().split("T")[0];
  const createdVisits = [];

  for (let i = 0; i < clinicalCases.length; i++) {
    const cCase = clinicalCases[i];
    const patientObj = createdPatients[i];
    const doctorObj = createdDoctors[cCase.docIndex];
    const deptObj = deptMap.get(cCase.deptCode)!;

    const startedAt = new Date(Date.now() - (i + 1) * 3600 * 1000 * 8);
    const durationMin = 12 + (i % 6);
    const endedAt = new Date(startedAt.getTime() + durationMin * 60000);

    // Also create a completed QueueEntry for reference
    const queueEntry = await QueueEntry.create({
      patientId: patientObj.profile._id,
      departmentId: deptObj._id,
      doctorId: doctorObj.profile._id,
      tokenNumber: 10 + i,
      tokenDate: todayStr,
      priority: 3,
      type: i % 2 === 0 ? "appointment" : "walkin",
      arrivalTime: new Date(startedAt.getTime() - 25 * 60000),
      enqueuedAt: new Date(startedAt.getTime() - 20 * 60000),
      calledAt: new Date(startedAt.getTime() - 2 * 60000),
      startedAt,
      completedAt: endedAt,
      status: "done",
      estimatedWaitMin: 18,
      estimatedServiceMin: durationMin,
      version: 2,
    });

    const visit = await Visit.create({
      patientId: patientObj.profile._id,
      doctorId: doctorObj.profile._id,
      departmentId: deptObj._id,
      queueEntryId: queueEntry._id,
      complaint: cCase.complaint,
      observations: cCase.observations,
      assessment: cCase.assessment,
      diagnosis: cCase.diagnosis,
      prescription: cCase.prescription,
      requestedTests: cCase.requestedTests,
      notes: "Follow up advised after 2 weeks with investigation reports.",
      startedAt,
      endedAt,
      durationMin,
      createdAt: endedAt,
    });

    queueEntry.visitId = visit._id as mongoose.Types.ObjectId;
    await queueEntry.save();

    createdVisits.push(visit);
  }

  // 6. Create 6 Diagnostic Reports
  console.log("📑 [Seed] Creating 6 clinical diagnostic reports...");
  const reportsData = [
    {
      patientIndex: 0,
      deptCode: "CARD",
      type: "ecg",
      title: "12-Lead Electrocardiogram (ECG) Report",
      fileUrl: "https://res.cloudinary.com/mediqueue/raw/upload/v1/samples/ecg-report.pdf",
      mimeType: "application/pdf",
      sizeBytes: 420192,
      lab: "MediQueue Central Diagnostic Lab",
      testDate: todayStr,
    },
    {
      patientIndex: 1,
      deptCode: "NEUR",
      type: "mri",
      title: "High-Resolution Brain MRI Scan (T1/T2/FLAIR)",
      fileUrl: "https://res.cloudinary.com/mediqueue/raw/upload/v1/samples/mri-brain.pdf",
      mimeType: "application/pdf",
      sizeBytes: 2450120,
      lab: "National Neuro Imaging Institute",
      testDate: todayStr,
    },
    {
      patientIndex: 2,
      deptCode: "ORTH",
      type: "xray",
      title: "Bilateral Knee Joint Radiography (AP/LAT View)",
      fileUrl: "https://res.cloudinary.com/mediqueue/raw/upload/v1/samples/knee-xray.png",
      mimeType: "image/png",
      sizeBytes: 1540982,
      lab: "OrthoCare Radiology Center",
      testDate: todayStr,
    },
    {
      patientIndex: 3,
      deptCode: "GENM",
      type: "blood",
      title: "Complete Blood Count (CBC) with Glycated HbA1c",
      fileUrl: "https://res.cloudinary.com/mediqueue/raw/upload/v1/samples/cbc-hba1c.pdf",
      mimeType: "application/pdf",
      sizeBytes: 310540,
      lab: "Apex Pathology & Biochemistry Lab",
      testDate: todayStr,
    },
    {
      patientIndex: 4,
      deptCode: "GENM",
      type: "pdf",
      title: "Pulmonary Function Test (Spirometry Summary)",
      fileUrl: "https://res.cloudinary.com/mediqueue/raw/upload/v1/samples/spirometry.pdf",
      mimeType: "application/pdf",
      sizeBytes: 298104,
      lab: "PulmoCare Diagnostic Labs",
      testDate: todayStr,
    },
    {
      patientIndex: 6,
      deptCode: "CARD",
      type: "other",
      title: "24-Hour Ambulatory Blood Pressure Holter Monitor",
      fileUrl: "https://res.cloudinary.com/mediqueue/raw/upload/v1/samples/holter-monitor.pdf",
      mimeType: "application/pdf",
      sizeBytes: 812490,
      lab: "CardioCheck Remote Telemetry",
      testDate: todayStr,
    },
  ];

  for (const rep of reportsData) {
    const patientObj = createdPatients[rep.patientIndex];
    const deptObj = deptMap.get(rep.deptCode)!;

    await Report.create({
      patientId: patientObj.profile._id,
      departmentId: deptObj._id,
      type: rep.type,
      title: rep.title,
      fileUrl: rep.fileUrl,
      cloudinaryPublicId: `mediqueue/reports/${patientObj.profile.hospitalId}/${rep.type}_01`,
      mimeType: rep.mimeType,
      sizeBytes: rep.sizeBytes,
      uploadedBy: adminUser._id,
      uploadedAt: new Date(Date.now() - 3600 * 1000 * 4),
      metadata: {
        labName: rep.lab,
        testDate: rep.testDate,
      },
    });
  }

  // 7. Create 5 Currently Waiting Queue Entries across Departments with different priorities
  console.log("⏱️ [Seed] Creating 5 live waiting queue entries with diverse priorities...");
  const liveWaitingQueue = [
    {
      patientIndex: 10, // Suresh Prabhu
      deptCode: "CARD",
      tokenNumber: 41,
      priority: 0 as const, // P0 STAT
      priorityReason: "Acute crushing retrosternal pain, diaphoresis & dyspnea",
      type: "walkin" as const,
      minsAgo: 22,
      estServiceMin: 18,
    },
    {
      patientIndex: 11, // Kavita Iyer
      deptCode: "NEUR",
      tokenNumber: 32,
      priority: 1 as const, // P1 Urgent
      priorityReason: "Sudden onset facial droop and right upper limb motor weakness",
      type: "walkin" as const,
      minsAgo: 38,
      estServiceMin: 20,
    },
    {
      patientIndex: 12, // Rajesh Pillai
      deptCode: "ORTH",
      tokenNumber: 27,
      priority: 2 as const, // P2 Priority
      priorityReason: "Elderly patient with severe hip contusion following fall",
      type: "walkin" as const,
      minsAgo: 45,
      estServiceMin: 14,
    },
    {
      patientIndex: 13, // Meenakshi Sundaram
      deptCode: "GENM",
      tokenNumber: 54,
      priority: 3 as const, // P3 Routine
      priorityReason: undefined,
      type: "appointment" as const,
      minsAgo: 60,
      estServiceMin: 10,
    },
    {
      patientIndex: 14, // Harpreet Singh
      deptCode: "CARD",
      tokenNumber: 42,
      priority: 3 as const, // P3 Routine
      priorityReason: undefined,
      type: "walkin" as const,
      minsAgo: 15,
      estServiceMin: 12,
    },
  ];

  for (const waitItem of liveWaitingQueue) {
    const patientObj = createdPatients[waitItem.patientIndex];
    const deptObj = deptMap.get(waitItem.deptCode)!;
    const enqueuedAt = new Date(Date.now() - waitItem.minsAgo * 60000);

    await QueueEntry.create({
      patientId: patientObj.profile._id,
      departmentId: deptObj._id,
      tokenNumber: waitItem.tokenNumber,
      tokenDate: todayStr,
      priority: waitItem.priority,
      priorityReason: waitItem.priorityReason,
      prioritySetBy: adminUser._id,
      type: waitItem.type,
      arrivalTime: new Date(enqueuedAt.getTime() - 5 * 60000),
      enqueuedAt,
      status: "waiting",
      estimatedWaitMin: Math.max(5, Math.round(waitItem.minsAgo * 0.6)),
      estimatedServiceMin: waitItem.estServiceMin,
      version: 0,
    });
  }

  // 8. Initialize Counters
  console.log("🔢 [Seed] Initializing atomic sequence counters...");
  await Counter.create([
    { _id: `token_CARD_${todayStr}`, seq: 42 },
    { _id: `token_NEUR_${todayStr}`, seq: 32 },
    { _id: `token_ORTH_${todayStr}`, seq: 27 },
    { _id: `token_GENM_${todayStr}`, seq: 54 },
    { _id: "hospital_id_2025", seq: 20 },
  ]);

  // 9. Create Seed Audit Logs
  console.log("🛡️ [Seed] Recording initial audit log entries...");
  await AuditLog.create([
    {
      userId: adminUser._id,
      action: "SYSTEM_INITIALIZED",
      resourceType: "System",
      resourceId: "MEDIQUEUE_CORE",
      ip: "127.0.0.1",
      userAgent: "MediQueue Seed Runner/1.0",
      timestamp: new Date(),
      metadata: { environment: "development", totalPatients: 20, totalDoctors: 5 },
    },
  ]);

  console.log("✅ [Seed] Database successfully seeded with full clinical test dataset!");
  console.log("--------------------------------------------------");
  console.log("🔐 Credentials Summary:");
  console.log("   Admin:    admin@hospital.test      / Admin@123");
  console.log("   Doctors:  cardio@hospital.test     / Doctor@123");
  console.log("             neuro@hospital.test      / Doctor@123");
  console.log("             ortho@hospital.test      / Doctor@123");
  console.log("             general1@hospital.test   / Doctor@123");
  console.log("             general2@hospital.test   / Doctor@123");
  console.log("   Patients: patient1@hospital.test   / Patient@123 (up to patient20)");
  console.log("--------------------------------------------------");

  await mongoose.disconnect();
}

// Auto-run if executed directly via CLI
if (require.main === module || process.argv[1]?.includes("seed")) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ [Seed] Error running seed script:", err);
      process.exit(1);
    });
}
