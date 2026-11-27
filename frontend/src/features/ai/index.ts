export { default as AiAssistantModal } from './components/AiAssistantModal';
export { useAiAssistant } from './hooks/use-ai-assistant';
export { askAi, recommendDishesByBudget } from './api/ai-api';
export type {
  AiAskRequest,
  AiAskResponse,
  RecommendedDish,
  AiRecommendDishRequest,
  AiRecommendDishResponse,
  ChatMessage,
} from './types';
