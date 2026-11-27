'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { getErrorMessage } from '@/lib/utils';
import { askAi, recommendDishesByBudget } from '../api/ai-api';
import type { AiRecommendDishResponse, ChatMessage } from '../types';

const getWelcomeMessage = (lang: string): ChatMessage => ({
  id: 'welcome',
  sender: 'ai',
  text:
    lang === 'en'
      ? 'Hello! I am your District 4 Tourism & Food AI Assistant (Saigon Whispers). Looking for delicious seafood, learning about Dragon Wharf history, or finding budget-friendly dishes today? Feel free to ask me! 🌟'
      : 'Chào bạn! Mình là Trợ lý AI Du Lịch & Ẩm Thực Quận 4 (Saigon Whispers). Bạn muốn tìm quán ốc ngon, hỏi về lịch sử Bến Nhà Rồng hay tìm món ăn hợp túi tiền hôm nay? Cứ hỏi mình nhé! 🌟',
  time: lang === 'en' ? 'Just now' : 'Vừa xong',
  followUps:
    lang === 'en'
      ? [
          'Which snail stall is best on Vinh Khanh?',
          'What time does Dragon Wharf open?',
          'What are the specialty foods of District 4?',
        ]
      : [
          'Quán ốc nào ngon nhất Vĩnh Khánh?',
          'Bến Nhà Rồng mở cửa mấy giờ?',
          'Quận 4 có món gì đặc sản?',
        ],
});

export function useAiAssistant(language: string, isOpen: boolean, activeTab: 'chat' | 'budget') {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [budget, setBudget] = useState<number>(100000);
  const [groupSize, setGroupSize] = useState<number>(2);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<AiRecommendDishResponse | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const msgCounterRef = useRef(0);

  const messages = useMemo<ChatMessage[]>(() => {
    const welcome = getWelcomeMessage(language);
    if (chatHistory.length === 0) return [welcome];
    return [{ ...welcome, followUps: undefined }, ...chatHistory];
  }, [language, chatHistory]);

  useEffect(() => {
    if (activeTab === 'chat' && isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab, isOpen]);

  const sendQuestion = useCallback(
    async (textToSend?: string) => {
      const q = (textToSend || inputQuestion).trim();
      if (!q || chatLoading) return;

      const localeTime = new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      msgCounterRef.current += 1;
      const userId = `user-${msgCounterRef.current}`;

      const userMsg: ChatMessage = {
        id: userId,
        sender: 'user',
        text: q,
        time: localeTime,
      };

      setChatHistory((prev) => [...prev, userMsg]);
      setInputQuestion('');
      setChatLoading(true);

      try {
        const res = await askAi({ question: q });
        msgCounterRef.current += 1;
        const aiMsg: ChatMessage = {
          id: `ai-${msgCounterRef.current}`,
          sender: 'ai',
          text: res.answer,
          time: new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          followUps: res.suggestedFollowUps,
        };
        setChatHistory((prev) => [...prev, aiMsg]);
      } catch (err: unknown) {
        msgCounterRef.current += 1;
        const fallback =
          language === 'en'
            ? 'AI Assistant is having a brief connection issue, please try again!'
            : 'Trợ lý AI đang có chút trục trặc kết nối, bạn vui lòng thử lại nhé!';
        const errMsg: ChatMessage = {
          id: `err-${msgCounterRef.current}`,
          sender: 'ai',
          text: getErrorMessage(err, fallback),
          time: new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setChatHistory((prev) => [...prev, errMsg]);
      } finally {
        setChatLoading(false);
      }
    },
    [chatLoading, inputQuestion, language]
  );

  const fetchRecommendation = useCallback(async () => {
    setBudgetLoading(true);
    try {
      const res = await recommendDishesByBudget({ budget, groupSize });
      setRecommendation(res);
    } catch (err: unknown) {
      alert(
        getErrorMessage(
          err,
          language === 'en' ? 'Error calculating suggestions' : 'Lỗi khi tính toán gợi ý'
        )
      );
    } finally {
      setBudgetLoading(false);
    }
  }, [budget, groupSize, language]);

  return {
    messages,
    inputQuestion,
    setInputQuestion,
    chatLoading,
    messagesEndRef,
    sendQuestion,
    budget,
    setBudget,
    groupSize,
    setGroupSize,
    budgetLoading,
    recommendation,
    fetchRecommendation,
  };
}
