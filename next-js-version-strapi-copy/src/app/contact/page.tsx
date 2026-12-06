import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact", description: "Send a message to MakeMeBeautiful." };

import ContactForm from "../../components/ContactForm";
import Image from "next/image";
import { getSocialLinks } from "../../lib/content";
import { SocialIcons } from "../../components/Footer";

export default async function Contact() {
  const socialLinks = await getSocialLinks();

  return (
    <div className="page-main-container">
      {/* Contact Section */}
      <section className="page-section-container">
        <div className="page-content-wrapper">
          <div className="page-content-inner">
            <div className="contact-grid-layout">
              {/* Left Column - Contact Form and Social Icons */}
              <div className="space-y-8">
                <ContactForm
                  title="Get In Touch"
                  description="Have a question, suggestion, or just want to say hello? We'd love to hear from you!"
                />

                {/* Social Icons */}
                <div className="flex justify-center">
                  <SocialIcons links={socialLinks} />
                </div>
              </div>

              {/* Right Column - Illustration */}
              <div className="flex justify-center items-center">
                <Image
                  src="/svgs/Illustration - No Messages - Empty Inbox.svg"
                  alt="Contact us illustration"
                  width={400}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}