import { setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { Navbar } from "@/components/Navbar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Athlete } from "@/components/sections/Athlete";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Results } from "@/components/sections/Results";
import { Services } from "@/components/sections/Services";
import { Stack } from "@/components/sections/Stack";
import { Story } from "@/components/sections/Story";
import { getContent } from "@/content";

export default async function HomePage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const content = getContent(locale);

  return (
    <>
      <JsonLd locale={locale} />
      <Navbar />
      <main id="main">
        <Hero content={content.hero} />
        <Story content={content.story} />
        <Services content={content.services} />
        <Stack content={content.stack} />
        <Projects content={content.projects} />
        <Results content={content.results} />
        <Athlete content={content.athlete} />
        <Contact content={content.contact} />
      </main>
      <Footer site={content.site} footer={content.footer} />
      <WhatsAppFloat message={content.contact.whatsappMessage} />
    </>
  );
}
