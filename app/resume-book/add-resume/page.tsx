import type { Metadata } from "next";
import { AddResumeForm } from "../components/add-resume-form";

export const metadata: Metadata = {
  title: "Add your resume | ACSU",
  description: "Sign in with your Cornell NetID and add your resume to the ACSU Resume Book.",
};

export default function AddResumePage() {
  return <AddResumeForm />;
}
