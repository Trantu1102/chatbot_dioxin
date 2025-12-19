
import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, RefreshCw, Eraser, MessageSquareMore, Activity } from 'lucide-react';
import { Message } from '../types';
import { sendMessageToWebhook } from '../services/webhookService';
import ChatMessage from './ChatMessage';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'bot',
      content: 'Chào bạn! Tôi là Trợ lý Thông tin Dioxin. Tôi có thể giúp bạn tra cứu về: \n\n1. Ảnh hưởng của Dioxin đến sức khỏe.\n2. Các khu vực điểm nóng ô nhiễm Dioxin.\n3. Chính sách hỗ trợ nạn nhân chất độc da cam.\n4. Các biện pháp khắc phục và tẩy độc môi trường.\n\nBạn muốn tìm hiểu về nội dung nào?',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const responseText = await sendMessageToWebhook(userMessage.content);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: responseText || "Hiện tại không có dữ liệu trả về cho câu hỏi này. Bạn có muốn đặt lại câu hỏi cụ thể hơn không?",
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      let errorMessageContent = '';
      
      if (error instanceof Error && error.message === 'CORS_OR_NETWORK_ERROR') {
        errorMessageContent = 'Lỗi kết nối hệ thống: Vui lòng kiểm tra lại thiết lập n8n Webhook của bạn (CORS/Headers).';
      } else {
        errorMessageContent = `Đã xảy ra lỗi: ${error instanceof Error ? error.message : 'Hệ thống tạm thời không phản hồi.'}`;
      }

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: errorMessageContent,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm('Bạn có muốn làm mới cuộc trò chuyện này không?')) {
      setMessages([
        {
          id: 'welcome-new',
          role: 'bot',
          content: 'Dữ liệu tra cứu đã được làm mới. Tôi có thể hỗ trợ gì thêm cho bạn về vấn đề Dioxin?',
          timestamp: new Date(),
        },
      ]);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-5xl mx-auto bg-white shadow-2xl md:my-4 md:h-[calc(100vh-2rem)] md:rounded-2xl overflow-hidden border border-emerald-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-emerald-50 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100">
            <Activity size={24} className={isLoading ? 'animate-pulse' : ''} />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">Hệ thống Thông tin Dioxin</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Cơ sở dữ liệu trực tuyến</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={clearChat}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Làm mới cuộc trò chuyện"
          >
            <Eraser size={20} />
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#f9fffb]">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex justify-start mb-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-400">
                <Loader2 size={18} className="animate-spin" />
              </div>
              <div className="px-4 py-3 bg-white border border-emerald-50 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                <span className="text-sm text-emerald-700 italic">Đang truy vấn cơ sở dữ liệu...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-white border-t border-emerald-50">
        <div className="relative flex items-end gap-2 max-w-4xl mx-auto">
          <div className="flex-1 relative group">
            <textarea
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Nhập câu hỏi về Dioxin (VD: Ảnh hưởng đến thai nhi...)"
              className="w-full bg-emerald-50/30 border border-emerald-100 rounded-2xl py-3 px-4 pr-12 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none text-sm min-h-[48px] max-h-32"
            />
            <div className="absolute right-3 bottom-2.5 flex items-center gap-2">
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className={`p-1.5 rounded-lg transition-all ${
                  !inputValue.trim() || isLoading
                    ? 'text-gray-300'
                    : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                }`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
        <div className="flex justify-center gap-4 mt-3">
            <span className="text-[10px] text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Dữ liệu tin cậy</span>
            <span className="text-[10px] text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Bảo mật thông tin</span>
        </div>
      </footer>
    </div>
  );
};

export default ChatInterface;
