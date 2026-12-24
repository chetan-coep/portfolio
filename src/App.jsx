import { useEffect, useState } from 'react';
import StarfieldCanvas from './components/StarfieldCanvas.jsx';
import Navbar from './components/Navbar.jsx';
import HomeSection from './sections/HomeSection.jsx';
import AboutSection from './sections/AboutSection.jsx';
import ProjectsSection from './sections/ProjectsSection.jsx';
import SkillsSection from './sections/SkillsSection.jsx';
import ContactSection from './sections/ContactSection.jsx';
import './App.css';

const SECTION_IDS = ['home', 'about', 'projects', 'skills', 'contact'];

export default function App() {
  const [activeSection, setActiveSection] = useState('Home');

  useEffect(() => {
    const elements = SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          const id = visible[0].target.id;
          setActiveSection(id.charAt(0).toUpperCase() + id.slice(1));
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-black text-white relative">
      <StarfieldCanvas />
      <Navbar active={activeSection} resumeUrl="/resume.pdf" />

      <main className="relative z-[1]">
        {/* 1. Home / Hero */}
        <HomeSection
          onViewWork={() => scrollToSection('projects')}
          onContact={() => scrollToSection('contact')}
        />

        {/* 2. About */}
        <AboutSection />

        {/* 3. Projects */}
        <ProjectsSection />

        {/* 4. Skills */}
        <SkillsSection />

        {/* 5. Contact */}
        <ContactSection />
      </main>
    </div>
  );
}
