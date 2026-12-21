import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Product } from '../types';
import { chatService, ChatMessage } from '../services/chatService';
import { AegisAIAvatar, AegisAvatarExpression } from './AegisAIAvatar';
import { AegisImage } from './AegisImage';
import { resolveProductImage } from '../utils/productImages';
import {
  X,
  Send,
  RotateCcw,
  ShoppingBag,
  User,
  ShieldAlert,
  Check,
  ArrowUpRight,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface AegisAIChatbotProps {
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onOpenQuiz: () => void;
  defaultOpen?: boolean;
}

const CHAT_STORAGE_KEY = 'aegis_ai_chat_history_v2';
const DRAWER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-1',
    sender: 'assistant',
    text: "Hi — I'm AEGIS AI. Ask me any skincare science question (acne causes, active layering, SPF, shaving, diet/sleep) or ask about AEGIS MEN formulas in **English, Hinglish, or हिंदी**.",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    quickActions: [
      'Why do pimples happen & how to prevent them?',
      'मेरी त्वचा ऑयली है, क्या ध्यान रखूं?',
      'Can I layer Vitamin C & Niacinamide?',
      'Open Skin Analysis'
    ]
  };
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${key++}`} className="font-semibold text-[#0B0D0C]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${key++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function FormattedMessageContent({
  text,
  isAssistant
}: {
  text: string;
  isAssistant: boolean;
}) {
  if (!isAssistant) {
    return <div className="whitespace-pre-line text-xs font-normal leading-relaxed">{text}</div>;
  }

  const lines = text.split('\n');

  return (
    <div className="text-xs font-normal leading-relaxed space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();

        if (!line) {
          return <div key={idx} className="h-0.5" />;
        }

        if (line.startsWith('### ') || line.startsWith('## ')) {
          const heading = line.replace(/^#{2,3}\s+/, '');
          return (
            <div
              key={idx}
              className="font-mono-spec text-[10px] font-bold uppercase tracking-wider text-[#2B3821] pt-1 first:pt-0"
            >
              {renderInlineFormatting(heading)}
            </div>
          );
        }

        const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
        if (bulletMatch) {
          const marker = line.match(/^\d+\./)?.[0] || '•';
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-0.5">
              <span className="font-mono-spec text-[10px] text-[#3A4A2E] font-semibold shrink-0 mt-0.5">
                {marker}
              </span>
              <span className="flex-1">{renderInlineFormatting(bulletMatch[1])}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

export const AegisAIChatbot: React.FC<AegisAIChatbotProps> = ({
  onSelectProduct,
  onAddToCart,
  onOpenQuiz,
  defaultOpen = false
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [headerTransientExpression, setHeaderTransientExpression] = useState<
    'greeting' | 'happy' | null
  >(null);
  const [addedProductIds, setAddedProductIds] = useState<Record<string, boolean>>({});

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return [createWelcomeMessage()];
    } catch {
      return [createWelcomeMessage()];
    }
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const openDrawer = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 60);
  }, []);

  // Listen for Header trigger event and Alt+A keyboard shortcut
  useEffect(() => {
    const handleOpenEvent = () => openDrawer();
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('aegis:open-chat', handleOpenEvent);
    window.addEventListener('keydown', handleGlobalKey);
    return () => {
      window.removeEventListener('aegis:open-chat', handleOpenEvent);
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, [openDrawer]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }, [messages, isLoading, isOpen, prefersReducedMotion]);

  // Persist history in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {}
  }, [messages]);

  // Escape to close + focus input + brief greeting
  useEffect(() => {
    if (!isOpen) {
      setHeaderTransientExpression(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    setHeaderTransientExpression('greeting');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const greetingTimer = window.setTimeout(() => {
      setHeaderTransientExpression((prev) => (prev === 'greeting' ? null : prev));
    }, 1500);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
      window.clearTimeout(greetingTimer);
    };
  }, [isOpen, closeDrawer]);

  const handleSend = async (overrideText?: string, isRetry = false) => {
    const textToSend = (overrideText ?? inputText).trim();
    if (!textToSend || isLoading) return;

    if (!overrideText) {
      setInputText('');
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const historySnapshot = [...messages];

    if (!isRetry) {
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: textToSend,
        timestamp
      };
      setMessages((prev) => [...prev, userMessage]);
    }

    setIsLoading(true);

    try {
      const reply = await chatService.sendMessage(textToSend, historySnapshot);
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: reply.message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        recommendedProducts: reply.recommendedProducts,
        quickActions: reply.suggestedPrompts,
        groundingSources: reply.groundingSources
      };
      setMessages((prev) => [...prev, botMessage]);
      setHeaderTransientExpression('happy');
      window.setTimeout(() => {
        setHeaderTransientExpression((prev) => (prev === 'happy' ? null : prev));
      }, 1500);
    } catch {
      const errMessage: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'assistant',
        text: 'Could not reach the guide right now. Please tap retry or check your connection.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        error: true,
        retryPrompt: textToSend
      };
      setMessages((prev) => [...prev, errMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    const fresh = [createWelcomeMessage()];
    setMessages(fresh);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {}
  };

  const headerExpression: AegisAvatarExpression = isLoading
    ? 'thinking'
    : headerTransientExpression
      ? headerTransientExpression
      : isHeaderHovered || inputText.trim().length > 0
        ? 'hover'
        : 'idle';

  const chatContent = (
    <>
      {/* Launcher Pill Trigger pinned above page chrome with tight mobile/tablet right clearance */}
      {!isOpen && (
        <button
          ref={triggerRef}
          id="aegis-ai-open-btn"
          type="button"
          onClick={openDrawer}
          style={{
            position: 'fixed',
            zIndex: 9999
          }}
          className="fixed right-1.5 sm:right-2 lg:right-5 inline-flex items-center gap-2.5 pl-2 pr-4 sm:pr-4.5 py-2 min-h-[44px] lg:min-h-0 max-w-[calc(100vw-0.75rem)] bg-[#141915] hover:bg-[#1E271E] text-[#F7F5F0] border-2 border-[#A9BD96] ring-2 ring-[#9CAF88]/30 hover:ring-[#BBD1A6]/45 rounded-full shadow-[0_14px_34px_rgba(7,9,8,0.42)] transition-[background-color,box-shadow,border-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27351D] cursor-pointer"
          aria-label="Open AEGIS AI Skincare Guide (Alt+A)"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        >
          <span className="relative shrink-0">
            <AegisAIAvatar size={36} expression="idle" />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#68D391] border-2 border-[#141915]"
            />
          </span>
          <span className="flex flex-col text-left leading-tight">
            <span className="font-mono-spec text-[11px] font-bold tracking-[0.12em] text-[#FFFFFF]">
              AEGIS AI
            </span>
            <span className="font-sans text-[10.5px] font-medium text-[#D1E0C2]">
              Skincare Guide
            </span>
          </span>
        </button>
      )}

      {/* Floating Corner Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="aegis-chat-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              onClick={closeDrawer}
              aria-hidden="true"
              style={{ position: 'fixed', zIndex: 9998 }}
              className="fixed inset-0 bg-[#0B0D0C]/20 sm:bg-transparent"
            />

            <motion.aside
              key="aegis-chat-drawer"
              id="aegis-ai-chat-modal"
              role="dialog"
              aria-modal="true"
              aria-label="AEGIS AI Skincare Guide"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: DRAWER_EASE }}
              style={{
                position: 'fixed',
                bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
                zIndex: 10000
              }}
              className="fixed right-1.5 sm:right-2 lg:right-6 w-[calc(100vw-0.75rem)] sm:w-[calc(100vw-1rem)] max-w-[444px] lg:w-[444px] h-[580px] max-h-[calc(100dvh-48px)] lg:max-h-[84dvh] bg-[#F5F2EB] border-2 border-[#2F3E24]/85 rounded-xl shadow-[0_24px_64px_rgba(7,9,8,0.45)] flex flex-col overflow-hidden text-left"
            >
              {/* Modal Header */}
              <div
                onMouseEnter={() => setIsHeaderHovered(true)}
                onMouseLeave={() => setIsHeaderHovered(false)}
                className="px-4 py-3.5 bg-[#141915] text-[#FFFFFF] flex items-center justify-between gap-2 border-b-2 border-[#3E4C35] shrink-0"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="relative shrink-0">
                    <AegisAIAvatar size={38} expression={headerExpression} />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#68D391] border-2 border-[#141915]"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-serif-editorial text-[17px] font-semibold tracking-wide text-[#FFFFFF] block leading-tight">
                      AEGIS AI
                    </span>
                    <p className="text-[11px] font-sans font-medium text-[#CFE0BF] leading-snug mt-0.5 whitespace-normal break-words">
                      {isLoading ? 'Thinking...' : 'Skincare Guide · English, Hinglish & Hindi'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleClearChat}
                    className="p-2 text-[#EAE5D9] hover:text-[#FFFFFF] hover:bg-[#2B3821] rounded-[4px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7C8A6]"
                    title="Reset conversation"
                    aria-label="Clear chat history"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    id="aegis-ai-close-btn"
                    type="button"
                    onClick={closeDrawer}
                    className="p-2 text-[#EAE5D9] hover:text-[#FFFFFF] hover:bg-[#2B3821] rounded-[4px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7C8A6]"
                    title="Close guide (Esc)"
                    aria-label="Close AI guide drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Messages Area */}
              <div
                aria-live="polite"
                aria-relevant="additions"
                className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F2EEE4] text-xs leading-relaxed"
              >
                <div className="p-2.5 bg-[#FFFFFF] border border-[#7C7567] rounded-[4px] text-[10.5px] font-mono-spec text-[#191E1A] flex items-start gap-2 shadow-2xs">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#27351D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Cosmetic skincare guidance for concept demonstration—not medical advice or diagnosis.
                  </span>
                </div>

                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: DRAWER_EASE }}
                    className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'assistant' && (
                      <div className="shrink-0 mt-1">
                        <AegisAIAvatar size={26} expression="idle" />
                      </div>
                    )}

                    <div
                      className={`max-w-[86%] rounded-[6px] p-3 space-y-2.5 shadow-2xs ${
                        msg.sender === 'user'
                          ? 'bg-[#141915] text-[#FFFFFF] border border-[#2F3E24]'
                          : 'bg-[#FFFFFF] text-[#070908] border border-[#7C7567]'
                      }`}
                    >
                      <FormattedMessageContent
                        text={msg.text}
                        isAssistant={msg.sender === 'assistant'}
                      />

                      {msg.error && msg.retryPrompt && (
                        <button
                          type="button"
                          onClick={() => handleSend(msg.retryPrompt, true)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] border border-[#9E9788] rounded-[3px] text-[10px] font-mono-spec uppercase tracking-wider text-[#121413] cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry</span>
                        </button>
                      )}

                      {/* Harmonized Warm-Stone Recommended Product Cards */}
                      {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                        <div className="pt-2.5 border-t border-[#9E9788]/70 space-y-2">
                          <span className="text-[9px] font-mono-spec font-bold uppercase tracking-wider text-[#2B3821] block">
                            Matched Products
                          </span>
                          <div className="space-y-2">
                            {msg.recommendedProducts.map((product) => {
                              const isAdded = Boolean(addedProductIds[product.id]);
                              return (
                                <div
                                  key={product.id}
                                  className="bg-[#EAE5D9] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[3px] p-2.5 flex items-center gap-2.5 transition-colors"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      closeDrawer();
                                      onSelectProduct(product.id);
                                    }}
                                    className="w-12 h-12 shrink-0 rounded-[2px] overflow-hidden border border-[#9E9788] bg-[#F7F5F0] cursor-pointer"
                                    aria-label={`View ${product.name}`}
                                  >
                                    <AegisImage
                                      src={resolveProductImage(product.id, product.image)}
                                      alt={product.name}
                                      containerClassName="w-full h-full"
                                      className="w-full h-full object-cover"
                                    />
                                  </button>

                                  <div className="flex-1 min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        closeDrawer();
                                        onSelectProduct(product.id);
                                      }}
                                      className="text-left font-serif-editorial text-xs font-semibold text-[#0B0D0C] hover:text-[#2B3821] flex items-center gap-1 leading-tight cursor-pointer"
                                    >
                                      <span className="truncate">{product.name}</span>
                                      <ArrowUpRight className="w-3 h-3 shrink-0" />
                                    </button>
                                    <p className="text-[10px] font-mono-spec text-[#2D332E] tabular-nums mt-0.5">
                                      ₹{product.price.toLocaleString('en-IN')} · {product.size}
                                    </p>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAddToCart(product, 1);
                                      setAddedProductIds((prev) => ({ ...prev, [product.id]: true }));
                                      window.setTimeout(() => {
                                        setAddedProductIds((prev) => ({ ...prev, [product.id]: false }));
                                      }, 1400);
                                    }}
                                    className={`px-2.5 py-1.5 text-[10px] font-mono-spec rounded-[3px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
                                      isAdded
                                        ? 'bg-[#181A19] text-[#F7F5F0]'
                                        : 'bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0]'
                                    }`}
                                    aria-label={`Add ${product.name} to bag`}
                                  >
                                    {isAdded ? (
                                      <>
                                        <Check className="w-3 h-3 text-[#9CAF88]" />
                                        <span>Added</span>
                                      </>
                                    ) : (
                                      <>
                                        <ShoppingBag className="w-3 h-3" />
                                        <span>Add</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Clickable Search Grounding Sources (only shown when Google Search fired) */}
                      {msg.groundingSources && msg.groundingSources.length > 0 && (
                        <div className="pt-2 border-t border-[#9E9788]/60 space-y-1">
                          <span className="text-[9px] font-mono-spec font-semibold uppercase tracking-wider text-[#3A4A2E] block">
                            Sources
                          </span>
                          <div className="flex flex-col gap-1">
                            {msg.groundingSources.map((src) => (
                              <a
                                key={src.url}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-[#2B3821] hover:underline truncate"
                              >
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{src.title || src.url}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quick Action Prompts */}
                      {msg.quickActions && msg.quickActions.length > 0 && (
                        <div className="pt-2 border-t border-[#9E9788]/60 flex flex-wrap gap-1.5">
                          {msg.quickActions.map((action, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                const lower = action.toLowerCase();
                                if (
                                  lower.includes('skin analysis') ||
                                  lower.includes('skin analyst') ||
                                  lower.includes('quiz')
                                ) {
                                  closeDrawer();
                                  onOpenQuiz();
                                } else {
                                  handleSend(action);
                                }
                              }}
                              className="px-2.5 py-1 bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#2B3821] border border-[#9E9788] rounded-full text-[10px] font-mono-spec transition-colors text-left cursor-pointer"
                            >
                              {action}
                            </button>
                          ))}
                        </div>
                      )}

                      <div
                        className={`flex justify-end text-[9.5px] font-mono-spec ${
                          msg.sender === 'user' ? 'text-[#C8D0C6]' : 'text-[#3A403B]'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>

                    {msg.sender === 'user' && (
                      <div className="w-6 h-6 rounded-[2px] bg-[#181A19] text-[#F7F5F0] flex items-center justify-center shrink-0 mt-1">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    )}
                  </motion.div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2 text-[#2D332E] text-xs font-mono-spec" role="status">
                    <AegisAIAvatar size={24} expression="thinking" />
                    <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] px-3 py-1.5 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#3A4A2E] rounded-full animate-pulse" />
                      <span className="w-1.5 h-1.5 bg-[#3A4A2E] rounded-full animate-pulse [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 bg-[#3A4A2E] rounded-full animate-pulse [animation-delay:300ms]" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* English, Hinglish & हिंदी Starter Bar */}
              <div className="px-3 py-2 bg-[#EAE5D9] border-t border-[#9E9788] flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[10px] font-mono-spec shrink-0">
                <button
                  type="button"
                  onClick={() => handleSend('Why do pimples happen and how can I prevent them?')}
                  className="px-2 py-1 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] rounded-[2px] text-[#121413] shrink-0 cursor-pointer"
                >
                  Why pimples form
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('मेरी त्वचा बहुत ड्राई है, मुझे क्या ध्यान रखना चाहिए?')}
                  className="px-2 py-1 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] rounded-[2px] text-[#121413] shrink-0 cursor-pointer"
                >
                  ड्राई स्किन (हिंदी)
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Can I use Retinol with Salicylic Acid?')}
                  className="px-2 py-1 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] rounded-[2px] text-[#121413] shrink-0 cursor-pointer"
                >
                  Actives pairing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onOpenQuiz();
                  }}
                  className="px-2 py-1 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[2px] shrink-0 cursor-pointer"
                >
                  Skin Analysis
                </button>
              </div>

              {/* Composer */}
              <div className="p-3 bg-[#F7F5F0] border-t border-[#9E9788] flex items-end gap-2 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <textarea
                  ref={inputRef}
                  id="aegis-ai-input"
                  aria-label="Ask AEGIS AI in English, Hinglish, or Hindi"
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Ask in English, Hinglish, or हिंदी..."
                  className="flex-1 resize-none bg-white border border-[#6E685B] rounded-[4px] px-3 py-2 text-xs text-[#070908] placeholder:text-[#444A45] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#27351D] max-h-24"
                />
                <button
                  id="aegis-ai-send-btn"
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!inputText.trim() || isLoading}
                  className="p-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] disabled:opacity-40 text-[#F7F5F0] rounded-[3px] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E]"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(chatContent, document.body);
  }
  return chatContent;
};
