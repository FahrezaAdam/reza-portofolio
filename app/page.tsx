import { ContactFooter } from "@/components/contact-footer";
import { EducationSection } from "@/components/education-section";
import { ExperienceSection } from "@/components/experience-section";
import { HeroSection } from "@/components/hero-section";
import { Navbar } from "@/components/navbar";
import { ProfileSection } from "@/components/profile-section";
import { ProjectGallery } from "@/components/project-gallery";
import { RevealInit } from "@/components/reveal";
import { SectionStepper } from "@/components/section-stepper";
import { SkillsSection } from "@/components/skills-section";
import { getPortfolioData } from "@/lib/portfolio-data";

export const revalidate = 60;

export default async function Home() {
  const { projects, experiences, cvUrl } = await getPortfolioData();

  return (
    <>
      <RevealInit />
      <Navbar cvUrl={cvUrl} />
      <SectionStepper />

      <main>
        <HeroSection />
        <ProfileSection />
        <EducationSection />
        <SkillsSection />

        <section
          className="projects-section site-section"
          id="projects"
          aria-labelledby="projects-title"
        >
          <div className="editorial-container">
            <ProjectGallery projects={projects} />
          </div>
        </section>

        <ExperienceSection experiences={experiences} />
      </main>

      <ContactFooter />
    </>
  );
}
