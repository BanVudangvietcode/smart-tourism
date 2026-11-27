export interface AiAskRequest {
  question: string;
  poiId?: number;
  userLat?: number;
  userLng?: number;
  conversationId?: string;
}

export interface AiAskResponse {
  answer: string;
  poiId?: number | null;
  poiName?: string | null;
  conversationId: string;
  distanceMeters: number | null;
  suggestedFollowUps: string[];
}

export interface RecommendedDish {
  dishId: number;
  dishName: string;
  poiId: number;
  poiName: string;
  price: number;
  unit: string;
  imageUrl: string | null;
  isSignature: boolean;
  reason: string;
}

export interface AiRecommendDishRequest {
  budget: number;
  tastePreferences?: string[];
  groupSize?: number;
  userLat?: number;
  userLng?: number;
}

export interface AiRecommendDishResponse {
  summary: string;
  totalEstimatedPrice: number;
  budgetRemaining: number;
  dishes: RecommendedDish[];
  tips: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
  followUps?: string[];
}
