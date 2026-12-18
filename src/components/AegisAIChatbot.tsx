import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../types';
import { chatService, ChatMessage } from '../services/chatService';
import { AegisAIAvatar, AegisAvatarExpression } from './AegisAIAvatar';
import { ProductPackagingView } from './ProductPackagingView';
import {
  X,
  Send,
  RotateCcw,
  ShoppingBag,
  User,
  ShieldAlert,
  Check,
  ArrowUpRight
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface AegisAIChatbotProps {
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onOpenQuiz: () => void;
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
        <strong key={`b-${key++}`} className="font-semibold text-[#1A1C1B]">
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
  isAssistant,
  isStreaming
}: {
  text: string;
  isAssistant: boolean;
  isStreaming: boolean;
}) {
  if (!isAssistant) {
    return <div className="whitespace-pre-line text-xs font-normal leading-relaxed">{text}</div>;
  }

  const cleaned = text.replace(/<<<AEGIS_META:[\s\S]*$/g, '').trimEnd();
  const lines = cleaned.split('\n');

  return (
    <div className="text-xs font-normal leading-relaxed space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        const isLast = idx === lines.length - 1;

        if (!line) {
          return <div key={idx} className="h-0.5" />;
        }

        if (line.startsWith('### ') || line.startsWith('## ')) {
          const heading = line.replace(/^#{2,3}\s+/, '');
          return (
            <div
              key={idx}
              className="font-mono-spec text-[10px] font-bold uppercase tracking-wider text-[#526442] pt-1 first:pt-0"
            >
              {renderInlineFormatting(heading)}
              {isStreaming && isLast && (
                <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#3A4A2E] rounded-[1px]" />
              )}
            </div>
          );
        }

        const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
        if (bulletMatch) {
          const marker = line.match(/^\d+\./)?.[0] || '•';
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-0.5">
              <span className="font-mono-spec text-[10px] text-[#526442] font-semibold shrink-0 mt-0.5">
                {marker}
              </span>
              <span className="flex-1">
                {renderInlineFormatting(bulletMatch[1])}
                {isStreaming && isLast && (
                  <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#3A4A2E] rounded-[1px]" />
                )}
              </span>
            </div>
          );
        }

        return (
          <p key={idx}>
            {renderInlineFormatting(line)}
            {isStreaming && isLast && (
              <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#3A4A2E] rounded-[1px]" />
            )}
          </p>
        );
      })}
      {isStreaming && lines.length === 0 && (
        <span className="inline-block w-1.5 h-3.5 align-middle bg-[#3A4A2E] rounded-[1px]" />
      )}
    </div>
  );
}

export const AegisAIChatbot: React.FC<AegisAIChatbotProps> = ({
  onSelectProduct,
  onAddToCart,
  onOpenQuiz
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [isLauncherHovered, setIsLauncherHovered] = useState(false);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [headerTransientExpression, setHeaderTransientExpression] = useState<'greeting' | 'happy' | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<Record<string, boolean>>({});

  // Initial welcome message
  const initialMessages: ChatMessage[] = [
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: "Hi. I'm AEGIS AI. I can help you understand your skin, build a simple routine, or find the right AEGIS MEN products.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickActions: [
        'Build my routine',
        'How do I find my skin type?',
        'Dark circles & puffy eyes',
        'I have acne',
        'My skin is dry',
        'Order of Vitamin C & Retinol'
      ]
    }
  ];

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem('aegis_ai_chat_history');
      return saved ? JSON.parse(saved) : initialMessages;
    } catch {
      return initialMessages;
    }
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Persist session messages
  useEffect(() => {
    try {
      sessionStorage.setItem('aegis_ai_chat_history', JSON.stringify(messages));
    } catch {}
  }, [messages]);

  // Focus input, support Escape to close, and play brief greeting expression when opened
  useEffect(() => {
    if (!isOpen) {
      setHeaderTransientExpression(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    setHeaderTransientExpression('greeting');
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 150);
    const greetingTimer = setTimeout(() => {
      setHeaderTransientExpression((prev) => (prev === 'greeting' ? null : prev));
    }, 1600);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
      clearTimeout(greetingTimer);
    };
  }, [isOpen]);

  const handleSend = async (overrideText?: string) => {
    const textToSend = overrideText || inputText.trim();
    if (!textToSend || isTyping || streamingMessageId) return;

    if (!overrideText) {
      setInputText('');
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const historySnapshot = [...messages];
    const botId = `bot-${Date.now() + 1}`;

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    // Deliberate derma-consultant thinking pacing (2.4 seconds) for intelligent, thoughtful responses
    await new Promise((r) => setTimeout(r, 2400));

    let hasFirstToken = false;

    try {
      await chatService.sendMessageStream(textToSend, historySnapshot, {
        onToken: (chunk) => {
          if (!hasFirstToken) {
            hasFirstToken = true;
            setIsTyping(false);
            setStreamingMessageId(botId);
            setMessages((prev) => [
              ...prev,
              {
                id: botId,
                sender: 'assistant',
                text: chunk,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, text: m.text + chunk } : m))
            );
          }
        },
        onDone: ({ recommendedProducts, suggestedPrompts }) => {
          setStreamingMessageId(null);
          setIsTyping(false);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botId
                ? {
                    ...m,
                    recommendedProducts,
                    quickActions: suggestedPrompts
                  }
                : m
            )
          );
          setHeaderTransientExpression('happy');
          setTimeout(() => {
            setHeaderTransientExpression((prev) => (prev === 'happy' ? null : prev));
          }, 1800);
        }
      });
    } catch {
      setStreamingMessageId(null);
      setIsTyping(false);
      const safeFallbackText =
        "Here is our baseline 3-step AEGIS MEN protocol to get started right away:\n\n" +
        "• **01 Purify**: Wash for 30 seconds with lukewarm water using AEGIS PURIFY.\n" +
        "• **02 Clear**: Apply AEGIS CLEAR serum on damp skin to balance oil and pores.\n" +
        "• **03 Shield Matte SPF 50**: Lock in invisible matte UV protection with zero white marks.";
      const errorMessage: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'assistant',
        text: safeFallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickActions: ['Build my routine', 'I have acne & oily skin', 'Open Skin Analysis']
      };
      setMessages((prev) => {
        if (hasFirstToken) {
          return prev.map((m) => (m.id === botId ? errorMessage : m));
        }
        return [...prev, errorMessage];
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages(initialMessages);
    try {
      sessionStorage.removeItem('aegis_ai_chat_history');
    } catch {}
  };

  const isStreaming = Boolean(streamingMessageId);

  const headerExpression: AegisAvatarExpression = isStreaming
    ? 'streaming'
    : isTyping
      ? 'thinking'
      : headerTransientExpression
        ? headerTransientExpression
        : isHeaderHovered || inputText.trim().length > 0
          ? 'hover'
          : 'idle';

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center">
        {!isOpen && (
          <button
            id="aegis-ai-open-btn"
            onClick={() => {
              setIsLauncherHovered(false);
              setIsOpen(true);
            }}
            onMouseEnter={() => setIsLauncherHovered(true)}
            onMouseLeave={() => setIsLauncherHovered(false)}
            onFocus={() => setIsLauncherHovered(true)}
            onBlur={() => setIsLauncherHovered(false)}
            className="group flex items-center gap-3 pl-2.5 pr-4 py-2.5 bg-[#181A19] hover:bg-[#202421] text-[#F7F5F0] rounded-full shadow-[0_14px_30px_-6px_rgba(18,20,19,0.55),0_0_0_1px_rgba(140,155,134,0.45)] border border-[#8C9B86]/70 hover:border-[#9CAF88] transition-all hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C9B86] cursor-pointer"
            aria-label="Open AEGIS AI Skincare Guide"
          >
            <AegisAIAvatar
              size={34}
              expression={isLauncherHovered ? 'hover' : 'idle'}
            />
            <span className="block text-left">
              <span className="block text-xs font-mono-spec tracking-wider font-semibold uppercase text-[#F7F5F0]">
                AEGIS AI
              </span>
              <span className="block text-[9.5px] text-[#D6D1C6] font-mono-spec">
                Skincare Guide
              </span>
            </span>
          </button>
        )}
      </div>

      {/* Chat Window Container */}
      {isOpen && (
        <div
          id="aegis-ai-chat-modal"
          role="dialog"
          aria-modal="true"
          aria-label="AEGIS AI Skincare Guide"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-32px)] sm:w-[420px] h-[560px] max-h-[82dvh] bg-[#F7F5F0] border border-[#9E9788] rounded-lg shadow-2xl flex flex-col overflow-hidden text-left"
        >
          {/* Header */}
          <div
            onMouseEnter={() => setIsHeaderHovered(true)}
            onMouseLeave={() => setIsHeaderHovered(false)}
            className="px-4 py-3.5 bg-[#181A19] text-[#F7F5F0] flex items-center justify-between border-b border-[#3E453D]"
          >
            <div className="flex items-center gap-3">
              <AegisAIAvatar size={36} expression={headerExpression} />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-serif-editorial text-sm font-semibold tracking-wide text-[#FAF9F7]">
                    AEGIS AI
                  </span>
                </div>
                <p className="text-[10px] font-mono-spec text-[#A7B69F] tracking-wider">
                  {isStreaming
                    ? 'Writing clinical protocol...'
                    : isTyping
                      ? 'Diagnosing root cause...'
                      : 'Your skincare guide.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="p-1.5 text-[#A7B69F] hover:text-[#FAF9F7] rounded transition-colors cursor-pointer"
                title="Reset conversation"
                aria-label="Clear chat"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                id="aegis-ai-close-btn"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-[#A7B69F] hover:text-[#FAF9F7] rounded transition-colors cursor-pointer"
                title="Close chat"
                aria-label="Close chat window"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#FAF9F7] text-xs leading-relaxed">
            {/* Clinical Notice Tag */}
            <div className="p-2.5 bg-[#F2EFE9] border border-[#9E9788] rounded-[4px] text-[10px] font-mono-spec text-[#383E39] flex items-start gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-[#3A4A2E] shrink-0 mt-0.5" />
              <span>
                Educational guide based on AEGIS formulas. Not medical advice. For clinical skin conditions, consult a certified dermatologist.
              </span>
            </div>

            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 360, damping: 28 }
                }
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="shrink-0 mt-1">
                    <AegisAIAvatar
                      size={24}
                      expression={msg.id === streamingMessageId ? 'streaming' : 'idle'}
                    />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-[6px] p-3 space-y-2.5 ${
                    msg.sender === 'user'
                      ? 'bg-[#1A1C1B] text-[#FAF9F7] rounded-br-none'
                      : 'bg-[#F2EFE9] text-[#1A1C1B] border border-[#9E9788] rounded-bl-none shadow-2xs'
                  }`}
                >
                  <FormattedMessageContent
                    text={msg.text}
                    isAssistant={msg.sender === 'assistant'}
                    isStreaming={msg.id === streamingMessageId}
                  />

                  {/* Recommended Products Card Grid */}
                  {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                    <div className="pt-2.5 border-t border-[#9E9788]/70 space-y-2">
                      <span className="text-[9px] font-mono-spec font-bold uppercase tracking-wider text-[#3A4A2E] block">
                        RECOMMENDED FORMULATIONS
                      </span>
                      <div className="space-y-2">
                        {msg.recommendedProducts.map((product) => {
                          const keyActive = product.keyActives?.[0]
                              ? `${product.keyActives[0].concentration} ${product.keyActives[0].name}`
                              : product.formulaSpec;
                          const isAdded = Boolean(addedProductIds[product.id]);

                          return (
                            <div
                              key={product.id}
                              onClick={() => onSelectProduct(product.id)}
                              className="group/rec bg-[#FAF9F7] hover:bg-white border border-[#9E9788] hover:border-[#3A4A2E] rounded-[4px] p-2.5 flex items-center gap-3 text-left transition-all cursor-pointer shadow-2xs"
                            >
                              <div className="w-13 h-13 shrink-0 rounded-[3px] overflow-hidden border border-[#9E9788]">
                                <ProductPackagingView product={product} size="xs" />
                              </div>
                              <div className="flex-1 min-w-0 space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[8.5px] font-mono-spec text-[#383E39] uppercase tracking-wider">
                                      {product.stepNumber}
                                    </span>
                                  </div>
                                  <h4 className="font-semibold text-xs text-[#1A1C1B] group-hover/rec:text-[#3A4A2E] transition-colors truncate flex items-center gap-1">
                                    <span className="truncate">{product.name}</span>
                                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-75 group-hover/rec:opacity-100" />
                                  </h4>
                                  <p className="text-[9.5px] font-mono-spec text-[#3A4A2E] truncate">
                                    {keyActive}
                                  </p>
                                  <div className="flex items-center gap-2 pt-0.5">
                                    <span className="text-[11px] font-mono-spec font-semibold text-[#1A1C1B]">
                                      ₹{product.price.toLocaleString('en-IN')}
                                    </span>
                                    <span className="text-[9px] font-mono-spec text-[#383E39] underline decoration-[#3A4A2E]/60 group-hover/rec:text-[#3A4A2E]">
                                      View details
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onAddToCart(product, 1);
                                      setAddedProductIds((prev) => ({ ...prev, [product.id]: true }));
                                      setTimeout(() => {
                                        setAddedProductIds((prev) => ({ ...prev, [product.id]: false }));
                                      }, 1400);
                                    }}
                                    className={`px-2.5 py-1.5 text-[10px] font-mono-spec rounded-[3px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors shadow-xs ${
                                      isAdded
                                        ? 'bg-[#1A1C1B] text-[#E4EAE3]'
                                        : 'bg-[#3A4A2E] hover:bg-[#2B3821] text-[#FAF9F7]'
                                    }`}
                                    title="Add to Bag"
                                  >
                                    {isAdded ? (
                                      <>
                                        <Check className="w-3 h-3 text-[#A7B69F]" />
                                        <span>Added</span>
                                      </>
                                    ) : (
                                      <>
                                        <ShoppingBag className="w-3 h-3" />
                                        <span>Add to Bag</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Quick Action Suggestion Chips */}
                    {msg.quickActions && msg.quickActions.length > 0 && (
                      <div className="pt-2 border-t border-[#9E9788]/70 flex flex-wrap gap-1.5">
                        {msg.quickActions.map((action, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              const lower = action.toLowerCase();
                              if (
                                lower.includes('quiz') ||
                                lower.includes('skin analyst') ||
                                lower.includes('skin analysis')
                              ) {
                                setIsOpen(false);
                                onOpenQuiz();
                              } else {
                                handleSend(action);
                              }
                            }}
                            className="px-2 py-1 bg-[#FAF9F7] hover:bg-[#F2EFE9] text-[#3A4A2E] border border-[#9E9788] rounded-full text-[10px] font-mono-spec tracking-tight transition-colors text-left cursor-pointer"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-end text-[8.5px] font-mono-spec text-[#383E39]">
                      {msg.timestamp}
                    </div>
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-6 h-6 rounded-full bg-[#1A1C1B] text-[#FAF9F7] flex items-center justify-center shrink-0 mt-1">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </motion.div>
              ))}

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 360, damping: 28 }
                }
                className="flex items-center gap-2 text-[#383E39] text-xs font-mono-spec"
              >
                <AegisAIAvatar size={24} expression="thinking" />
                <div className="bg-[#F2EFE9] border border-[#9E9788] rounded-full px-3 py-1.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#3A4A2E] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#3A4A2E] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#3A4A2E] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Starter Chips (Above Input) */}
          <div className="px-3 py-2 bg-[#F2EFE9] border-t border-[#9E9788] flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[10px] font-mono-spec">
            <span className="text-[#4A504B] font-semibold text-[9px] uppercase tracking-wider shrink-0">Ask:</span>
            <button
              type="button"
              onClick={() => handleSend('Build my routine')}
              className="px-2 py-0.5 bg-[#FAF9F7] hover:bg-[#EAE5D9] border border-[#9E9788] rounded text-[#1A1C1B] shrink-0 cursor-pointer"
            >
              Build Routine
            </button>
            <button
              type="button"
              onClick={() => handleSend('I have acne & oily skin')}
              className="px-2 py-0.5 bg-[#FAF9F7] hover:bg-[#EAE5D9] border border-[#9E9788] rounded text-[#1A1C1B] shrink-0 cursor-pointer"
            >
              Acne / Oil
            </button>
            <button
              type="button"
              onClick={() => handleSend('My skin is dry after shaving')}
              className="px-2 py-0.5 bg-[#FAF9F7] hover:bg-[#EAE5D9] border border-[#9E9788] rounded text-[#1A1C1B] shrink-0 cursor-pointer"
            >
              Razor Burn
            </button>
            <button
              type="button"
              onClick={() => handleSend('Tell me about sunscreen')}
              className="px-2 py-0.5 bg-[#FAF9F7] hover:bg-[#EAE5D9] border border-[#9E9788] rounded text-[#1A1C1B] shrink-0 cursor-pointer"
            >
              SPF 50
            </button>
          </div>

          {/* Message Input Box */}
          <div className="p-3 bg-[#FAF9F7] border-t border-[#9E9788] flex items-end gap-2">
            <textarea
              ref={inputRef}
              id="aegis-ai-input"
              aria-label="Ask AEGIS AI a skincare question"
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about skin concerns, ingredients, or routine..."
              className="flex-1 resize-none bg-white border border-[#9E9788] rounded-[4px] px-3 py-2 text-xs text-[#1A1C1B] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E] max-h-24"
            />
            <button
              id="aegis-ai-send-btn"
              onClick={() => handleSend()}
              disabled={!inputText.trim() || isTyping || isStreaming}
              className="p-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] disabled:opacity-40 disabled:hover:bg-[#3A4A2E] text-[#FAF9F7] rounded-[4px] transition-colors shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
