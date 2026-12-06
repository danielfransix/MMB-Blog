import type { SocialLinks } from "@/lib/content";

/** Social icon links. Only profiles that are filled in Strapi are rendered. */
export function SocialIcons({ links }: { links: SocialLinks }) {
  if (!Object.values(links).some(Boolean)) return null;
  return (
    <div className="layout-footer-social-links">
      {links.twitter ? (
        <a href={links.twitter} aria-label="Twitter" className="layout-footer-social-link">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="layout-footer-social-icon">
                <rect width="256" height="256" fill="none" />
                <path d="M88,176S32.85,144,40.78,56c0,0,39.66,40,87.22,48V88c0-22,18-40.27,40-40a40.74,40.74,0,0,1,36.67,24H240l-32,32c-4.26,66.84-60.08,120-128,120-32,0-40-12-40-12S72,200,88,176Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
              </svg>
            </a>
      ) : null}
      {links.facebook ? (
        <a href={links.facebook} aria-label="Facebook" className="layout-footer-social-link">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="layout-footer-social-icon">
                <rect width="256" height="256" fill="none" />
                <circle cx="128" cy="128" r="96" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <path d="M168,88H152a24,24,0,0,0-24,24V224" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <line x1="96" y1="144" x2="160" y2="144" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
              </svg>
            </a>
      ) : null}
      {links.instagram ? (
        <a href={links.instagram} aria-label="Instagram" className="layout-footer-social-link">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="layout-footer-social-icon">
                <rect width="256" height="256" fill="none" />
                <circle cx="128" cy="128" r="40" fill="none" stroke="currentColor" strokeMiterlimit="10" strokeWidth="16" />
                <rect x="32" y="32" width="192" height="192" rx="48" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <circle cx="180" cy="76" r="12" />
              </svg>
            </a>
      ) : null}
      {links.linkedin ? (
        <a href={links.linkedin} aria-label="LinkedIn" className="layout-footer-social-link">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="layout-footer-social-icon">
                <rect width="256" height="256" fill="none" />
                <rect x="32" y="32" width="192" height="192" rx="8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <line x1="120" y1="112" x2="120" y2="176" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <line x1="88" y1="112" x2="88" y2="176" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <path d="M120,140a28,28,0,0,1,56,0v36" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16" />
                <circle cx="88" cy="84" r="12" />
              </svg>
            </a>
      ) : null}
    </div>
  );
}

/** Footer: social icons only (nothing at all if no profiles are set). */
export function Footer({ socialLinks = {} }: { socialLinks?: SocialLinks }) {
  if (!Object.values(socialLinks).some(Boolean)) return null;
  return (
    <footer className="layout-footer-container">
      <div className="layout-footer-content">
        <SocialIcons links={socialLinks} />
      </div>
    </footer>
  );
}
