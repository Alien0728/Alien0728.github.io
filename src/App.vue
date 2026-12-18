<script setup lang="ts">
// App only puts the page together: every area is its own component, with its own styles.
// src/structure.test.ts keeps it that way.
import AskMe from './components/AskMe.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteHeader from './components/SiteHeader.vue'
import AboutSection from './components/sections/AboutSection.vue'
import ContactSection from './components/sections/ContactSection.vue'
import ExperienceSection from './components/sections/ExperienceSection.vue'
import FaqSection from './components/sections/FaqSection.vue'
import HeroSection from './components/sections/HeroSection.vue'
import ProjectsSection from './components/sections/ProjectsSection.vue'
import SkillsSection from './components/sections/SkillsSection.vue'
</script>

<template>
  <SiteHeader />
  <main id="main">
    <HeroSection />
    <AboutSection />
    <ExperienceSection />
    <ProjectsSection />
    <SkillsSection />
    <FaqSection />
    <ContactSection />
  </main>
  <SiteFooter />
  <AskMe />
</template>
