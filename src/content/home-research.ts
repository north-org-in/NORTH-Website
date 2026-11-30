/** Homepage card photography reuses credited, free Unsplash assets already in the site. */
export const homeResearchCards: Record<string, {
  image: { src: string; alt: string };
  summary: string;
}> = {
  cardiology: {
    image: { src: '/images/stock/patient-care.jpg', alt: 'A close-up of hands offering reassurance and support' },
    summary: 'Advancing understanding of heart health and cardiovascular disease. Our proposed focus includes prevention, earlier detection and evidence-based approaches to better long-term care.',
  },
  kidney: {
    image: { src: '/images/homepage-stock/laboratory-analysis.jpg', alt: 'A scientist pipetting a sample into a laboratory tube' },
    summary: 'Exploring kidney health, disease prevention and pathways to better care. We aim to study risk factors, earlier detection and access to appropriate support for people with kidney disease.',
  },
  metabolism: {
    image: { src: '/images/homepage-stock/genetic-research.jpg', alt: 'Gloved hands preparing research samples on ice' },
    summary: 'Understanding metabolic health and its connections to long-term wellbeing. Our intended research explores diabetes, obesity, nutrition and lifestyle to inform prevention and therapeutic evaluation.',
  },
  'clinical-biomedical': {
    image: { src: '/images/stock/microscope-research.jpg', alt: 'A researcher using a microscope beside laboratory analysis equipment' },
    summary: 'Understanding disease and building the evidence for better care. We aim to connect laboratory discoveries with clinical questions, biological mechanisms and the evaluation of treatment outcomes.',
  },
  'public-health-epidemiology': {
    image: { src: '/images/stock/patient-care.jpg', alt: 'Supportive hands resting together during a moment of care' },
    summary: 'Exploring the factors that shape community health. Our proposed research considers disease patterns, social and environmental influences, and barriers to accessible healthcare for underserved populations.',
  },
  therapeutics: {
    image: { src: '/images/homepage-stock/precision-pipette.jpg', alt: 'A pipette dispensing liquid into a laboratory sample plate' },
    summary: 'Evaluating treatments through evidence, safety and scientific rigour. We aim to investigate therapeutic approaches using responsible methods, with participant wellbeing and ethical review guiding future studies.',
  },
  'diagnostics-technology': {
    image: { src: '/images/stock/laboratory-pipette.jpg', alt: 'A gloved researcher using a pipette with laboratory sample tubes' },
    summary: 'Connecting scientific discovery with useful healthcare tools. Our intended focus includes diagnostic methods, medical devices and digital technologies that could support accessible, appropriately validated care.',
  },
  'preventive-medicine': {
    image: { src: '/images/homepage-stock/laboratory-scientist.jpg', alt: 'A scientist in protective equipment working in a laboratory' },
    summary: 'Moving the focus towards prevention and earlier detection. We aim to explore modifiable risk factors, screening approaches and evidence-informed health awareness to support healthier communities.',
  },
  'translational-interdisciplinary': {
    image: { src: '/images/stock/microscope-research.jpg', alt: 'A scientist combining microscopy with computer-based laboratory analysis' },
    summary: 'Bringing disciplines together to address complex health questions. Our proposed approach connects clinical medicine, life sciences, technology and public health to help knowledge inform practical healthcare solutions.',
  },
};
