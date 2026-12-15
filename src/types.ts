export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export type PreferredContact = 'Phone' | 'WhatsApp' | 'Email';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'Cancellation Requested'
  | 'Rejected';

export type ClaimStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Inspection Required'
  | 'Estimate Prepared'
  | 'Awaiting Insurance Approval'
  | 'Approved'
  | 'Repair In Progress'
  | 'Completed'
  | 'Delivered';

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Closed';

export type GalleryCategory =
  | 'Ceramic Coating'
  | 'Underbody Coating'
  | 'Interior Detailing'
  | 'Exterior Detailing'
  | 'PPF Installation'
  | 'Denting & Painting'
  | 'Before & After';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  processSteps: { title: string; detail: string }[];
  faqs: FaqItem[];
  indicativePrice?: string;
  imageUrl: string;
  enabled: boolean;
  order: number;
  isDefaultFallback?: boolean;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  slotKey: string;
  customerId: string;
  serviceId: string;
  serviceTitle: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: string;
  registrationNumber: string;
  vehicleType: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  preferredContact: PreferredContact;
  appointmentDate: string;
  appointmentTime: string;
  notes?: string;
  photoUrls?: string[];
  status: BookingStatus;
  assignedTechnician?: string;
  internalNotes?: string;
  quotedAmount?: number;
  cancellationReason?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InsuranceClaimRecord {
  id: string;
  claimCode: string;
  customerId: string;
  customerName: string;
  contactNumber: string;
  email: string;
  vehicleMakeModel: string;
  registrationNumber: string;
  insuranceCompany: string;
  policyReference: string;
  incidentDate: string;
  damageDescription: string;
  photoUrls?: string[];
  additionalInfo?: string;
  status: ClaimStatus;
  internalNotes?: string;
  estimatedAmount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  vehicleName: string;
  description?: string;
  imageUrl: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  isDefaultFallback?: boolean;
}

export interface CustomerReview {
  id: string;
  customerId?: string;
  customerName: string;
  serviceReceived: string;
  rating: number;
  review: string;
  approved: boolean;
  createdAt?: unknown;
}

export interface EnquiryLead {
  id: string;
  name: string;
  phone?: string;
  email: string;
  subject?: string;
  message: string;
  source?: string;
  status: LeadStatus;
  followUpNotes?: string;
  createdAt?: unknown;
}

export interface CrmCustomer {
  id: string;
  fullName: string;
  phone?: string;
  email: string;
  vehicleSummary?: string;
  notes?: string;
  userUid?: string;
  createdAt?: unknown;
}

export interface SiteContentConfig {
  heroHeadline: string;
  heroSubheadline: string;
  heroDescription: string;
  aboutHeading: string;
  aboutDescription: string;
  businessPhone: string;
  whatsappNumber: string;
  businessEmail: string;
  workshopAddress: string;
  workingHours: string;
  mapLat: number;
  mapLng: number;
  socialInstagram: string;
  socialFacebook: string;
  socialLinkedin: string;
  generalFaqs: FaqItem[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  preferredContact?: PreferredContact;
  role: 'customer';
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorEmail: string;
  createdAt?: unknown;
}
