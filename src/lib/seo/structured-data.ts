import { legalDetails } from "@/config/legal-details";
import { SITE_URL } from "@/lib/seo/site-url";

export const organizationStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "STUDIO POLE",
  legalName: legalDetails.registeredName ?? undefined,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
  email: legalDetails.contactEmail,
  telephone: legalDetails.contactPhone,
  areaServed: { "@type": "Country", name: "Россия" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: legalDetails.contactEmail,
    telephone: legalDetails.contactPhone,
    areaServed: "RU",
    availableLanguage: "ru",
  },
};

export const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "STUDIO POLE",
  url: SITE_URL,
  inLanguage: "ru-RU",
  publisher: { "@id": `${SITE_URL}/#organization` },
};
