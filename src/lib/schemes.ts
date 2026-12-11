import type { Translations } from '@/contexts/language-context';

export const states = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'] as const;
export const unionTerritories = ['Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'] as const;
export const regions = [...states, ...unionTerritories];

export interface Scheme {
  id: string;
  name: string;
  benefit: Translations;
  eligibility: Translations;
  apply: Translations;
  url: string;
  source: string;
  scope: 'national';
}
// Five national programmes to explore in every state, not five state-exclusive grants.
// State selection never establishes eligibility or current local enrolment availability.
export const nationalSchemes: Scheme[] = [
  {
    id: 'pm-kisan', name: 'PM-KISAN', scope: 'national',
    benefit: { en: 'Income support for eligible landholding farmer families.', hi: 'पात्र भूमिधारक किसान परिवारों को आय सहायता।' },
    eligibility: { en: 'Land records, family details and scheme exclusions must be checked. State selection alone does not establish eligibility.' },
    apply: { en: 'Check your registration and eligibility on the official PM-KISAN portal or with your local agriculture office.' },
    url: 'https://pmkisan.gov.in/', source: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2080200',
  },
  {
    id: 'kcc', name: 'Kisan Credit Card (KCC)', scope: 'national',
    benefit: { en: 'Bank credit for farming and eligible allied activities. This is a repayable loan, not a cash grant.', hi: 'खेती और पात्र संबद्ध गतिविधियों के लिए बैंक ऋण। यह लौटाने वाला ऋण है, अनुदान नहीं।' },
    eligibility: { en: 'Eligibility, loan amount, interest and repayment depend on the bank and current rules.' },
    apply: { en: 'Contact your bank branch about a Kisan Credit Card application and required documents.' },
    url: 'https://fasalrin.gov.in/', source: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=157771&ModuleId=3',
  },
  {
    id: 'soil-health', name: 'Soil Health Card', scope: 'national',
    benefit: { en: 'Soil testing and nutrient advice to help you care for your land.', hi: 'भूमि की देखभाल के लिए मिट्टी की जाँच और पोषक तत्वों की सलाह।' },
    eligibility: { en: 'Ask your local agriculture office about soil sample collection and testing availability.' },
    apply: { en: 'Contact the agriculture office or a soil testing laboratory to arrange a sample and obtain your report.' },
    url: 'https://soilhealth.dac.gov.in/', source: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=153741&ModuleId=3',
  },
  {
    id: 'pm-kmy', name: 'PM Kisan Maandhan Yojana', scope: 'national',
    benefit: { en: 'A contributory pension programme for eligible small and marginal farmers.', hi: 'पात्र छोटे और सीमांत किसानों के लिए अंशदान आधारित पेंशन योजना।' },
    eligibility: { en: 'Age, landholding, exclusions and monthly contribution requirements apply. Confirm the current rules before enrolling.' },
    apply: { en: 'Ask a Common Service Centre about enrolment, documents and your monthly contribution.' },
    url: 'https://maandhan.in/', source: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2309204',
  },
  {
    id: 'aif', name: 'Agriculture Infrastructure Fund (AIF)', scope: 'national',
    benefit: { en: 'Loan support for eligible post-harvest infrastructure and community farming projects.', hi: 'पात्र कटाई के बाद की सुविधाओं और सामुदायिक कृषि परियोजनाओं के लिए ऋण सहायता।' },
    eligibility: { en: 'A qualifying project and lender approval are required. This is not an automatic payment to every farmer.' },
    apply: { en: 'Review project guidelines and document requirements on the official portal, then contact a participating lender.' },
    url: 'https://agriinfra.dac.gov.in/', source: 'https://agriinfra.dac.gov.in/',
  },
];
export function schemesForRegion(region: string): Scheme[] {
  return regions.some(value => value === region) ? nationalSchemes : [];
}
