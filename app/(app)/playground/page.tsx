import PlayGround from "./playGround";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Code Playground",
  description:
    "Write, edit, and run HTML, CSS, and JavaScript code with interactive online playground and live preview.",
  keywords: [
    "cwad playground",
    "Code Playground",
    "HTML Editor",
    "CSS Editor",
    "JavaScript Editor",
    "Online Code Editor",
    "Live Code Preview",
  ],
  openGraph: {
    title: "Code Playground | Ajoy Das",
    description:
      "Experiment with HTML, CSS, and JavaScript in an interactive code playground with live preview.",
    type: "website",
    siteName: "Codewithajoydas",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates:{
    canonical:"https://www.codewithajoydas.in/playground",
  }
};
export default function page() {
  return (
    <PlayGround/>
  )
}
