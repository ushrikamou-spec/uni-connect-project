import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import { Application } from "../../../models/Application";

const SAMPLE_APPLICATIONS = [
  {
    opportunityId: "opp-101",
    opportunityTitle: "AI-Driven Campus Navigation & Assistance",
    studentName: "Arian Rahman",
    studentId: "2211456042",
    studentEmail: "arian.rahman@northsouth.edu",
    cgpa: "3.88",
    skills: ["Python", "Next.js", "Machine Learning"],
    matchScore: 92,
    sop: "I have completed CSE445 and built two NLP prototypes. I would love to contribute to the backend and ML pipeline of this project.",
    cvFileName: "Arian_Rahman_CV.pdf",
    cvDataUrl: "",
    status: "Pending",
  },
  {
    opportunityId: "opp-101",
    opportunityTitle: "AI-Driven Campus Navigation & Assistance",
    studentName: "Nusrat Jahan",
    studentId: "2221983642",
    studentEmail: "nusrat.jahan@northsouth.edu",
    cgpa: "3.74",
    skills: ["React", "Node.js", "MongoDB"],
    matchScore: 84,
    sop: "Experienced in full-stack web development with React and MongoDB. Eager to work on real-world campus systems under your supervision.",
    cvFileName: "Nusrat_Jahan_CV.pdf",
    cvDataUrl: "",
    status: "Pending",
  },
  {
    opportunityId: "opp-102",
    opportunityTitle: "IoT Smart Energy Monitoring for NSU Labs",
    studentName: "Tanvir Ahmed",
    studentId: "2311024042",
    studentEmail: "tanvir.ahmed@northsouth.edu",
    cgpa: "3.45",
    skills: ["C++", "Arduino"],
    matchScore: 68,
    sop: "Interested in embedded systems and sensor integration for energy efficiency.",
    cvFileName: "Tanvir_Ahmed_CV.pdf",
    cvDataUrl: "",
    status: "Pending",
  },
  {
    opportunityId: "opp-101",
    opportunityTitle: "AI-Driven Campus Navigation & Assistance",
    studentName: "Farhana Islam",
    studentId: "2212345642",
    studentEmail: "farhana.islam@northsouth.edu",
    cgpa: "3.91",
    skills: ["Python", "TensorFlow", "Computer Vision"],
    matchScore: 95,
    sop: "Strong background in deep learning and computer vision. Published a workshop paper and want to build campus-scale AI solutions.",
    cvFileName: "Farhana_Islam_CV.pdf",
    cvDataUrl: "",
    status: "Pending",
  },
  {
    opportunityId: "opp-102",
    opportunityTitle: "IoT Smart Energy Monitoring for NSU Labs",
    studentName: "Sajid Hasan",
    studentId: "2231789042",
    studentEmail: "sajid.hasan@northsouth.edu",
    cgpa: "3.62",
    skills: ["ESP32", "MQTT", "React"],
    matchScore: 81,
    sop: "Built a smart home telemetry dashboard in CSE323. Excited to help deploy real-time power monitoring across NSU lab rooms.",
    cvFileName: "Sajid_Hasan_CV.pdf",
    cvDataUrl: "",
    status: "Pending",
  },
];

export async function GET() {
  try {
    await connectDB();
    let applications = await Application.find().sort({ createdAt: -1 }).lean();

    if (applications.length === 0) {
      await Application.insertMany(SAMPLE_APPLICATIONS);
      applications = await Application.find().sort({ createdAt: -1 }).lean();
    }

    return NextResponse.json({ applications });
  } catch (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const created = await Application.create(body);
    return NextResponse.json({ application: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/applications error:", error);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();
    const { id, status } = await req.json();
    const updated = await Application.findByIdAndUpdate(id, { status }, { new: true });
    return NextResponse.json({ application: updated });
  } catch (error) {
    console.error("PATCH /api/applications error:", error);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}