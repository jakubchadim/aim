import { Geist, Geist_Mono } from "next/font/google";
import {useEffect, useState} from "react";
import {Project} from "@/types";
import {Layout} from "@/components/Layout";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    fetch('/api/projects')
        .then((res) => res.json() as Promise<Project[]>)
        .then(setProjects);
  }, []);

  return (
      <Layout>
        <div className="p-8">
          <h1 className="text-2xl font-bold mb-6">Select a Project</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {projects.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`} className="block p-6 bg-white border rounded-lg hover:shadow-md transition-shadow">
                  <h2 className="text-lg font-semibold">{project.name}</h2>
                </Link>
            ))}
          </div>
        </div>
      </Layout>
  );
}
