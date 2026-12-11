# Government scheme records used by Krishi Mitra

Last reviewed: 12 December 2026.

The website uses the five records below for every one of India’s 28 states and 8 union territories. They are national programmes selected because they are relevant to farming, credit, soil, retirement security or agricultural infrastructure. The site does not claim that a farmer is eligible merely because a region was selected.

| Programme | What the website tells farmers | Official website | Source used for the record |
|---|---|---|---|
| PM-KISAN | Income support for eligible landholding farmer families. Land records, family details and exclusions must be checked. | [pmkisan.gov.in](https://pmkisan.gov.in/) | [PIB: PM-KISAN implementation](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2080200) |
| Kisan Credit Card (KCC) | Bank credit for farming and eligible allied activities. It is repayable credit, not an automatic cash grant. | [Kisan Rin Portal](https://fasalrin.gov.in/) | [PIB: KCC](https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=157771&ModuleId=3) |
| Soil Health Card | Soil testing and nutrient advice. Farmers are directed to a local agriculture office or soil-testing laboratory. | [Soil Health portal](https://soilhealth.dac.gov.in/) | [PIB: Soil Health Card](https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=153741&ModuleId=3) |
| PM Kisan Maandhan Yojana | A contributory pension programme for eligible small and marginal farmers. Age, landholding, exclusions and contributions apply. | [maandhan.in](https://maandhan.in/) | [PIB: PM-KMY](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2309204) |
| Agriculture Infrastructure Fund (AIF) | Loan support for eligible post-harvest infrastructure and community farming projects. A qualifying project and lender approval are required. | [AIF portal](https://agriinfra.dac.gov.in/) | [AIF official portal](https://agriinfra.dac.gov.in/) |

## Regional coverage

The selector includes Andhra Pradesh, Arunachal Pradesh, Assam, Bihar, Chhattisgarh, Goa, Gujarat, Haryana, Himachal Pradesh, Jharkhand, Karnataka, Kerala, Madhya Pradesh, Maharashtra, Manipur, Meghalaya, Mizoram, Nagaland, Odisha, Punjab, Rajasthan, Sikkim, Tamil Nadu, Telangana, Tripura, Uttar Pradesh, Uttarakhand and West Bengal.

It also includes Andaman and Nicobar Islands, Chandigarh, Dadra and Nagar Haveli and Daman and Diu, Delhi, Jammu and Kashmir, Ladakh, Lakshadweep and Puducherry.

## How this maps to code

The records are defined in `src/lib/schemes.ts`. `schemesForRegion()` returns the five national records only for a recognised state or union territory. The page is `src/app/(main)/govt-schemes/page.tsx`. The UI links to the official programme website and the source record, and displays eligibility and application caveats in the selected interface language where a local translation exists.

Programme rules, application windows, local implementation and eligibility can change. Farmers should confirm current details through the official website or local agriculture office before applying.
