/**
 * NEXORA — shared SaaS domain model.
 *
 * These types define the future multi-workspace product boundary.
 * They are intentionally separate from the legacy NeoLife/Coach José types.
 * Do not persist these entities until matching Firestore security rules and
 * server-side ownership checks have been implemented and tested.
 */

export type NexoraId = string;
export type NexoraISODate = string;

export type NexoraWorkspaceStatus = 'active' | 'suspended' | 'pending';
export type NexoraMemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type NexoraAssistantStatus = 'draft' | 'published' | 'paused';
export type NexoraKnowledgeStatus = 'pending' | 'processing' | 'ready' | 'failed';
export type NexoraConversationStatus = 'open' | 'closed' | 'archived';
export type NexoraContactStatus = 'new' | 'qualified' | 'customer' | 'inactive';
export type NexoraPlanCode = 'free' | 'starter' | 'pro' | 'business' | 'enterprise';

export interface NexoraWorkspace {
  id: NexoraId;
  name: string;
  slug: string;
  ownerUserId: NexoraId;
  status: NexoraWorkspaceStatus;
  defaultLanguage: string;
  timezone?: string;
  countryCode?: string;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
}

export interface NexoraMembership {
  id: NexoraId;
  workspaceId: NexoraId;
  userId: NexoraId;
  role: NexoraMemberRole;
  invitedBy?: NexoraId;
  joinedAt?: NexoraISODate;
  createdAt: NexoraISODate;
}

export interface NexoraBranding {
  displayName: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  websiteUrl?: string;
}

export interface NexoraAssistant {
  id: NexoraId;
  workspaceId: NexoraId;
  name: string;
  description?: string;
  status: NexoraAssistantStatus;
  systemInstructions: string;
  welcomeMessage?: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  knowledgeSourceIds: NexoraId[];
  branding?: NexoraBranding;
  createdBy: NexoraId;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
  publishedAt?: NexoraISODate;
}

export interface NexoraKnowledgeSource {
  id: NexoraId;
  workspaceId: NexoraId;
  assistantId: NexoraId;
  name: string;
  sourceType: 'text' | 'file' | 'website' | 'faq';
  status: NexoraKnowledgeStatus;
  storagePath?: string;
  sourceUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
  extractedTextLength?: number;
  createdBy: NexoraId;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
}

export interface NexoraOffer {
  id: NexoraId;
  workspaceId: NexoraId;
  title: string;
  description: string;
  offerType: 'physical_product' | 'digital_product' | 'book' | 'course' | 'service' | 'subscription';
  currency: string;
  price: number;
  compareAtPrice?: number;
  imageUrl?: string;
  checkoutUrl?: string;
  isPublished: boolean;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
}

export interface NexoraContact {
  id: NexoraId;
  workspaceId: NexoraId;
  name?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  source?: string;
  status: NexoraContactStatus;
  tags: string[];
  notes?: string;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
}

export interface NexoraConversation {
  id: NexoraId;
  workspaceId: NexoraId;
  assistantId: NexoraId;
  contactId?: NexoraId;
  channel: 'web' | 'whatsapp' | 'messenger' | 'instagram' | 'api';
  status: NexoraConversationStatus;
  language?: string;
  startedAt: NexoraISODate;
  lastMessageAt: NexoraISODate;
}

export interface NexoraMessage {
  id: NexoraId;
  workspaceId: NexoraId;
  conversationId: NexoraId;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: NexoraISODate;
  metadata?: Record<string, string | number | boolean>;
}

export interface NexoraAutomation {
  id: NexoraId;
  workspaceId: NexoraId;
  name: string;
  description?: string;
  isEnabled: boolean;
  trigger: {
    type: 'new_conversation' | 'new_contact' | 'new_order' | 'tag_added' | 'manual';
    config?: Record<string, string | number | boolean>;
  };
  actions: Array<{
    type: 'send_message' | 'add_tag' | 'notify_owner' | 'webhook';
    config: Record<string, string | number | boolean>;
  }>;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
}

export interface NexoraSubscription {
  id: NexoraId;
  workspaceId: NexoraId;
  plan: NexoraPlanCode;
  status: 'trial' | 'active' | 'past_due' | 'canceled' | 'expired';
  currency: string;
  currentPeriodStart?: NexoraISODate;
  currentPeriodEnd?: NexoraISODate;
  trialEndsAt?: NexoraISODate;
  provider?: string;
  providerCustomerId?: string;
  providerSubscriptionId?: string;
  createdAt: NexoraISODate;
  updatedAt: NexoraISODate;
}
