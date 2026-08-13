export const GHANA_REGIONS = [
  { name: "Ahafo", capital: "Goaso" },
  { name: "Ashanti", capital: "Kumasi" },
  { name: "Bono", capital: "Sunyani" },
  { name: "Bono East", capital: "Techiman" },
  { name: "Central", capital: "Cape Coast" },
  { name: "Eastern", capital: "Koforidua" },
  { name: "Greater Accra", capital: "Accra" },
  { name: "North East", capital: "Nalerigu" },
  { name: "Northern", capital: "Tamale" },
  { name: "Oti", capital: "Dambai" },
  { name: "Savannah", capital: "Damongo" },
  { name: "Upper East", capital: "Bolgatanga" },
  { name: "Upper West", capital: "Wa" },
  { name: "Volta", capital: "Ho" },
  { name: "Western", capital: "Sekondi-Takoradi" },
  { name: "Western North", capital: "Sefwi Wiawso" },
] as const;

export const GHANA_CITIES_BY_REGION: Record<string, string[]> = {
  Ahafo: ["Goaso", "Bechem", "Duayaw Nkwanta"],
  Ashanti: ["Kumasi", "Obuasi", "Ejisu", "Konongo"],
  Bono: ["Sunyani", "Berekum", "Dormaa Ahenkro"],
  "Bono East": ["Techiman", "Kintampo", "Atebubu"],
  Central: ["Cape Coast", "Winneba", "Kasoa", "Elmina"],
  Eastern: ["Koforidua", "Nkawkaw", "Akosombo"],
  "Greater Accra": ["Accra", "Tema", "Madina", "Ashaiman", "Teshie"],
  "North East": ["Nalerigu", "Gambaga", "Walewale"],
  Northern: ["Tamale", "Yendi", "Savelugu"],
  Oti: ["Dambai", "Jasikan", "Kete Krachi"],
  Savannah: ["Damongo", "Bole", "Salaga"],
  "Upper East": ["Bolgatanga", "Bawku", "Navrongo"],
  "Upper West": ["Wa", "Lawra", "Jirapa"],
  Volta: ["Ho", "Hohoe", "Keta", "Aflao"],
  Western: ["Takoradi", "Sekondi", "Tarkwa", "Axim"],
  "Western North": ["Sefwi Wiawso", "Bibiani", "Enchi"],
};

export const LANGUAGES = [
  "English",
  "Twi",
  "Fante",
  "Ewe",
  "Ga",
  "Dagbani",
  "Hausa",
  "Nzema",
] as const;

export const FACILITY_TYPES = [
  "Teaching hospital",
  "Regional hospital",
  "District hospital",
  "Specialist centre",
  "Clinic",
] as const;

export const ORGAN_TYPES = [
  {
    code: "KIDNEY",
    name: "Kidney",
    description:
      "Intention to be considered for kidney donation, subject to clinical and legal verification.",
  },
  {
    code: "LIVER",
    name: "Liver",
    description:
      "Intention to be considered for liver donation, subject to clinical and legal verification.",
  },
  {
    code: "HEART",
    name: "Heart",
    description:
      "Intention to be considered for heart donation, subject to clinical and legal verification.",
  },
  {
    code: "LUNGS",
    name: "Lungs",
    description:
      "Intention to be considered for lung donation, subject to clinical and legal verification.",
  },
  {
    code: "PANCREAS",
    name: "Pancreas",
    description:
      "Intention to be considered for pancreas donation, subject to clinical and legal verification.",
  },
  {
    code: "TISSUE",
    name: "Tissues",
    description:
      "Intention to be considered for tissue donation where appropriate protocols exist.",
  },
] as const;

export const GHANA_PHONE_REGEX = /^\+233\d{9}$/;

export function formatGhanaPhoneHint(): string {
  return "+233XXXXXXXXX (example: +233241234567)";
}

export const CONSENT_VERSION = "2026-01-hopebridge-ghana-v1";

export const CONSENT_STATEMENTS = [
  "I understand that Hopebridge Ghana will record my donor intention and share relevant details with verified healthcare organisations for coordination.",
  "I understand that registration does not guarantee that I can donate an organ or tissue.",
  "I understand that qualified healthcare professionals must verify medical eligibility, consent and applicable protocols.",
  "I understand that I can review, update or withdraw my donor intention.",
  "I understand that my information will be protected and will not be published publicly.",
  "I confirm that this registration is altruistic. I am not offering organs for sale, payment or reward.",
] as const;
