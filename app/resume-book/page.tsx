import type { Metadata } from "next";
import { ResumeBook } from "./components/resume-book";

export const metadata: Metadata = {
  title: "Resume Book | ACSU",
  description: "Discover verified Cornell undergraduates, or submit your resume.",
};

export default function ResumeBookPage() {
  return <ResumeBook />;
}
