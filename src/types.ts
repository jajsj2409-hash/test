export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: string;
  sources?: Array<{ title: string; uri: string }>;
  isGmailAction?: boolean;
  actionDetails?: {
    type: 'list_emails' | 'setup_auto' | 'test_reply' | 'send_email';
    status: 'success' | 'pending' | 'error';
    summary?: string;
  };
}

export interface PostMetric {
  id: string;
  imageUrl?: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
  aiScore: number;
  sentiment: 'Positive' | 'Neutral' | 'Mixed';
}

export interface InstagramAnalysis {
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  followers: number;
  following: number;
  engagementRate: number;
  postsAnalyzedCount: number;
  brandIdentity: string;
  growthPrediction: string;
  demographics: {
    ageRange: { label: string; percentage: number }[];
    locations: { label: string; percentage: number }[];
    genders: { label: string; percentage: number }[];
  };
  hashtagPerformance: { tag: string; engagementMultiplier: number }[];
  recentPosts: PostMetric[];
}

export interface MarketingPlanItem {
  id: string;
  platform: string;
  title: string;
  actionSteps: string[];
  postInterval: string;
  targetMetrics: string;
  contentPillars: string[];
}

export interface PaidMarketingPlan {
  title: string;
  budgetMin: number;
  budgetMax: number;
  strategy: string;
  audienceTargeting: string[];
  adCreativeBlueprint: string;
  projectedROI: string;
}

export interface MarketingPlanSet {
  username: string;
  freePlans: MarketingPlanItem[];
  paidPlan: PaidMarketingPlan;
}

export interface GmailRule {
  enabled: boolean;
  replyTemplate: string;
  subjectFilter?: string;
  senderFilter?: string;
  lastActiveTimestamp?: string;
  repliesSentCount: number;
}

export interface GmailLogEntry {
  id: string;
  from: string;
  subject: string;
  date: string;
  snippet: string;
  replied: boolean;
  replyText?: string;
}

export interface VideoCampaign {
  id: string;
  title: string;
  productDescription: string;
  ratio: '16:9' | '9:16';
  durationSeconds: number;
  musicMood: string;
  scenes: Array<{
    sceneNum: number;
    visualPrompt: string;
    textOverlay: string;
    narratorScript: string;
    cameraMovement: string;
    frameUrl: string; // Dynamic simulated video canvas / generated image representation
  }>;
  status: 'draft' | 'rendering' | 'completed' | 'published';
  publishedTo?: string;
  createdAt: string;
}

export interface RegisteredUser {
  uid: string;
  email: string;
  displayName: string;
  joinedAt: string;
  subscriptionType: 'Free tier' | 'Premium AI Booster' | 'Enterprise Omnichannel' | 'Custom Admin';
  paymentStatus: 'Active' | 'Pending Verification' | 'Expired';
  vodafoneCashTx?: string;
  igConnected?: string;
}

export interface SubscriptionModel {
  name: string;
  price: string;
  period: string;
  features: string[];
  isPopular: boolean;
}
