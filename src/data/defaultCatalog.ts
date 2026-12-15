import { GalleryItem, ServiceItem, SiteContentConfig } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_luxury_workshop_1797349058671.jpg';
export const ABOUT_IMAGE = '/src/assets/images/about_craftsmanship_1797349058531.jpg';
export const CERAMIC_PPF_IMAGE = '/src/assets/images/service_ceramic_ppf_1797349057765.jpg';
export const INTERIOR_IMAGE = '/src/assets/images/service_interior_luxury_1797349057743.jpg';
export const BODY_PAINT_IMAGE = '/src/assets/images/service_body_paint_1797349058421.jpg';
export const GALLERY_SHOWCASE_IMAGE = '/src/assets/images/gallery_restoration_showcase_1797349060189.jpg';

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  heroHeadline: 'EXCELLENCE IN EVERY DETAIL.',
  heroSubheadline: 'Premium Automotive Care. Professional Protection. Exceptional Craftsmanship.',
  heroDescription:
    'At DANGIZ AUTOBODY PVT LTD, we bring together advanced automotive technology, professional craftsmanship, and premium care to protect, restore, and enhance your vehicle.',
  aboutHeading: 'Where Automotive Craftsmanship Meets Excellence.',
  aboutDescription:
    'DANGIZ AUTOBODY PVT LTD is dedicated to delivering professional automotive detailing, protection, and restoration services. Our focus is quality workmanship, attention to detail, and customer satisfaction.',
  businessPhone: '',
  whatsappNumber: '',
  businessEmail: '',
  workshopAddress: '',
  workingHours: '',
  mapLat: 28.6139,
  mapLng: 77.209,
  socialInstagram: '',
  socialFacebook: '',
  socialLinkedin: '',
  generalFaqs: [
    {
      question: 'How do I schedule a vehicle inspection or detailing appointment?',
      answer:
        'Use our online booking system by clicking Book Now. Select your service, enter your vehicle details, and choose an available date and time slot.',
    },
    {
      question: 'Do you assist with insurance collision repair claims?',
      answer:
        'Yes. We provide structured inspection, damage documentation, estimate preparation, and repair coordination. Approval and coverage depend on your relevant insurance provider and policy terms.',
    },
    {
      question: 'Can I track my booking or insurance claim status online?',
      answer:
        'Yes. Sign in to your customer portal under My Account to view upcoming appointments, service history, and live insurance claim status updates.',
    },
  ],
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'ceramic-coating',
    slug: 'ceramic-coating',
    number: '01',
    title: 'Ceramic Coating',
    shortDescription:
      'Professional ceramic coating to enhance paint gloss, provide a protective layer, and make vehicle maintenance easier.',
    fullDescription:
      'Our Ceramic Coating service applies a durable protective barrier engineered to bond cleanly with your vehicle’s factory clearcoat. Following thorough paint decontamination and surface refinement, the coating deepens optical clarity while resisting environmental grime and simplifying routine washing.',
    benefits: [
      'Paint protection against UV exposure and environmental contaminants',
      'Enhanced gloss with deep, mirror-like optical clarity',
      'Hydrophobic properties that repel water, mud, and road film',
      'Easier maintenance during routine washing and drying',
      'Professional application in a controlled studio environment',
    ],
    processSteps: [
      {
        title: 'Inspection & Decontamination',
        detail: 'Detailed paint assessment, thorough wash, and removal of bonded surface contaminants.',
      },
      {
        title: 'Surface Refinement',
        detail: 'Precision polishing to optimize clarity and prepare the clearcoat for bonding.',
      },
      {
        title: 'Ceramic Application',
        detail: 'Controlled panel-by-panel application and leveling for uniform protective coverage.',
      },
      {
        title: 'Curing & Final Inspection',
        detail: 'Calibrated curing and multi-angle lighting inspection prior to vehicle handover.',
      },
    ],
    faqs: [
      {
        question: 'Does ceramic coating replace routine washing?',
        answer:
          'No. Ceramic coating makes washing easier and helps repel dirt and water, while regular gentle washing keeps the surface performing cleanly.',
      },
      {
        question: 'Can ceramic coating be applied over Paint Protection Film?',
        answer:
          'Yes, ceramic top-coats can be applied over installed PPF to enhance hydrophobic behavior and ease of cleaning.',
      },
    ],
    indicativePrice: 'Available on inspection',
    imageUrl: CERAMIC_PPF_IMAGE,
    enabled: true,
    order: 1,
    isDefaultFallback: true,
  },
  {
    id: 'underbody-coating',
    slug: 'underbody-coating',
    number: '02',
    title: 'Underbody Coating',
    shortDescription:
      'Professional underbody protection designed to help protect vehicle undercarriage surfaces from moisture, corrosion, and environmental exposure.',
    fullDescription:
      'Your vehicle’s undercarriage faces continuous exposure to standing water, road salt, gravel impact, and moisture. Our Underbody Coating service prepares and shields exposed chassis and underbody panels with a resilient protective barrier tailored for lasting structural preservation.',
    benefits: [
      'Comprehensive underbody inspection before treatment',
      'Thorough surface preparation and cleaning of undercarriage components',
      'Durable protective coating against moisture and corrosion',
      'Professional application shielding hard-to-reach underbody panels',
    ],
    processSteps: [
      {
        title: 'Underbody Inspection',
        detail: 'Elevated chassis review to inspect exposed metal, seams, and existing protective layers.',
      },
      {
        title: 'Surface Preparation',
        detail: 'High-pressure cleaning, degreasing, and thorough drying of undercarriage surfaces.',
      },
      {
        title: 'Masking & Protective Coating',
        detail: 'Careful masking of exhaust and moving parts followed by even underbody coating application.',
      },
      {
        title: 'Setting & Quality Check',
        detail: 'Controlled drying and final inspection for complete, uniform coverage.',
      },
    ],
    faqs: [
      {
        question: 'Is underbody coating suitable for both new and pre-owned vehicles?',
        answer:
          'Yes. New vehicles benefit from early preventative protection, while pre-owned vehicles receive thorough surface cleaning and preparation prior to coating.',
      },
      {
        question: 'Are sensitive undercarriage components protected during application?',
        answer:
          'Yes. Exhaust components, brake assemblies, and sensors are carefully masked before coating begins.',
      },
    ],
    indicativePrice: 'Available on inspection',
    imageUrl: BODY_PAINT_IMAGE,
    enabled: true,
    order: 2,
    isDefaultFallback: true,
  },
  {
    id: 'interior-detailing',
    slug: 'interior-detailing',
    number: '03',
    title: 'Interior Detailing',
    shortDescription:
      'A complete interior care experience covering deep cleaning, leather and fabric care, and precision surface treatment.',
    fullDescription:
      'Interior Detailing restores freshness, hygiene, and tactile refinement throughout the entire cabin. Every material—from perforated leather and Alcantara to stitched upholstery, carpets, and brushed trim—receives dedicated pH-balanced care and conditioning.',
    benefits: [
      'Deep interior cleaning across vents, crevices, and console switchgear',
      'Seat cleaning tailored to leather, suede, or woven upholstery',
      'Carpet and floor mat deep extraction and stain attention',
      'Dashboard detailing and streak-free digital display care',
      'Interior surface treatment to nourish and protect cabin materials',
      'Finishing and inspection under high-CRI cabin lighting',
    ],
    processSteps: [
      {
        title: 'Dry Extraction & Air Purge',
        detail: 'Thorough vacuuming and compressed-air detailing of seams, tracks, and vents.',
      },
      {
        title: 'Seat, Carpet & Mat Cleaning',
        detail: 'Material-specific deep cleaning for seats, headliner, carpets, and floor mats.',
      },
      {
        title: 'Dashboard & Surface Treatment',
        detail: 'Conditioning of leather, trim, and soft-touch surfaces with matte OEM finishes.',
      },
      {
        title: 'Finishing & Inspection',
        detail: 'Interior glass polishing and final walkthrough inspection before handover.',
      },
    ],
    faqs: [
      {
        question: 'Do interior dressings leave a greasy or shiny residue?',
        answer:
          'No. We use refined OEM-style matte treatments that leave leather and trim clean, supple, and dry to the touch.',
      },
      {
        question: 'How long does a complete interior detailing take?',
        answer:
          'Duration depends on vehicle size and cabin condition; our team confirms an accurate timeline when scheduling.',
      },
    ],
    indicativePrice: 'Available on inspection',
    imageUrl: INTERIOR_IMAGE,
    enabled: true,
    order: 3,
    isDefaultFallback: true,
  },
  {
    id: 'exterior-detailing',
    slug: 'exterior-detailing',
    number: '04',
    title: 'Exterior Detailing',
    shortDescription:
      'Restore and enhance the exterior appearance of vehicles with multi-stage decontamination and premium finishing.',
    fullDescription:
      'Our Exterior Detailing process goes far beyond a conventional wash. Using safe two-bucket techniques, chemical and mechanical paint decontamination, precision wheel and glass care, and premium finishing sealants, we restore depth and clarity across every exterior surface.',
    benefits: [
      'Safe exterior washing minimizing wash-induced marring',
      'Paint decontamination removing iron particles and tar deposits',
      'Precision detailing around badges, grilles, and trim',
      'Deep wheel, barrel, and brake caliper cleaning',
      'Crystal-clear exterior glass cleaning and polishing',
      'Premium finishing sealant for rich gloss and protection',
    ],
    processSteps: [
      {
        title: 'Pre-Wash & Wheel Care',
        detail: 'Snow-foam dwell and dedicated wheel, tire, and arch cleaning.',
      },
      {
        title: 'Paint Decontamination',
        detail: 'Gentle contact wash followed by iron and clay decontamination.',
      },
      {
        title: 'Detailing & Glass Care',
        detail: 'Trim refinement, emblem detailing, and streak-free exterior glass finishing.',
      },
      {
        title: 'Premium Finishing',
        detail: 'Protective sealant application and final studio walkaround.',
      },
    ],
    faqs: [
      {
        question: 'What is included in paint decontamination?',
        answer:
          'Paint decontamination removes embedded brake dust, industrial fallout, tree sap, and road tar that standard washing leaves behind.',
      },
      {
        question: 'Is exterior detailing safe for matte or satin finishes?',
        answer:
          'Yes. We adapt our wash chemistry and protective sealants specifically for gloss, satin, or matte paintwork.',
      },
    ],
    indicativePrice: 'Available on inspection',
    imageUrl: HERO_IMAGE,
    enabled: true,
    order: 4,
    isDefaultFallback: true,
  },
  {
    id: 'ppf-installation',
    slug: 'ppf-installation',
    number: '05',
    title: 'Professional Paint Protection Film (PPF)',
    shortDescription:
      'Premium paint protection film installation engineered to defend vehicle paintwork from stone chips and road abrasions.',
    fullDescription:
      'Professional Paint Protection Film (PPF) provides a virtually invisible polyurethane shield over high-impact areas or the entire vehicle body. Our trained installers prepare the paint surface, align precision templates, wrap edges cleanly where accessible, and inspect every panel under studio lighting.',
    benefits: [
      'Dedicated PPF consultation for partial front or full-body coverage',
      'Thorough paint surface preparation prior to film application',
      'Professional film installation with optical clarity',
      'Clean edge finishing and wrapped seams where geometry permits',
      'Final quality inspection ensuring seamless fitment',
    ],
    processSteps: [
      {
        title: 'PPF Consultation',
        detail: 'Assess driving needs and select tailored coverage zones and gloss or stealth finish.',
      },
      {
        title: 'Paint Surface Preparation',
        detail: 'Deep wash, decontamination, and paint refinement in a dust-controlled bay.',
      },
      {
        title: 'Professional Film Installation',
        detail: 'Precision template placement, alignment, and slip-solution extraction.',
      },
      {
        title: 'Edge Finishing & Final Inspection',
        detail: 'Controlled edge sealing and multi-stage quality verification before release.',
      },
    ],
    faqs: [
      {
        question: 'Can I choose partial coverage instead of full-body PPF?',
        answer:
          'Yes. During consultation we offer high-impact front packages as well as complete full-vehicle protection.',
      },
      {
        question: 'Will PPF alter the original look of my paint?',
        answer:
          'Clear gloss film preserves your factory color and depth seamlessly, while stealth film can transform gloss paint into a refined satin finish.',
      },
    ],
    indicativePrice: 'Available on consultation',
    imageUrl: GALLERY_SHOWCASE_IMAGE,
    enabled: true,
    order: 5,
    isDefaultFallback: true,
  },
  {
    id: 'denting-painting',
    slug: 'denting-painting',
    number: '06',
    title: 'Denting & Painting',
    shortDescription:
      'Professional automotive body repair and refinishing restoring panel geometry and factory-grade paint color harmony.',
    fullDescription:
      'Whether repairing minor parking dents or restoring full collision panels, our Denting & Painting department combines structural panel craftsmanship, precision surface preparation, computerized paint matching, and controlled paint application for an indistinguishable finish.',
    benefits: [
      'Precision dent repair preserving structural integrity',
      'Accurate panel restoration and gap alignment',
      'Multi-stage surface preparation and priming',
      'Professional paint matching calibrated to factory paint codes',
      'Clean-booth paint application and clearcoat refinishing',
      'Final finishing, polishing, and quality inspection',
    ],
    processSteps: [
      {
        title: 'Dent & Panel Assessment',
        detail: 'Inspect damaged panels, fasteners, and adjacent trim alignment.',
      },
      {
        title: 'Panel Restoration & Prep',
        detail: 'Precision dent removal, body contour shaping, sanding, and primer application.',
      },
      {
        title: 'Paint Matching & Application',
        detail: 'Spectrophotometer color matching and controlled booth basecoat/clearcoat spraying.',
      },
      {
        title: 'Final Finishing & Inspection',
        detail: 'Curing, wet-sanding refinement, polishing, and daylight color verification.',
      },
    ],
    faqs: [
      {
        question: 'How do you ensure repaired panels match the rest of my vehicle?',
        answer:
          'We match against factory paint codes and conduct tint verification and test spray-outs under calibrated lighting.',
      },
      {
        question: 'Can denting and painting be coordinated with an insurance claim?',
        answer:
          'Yes. Our Insurance Claim Assistance team coordinates inspections and repair estimates directly alongside bodywork.',
      },
    ],
    indicativePrice: 'Estimate on inspection',
    imageUrl: BODY_PAINT_IMAGE,
    enabled: true,
    order: 6,
    isDefaultFallback: true,
  },
  {
    id: 'insurance-claim-assistance',
    slug: 'insurance-claim-assistance',
    number: '07',
    title: 'Insurance Claim Assistance',
    shortDescription:
      'Structured collision claim support from initial vehicle inspection and damage documentation to repair coordination and handover.',
    fullDescription:
      'Navigating collision repairs after an incident can be stressful. DANGIZ AUTOBODY PVT LTD provides dedicated Insurance Claim Assistance—handling thorough inspection, clear photographic documentation, itemized repair estimates, and repair coordination. Please note that claim approval, assessment, and final coverage depend strictly on the relevant insurance provider and your specific policy terms.',
    benefits: [
      'Initial vehicle inspection by bodywork specialists',
      'Comprehensive photographic damage documentation',
      'Structured claim assistance and portal tracking',
      'Detailed repair estimate preparation',
      'Seamless repair coordination once approved',
      'Transparent customer updates at every milestone',
      'Thorough quality check and vehicle handover',
    ],
    processSteps: [
      {
        title: 'Initial Inspection & Documentation',
        detail: 'Record incident details, inspect visible and underlying damage, and compile photo evidence.',
      },
      {
        title: 'Estimate Preparation & Submission',
        detail: 'Prepare detailed repair scope and assist with insurer survey documentation.',
      },
      {
        title: 'Repair Coordination',
        detail: 'Begin precision denting, painting, and restoration upon provider approval.',
      },
      {
        title: 'Updates & Vehicle Handover',
        detail: 'Keep you informed through portal status updates until final inspection and delivery.',
      },
    ],
    faqs: [
      {
        question: 'Does submitting a claim through your portal guarantee insurance approval?',
        answer:
          'No. Claim approval, coverage scope, and deductibles depend strictly on the relevant insurance provider and your active policy terms.',
      },
      {
        question: 'How do I track my insurance claim progress?',
        answer:
          'After submitting through our Insurance Claim Portal, you receive a unique claim ID and can track live status updates inside My Account.',
      },
    ],
    indicativePrice: 'Subject to insurer & policy',
    imageUrl: ABOUT_IMAGE,
    enabled: true,
    order: 7,
    isDefaultFallback: true,
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'showcase-studio-coupe',
    title: 'Midnight Grand Tourer Full Studio Preparation',
    category: 'Exterior Detailing',
    vehicleName: 'Grand Tourer Coupe',
    description: 'Multi-stage exterior decontamination, studio refinement, and protective gloss finishing.',
    imageUrl: HERO_IMAGE,
    isDefaultFallback: true,
  },
  {
    id: 'showcase-ceramic-beading',
    title: 'Hydrophobic Ceramic Coating Surface Tension',
    category: 'Ceramic Coating',
    vehicleName: 'Metallic Midnight Blue',
    description: 'High-contact-angle hydrophobic beading and deep clearcoat clarity.',
    imageUrl: CERAMIC_PPF_IMAGE,
    isDefaultFallback: true,
  },
  {
    id: 'showcase-cabin-restoration',
    title: 'Executive Cabin Leather & Carbon Detailing',
    category: 'Interior Detailing',
    vehicleName: 'Flagship Luxury Sedan',
    description: 'Deep leather cleansing, stitched trim care, and matte OEM surface conditioning.',
    imageUrl: INTERIOR_IMAGE,
    isDefaultFallback: true,
  },
  {
    id: 'showcase-booth-refinishing',
    title: 'Downdraft Booth Panel Refinishing & Alignment',
    category: 'Denting & Painting',
    vehicleName: 'Luxury Saloon',
    description: 'Precision dent restoration, color matching, and dust-controlled clearcoat application.',
    imageUrl: BODY_PAINT_IMAGE,
    isDefaultFallback: true,
  },
  {
    id: 'showcase-ppf-studio',
    title: 'Full-Body Protection & Optical Paint Finish',
    category: 'PPF Installation',
    vehicleName: 'Classic Coupe Restoration',
    description: 'Wrapped panel protection and final multi-angle inspection under studio lighting.',
    imageUrl: GALLERY_SHOWCASE_IMAGE,
    isDefaultFallback: true,
  },
  {
    id: 'showcase-before-after-sample',
    title: 'Paint Refinement & Gloss Restoration Comparison',
    category: 'Before & After',
    vehicleName: 'Luxury Grand Tourer',
    description: 'Slide to compare initial workshop intake inspection against completed studio gloss finish.',
    imageUrl: GALLERY_SHOWCASE_IMAGE,
    beforeImageUrl: BODY_PAINT_IMAGE,
    afterImageUrl: GALLERY_SHOWCASE_IMAGE,
    isDefaultFallback: true,
  },
];

export const TIME_SLOTS = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

export const CLAIM_STATUSES = [
  'Submitted',
  'Under Review',
  'Inspection Required',
  'Estimate Prepared',
  'Awaiting Insurance Approval',
  'Approved',
  'Repair In Progress',
  'Completed',
  'Delivered',
] as const;

export const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancellation Requested',
  'Cancelled',
  'Rejected',
] as const;
