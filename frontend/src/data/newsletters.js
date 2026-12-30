// Newsletter editions, newest first. To add one, render its pages into
// public/newsletter/<slug>/ as page-01.jpg, page-02.jpg, … (pdftoppm -r 133 -jpeg in.pdf page),
// add cover.jpg and the PDF there, then add an entry here.
// "page" is the image number, which is the printed page number + 2.
export const NEWSLETTERS = [
  {
    slug: 'maiden-2026',
    title: 'The Kwara Livestock Transformation',
    label: 'Maiden Edition',
    date: 'December 2026',
    pages: 46,
    pdf: 'kwara-lpres-newsletter-maiden-2026.pdf',
    pdfSize: '12 MB',
    summary:
      'Progress since inception across productivity, resilience and commercialisation, with voices from livestock farmers, a look at animal health and innovation, and what comes next.',
    highlights: [
      { value: '~500,000', label: 'Estimated beneficiaries reached' },
      { value: '284', label: 'Infrastructure projects' },
      { value: '248,173', label: 'Animals vaccinated' },
      { value: '31', label: 'Climate-smart infrastructure' },
    ],
    contents: [
      { title: 'Message from the State Project Coordinator', page: 5 },
      { title: 'From Vision to Results', page: 6 },
      { title: 'Highlights of Project Achievements', page: 7 },
      { title: 'From National to State-Level Action', page: 11 },
      { title: 'The Kwara Livestock Transformation', page: 12 },
      { title: "The World Bank's Partnership", page: 13 },
      { title: 'Ministry of Livestock Development', page: 14 },
      { title: 'Infrastructure Development', page: 15 },
      { title: 'Voices from the Field', page: 22 },
      { title: 'Capacity Building & Skills Development', page: 34 },
      { title: 'Animal Health: The One Health Approach', page: 36 },
      { title: 'Innovation Spotlight', page: 38 },
      { title: 'The Project Team', page: 41 },
      { title: 'The Next Horizon', page: 44 },
    ],
  },
];
