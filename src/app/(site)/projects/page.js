import { PageHeader, CtaBand } from "@/components/ui";
import ProjectBrowser from "@/components/ProjectBrowser";
import { getProjects } from "@/lib/content";

export const metadata = { title: "Projects & Tools", description: "Infrastructure projects delivered and tools built." };

export default async function Projects() {
  const projects = await getProjects();
  return (
    <>
      <PageHeader eyebrow="Projects & Tools" title="Work I've delivered and tools I'm building" intro="Real infrastructure projects from the organisations I've worked with, plus software I design and build myself." />
      <section className="section pt-0">
        <div className="container">
          <ProjectBrowser projects={projects} />
        </div>
      </section>
      <CtaBand title="Have a similar project?" text="I help organisations plan, build and run reliable IT. Tell me what you need." />
    </>
  );
}
