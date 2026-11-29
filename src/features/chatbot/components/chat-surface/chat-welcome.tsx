"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ChatAiDisclaimer from "@/features/chatbot/components/chat-ai-disclaimer";
import { useI18n } from "@/hooks/use-i18n";

export interface ChatFeatureCard {
  id: string;
  emoji: string;
  title: string;
  desc: string;
}

interface ChatWelcomeProps {
  greetingMessage: string;
  featureCards: ChatFeatureCard[];
}

const ChatWelcome = ({ greetingMessage, featureCards }: ChatWelcomeProps) => {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2">
        <div className="mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary">
          <span className="text-xs font-bold text-primary-foreground">AI</span>
        </div>
        <div className="max-w-[85%] rounded-lg rounded-tl-none border border-border bg-card p-3 text-sm text-foreground shadow-sm">
          <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {greetingMessage}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 px-1">
        {featureCards.map((feature) => (
          <div
            key={feature.id}
            className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5"
          >
            <span className="text-lg leading-none">{feature.emoji}</span>
            <div>
              <p className="text-xs font-medium text-foreground">
                {feature.title}
              </p>
              <p className="text-xs text-muted-foreground">{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <ChatAiDisclaimer variant="welcome">
        {t("chatWidget.disclaimer.default")}
      </ChatAiDisclaimer>
    </div>
  );
};

export default ChatWelcome;
