import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  Paperclip,
  Mic,
  Smile,
  AlertCircle,
  MessageCircle
} from 'lucide-react';
import ChatMessage from './chatMessage'; 
import { chatAPI, type Message as APIMessage, type ProductSuggestion } from '../services/apimcp';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  type?: 'text' | 'product' | 'suggestion';
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Xin chào! Tôi là SANSHIN AI, trợ lý thông minh của bạn. Tôi có thể giúp gì cho bạn hôm nay?',
      sender: 'bot',
      timestamp: new Date(),
      type: 'text'
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [currentSuggestions, setCurrentSuggestions] = useState<ProductSuggestion[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quickReplies = [
    'Giới thiệu sản phẩm',
    'Hỗ trợ kỹ thuật',
    'Tư vấn mua hàng',
    'Câu hỏi thường gặp',
    'Liên hệ hỗ trợ',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    const isConnected = await chatAPI.checkHealth();
    setConnectionError(!isConnected);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Convert messages to API format
      const apiMessages: APIMessage[] = messages.map(msg => ({
        id: msg.id,
        content: msg.content,
        sender: msg.sender,
        timestamp: msg.timestamp,
        type: msg.type,
      }));

      // Send to AI backend
      const response = await chatAPI.sendMessage(apiMessages, inputValue);
      
      // Add AI response
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.message.content,
        sender: 'bot',
        timestamp: new Date(),
        type: response.suggestions && response.suggestions.length > 0 ? 'suggestion' : 'text'
      };

      // Update suggestions state if available
      if (response.suggestions && response.suggestions.length > 0) {
        setCurrentSuggestions(response.suggestions);
      }

      // Add bot message to chat
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
      
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      // Fallback response
      const fallbackResponse = getFallbackResponse(inputValue);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: fallbackResponse,
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
      setConnectionError(true);
      
      // Load fallback suggestions
      if (inputValue.toLowerCase().includes('sản phẩm') || inputValue.toLowerCase().includes('mua')) {
        setTimeout(() => {
          setCurrentSuggestions([
            {
              id: 1,
              name: 'iPhone 15 Pro Max',
              category: 'Điện thoại',
              price: '29.990.000đ',
              image: 'https://picsum.photos/80/80?random=1',
              rating: 4.8,
            },
            {
              id: 2,
              name: 'MacBook Air M2',
              category: 'Laptop',
              price: '32.990.000đ',
              image: 'https://picsum.photos/80/80?random=2',
              rating: 4.9,
            },
          ]);
        }, 500);
      }
    }
  };

  const getFallbackResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('chào') || lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Xin chào! Tôi là SANSHIN AI. Hiện tại backend đang gặp sự cố, nhưng tôi vẫn có thể trả lời một số câu hỏi cơ bản.';
    }
    
    if (lowerMessage.includes('sản phẩm') || lowerMessage.includes('mua')) {
      return 'Chúng tôi có nhiều sản phẩm công nghệ chất lượng cao. Bạn quan tâm đến điện thoại, laptop hay phụ kiện? Tôi sẽ gợi ý một số sản phẩm phổ biến.';
    }
    
    if (lowerMessage.includes('giá') || lowerMessage.includes('giảm giá')) {
      return 'Hiện đang có nhiều chương trình khuyến mãi hấp dẫn. Vui lòng kết nối backend để biết chi tiết chính xác nhất.';
    }
    
    if (lowerMessage.includes('cảm ơn') || lowerMessage.includes('thanks')) {
      return 'Không có gì! Nếu bạn có thêm câu hỏi, tôi luôn sẵn sàng hỗ trợ.';
    }
    
    return 'Cảm ơn câu hỏi của bạn! Để nhận được câu trả lời chi tiết từ AI, vui lòng đảm bảo backend Ollama đang chạy.';
  };

  const handleQuickReply = (reply: string) => {
    setInputValue(reply);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const handleProductSelect = async (productName: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content: `Tôi muốn biết thêm về ${productName}`,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, newMessage]);
    setIsTyping(true);
    
    try {
      const apiMessages: APIMessage[] = messages.map(msg => ({
        id: msg.id,
        content: msg.content,
        sender: msg.sender,
        timestamp: msg.timestamp,
        type: msg.type,
      }));

      const response = await chatAPI.sendMessage(apiMessages, `Thông tin ${productName}`);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.message.content,
        sender: 'bot',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
      
    } catch (error) {
      console.error('Error getting product info:', error);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `Sản phẩm ${productName} là sản phẩm chất lượng cao được nhiều người yêu thích. Bạn muốn xem chi tiết không?`,
        sender: 'bot',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
      setConnectionError(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Get last bot message to check if we should show suggestions
  const lastBotMessage = messages.filter(msg => msg.sender === 'bot').pop();

  return (
    <>
      {/* Chatbot Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center group"
        aria-label="Mở chatbot AI"
      >
        <MessageCircle className="w-6 h-6 text-white" />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping" />
        <span className="absolute -top-8 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          SANSHIN AI Assistant
        </span>
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[750px] h-[750px] bg-white rounded-2xl shadow-2xl flex flex-col animate-slide-up border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-purple-600" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">SANSHIN AI Assistant</h3>
                <p className="text-xs text-white/80">Powered by Ollama LLM</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Đóng chatbot"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Connection Error Banner */}
          {connectionError && (
            <div className="bg-amber-50 border-b border-amber-200 p-3">
              <p className="text-xs text-amber-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>Đang sử dụng chế độ dự phòng. Vui lòng khởi động backend để sử dụng AI đầy đủ.</span>
              </p>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
            <div className="space-y-4">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  suggestions={currentSuggestions}
                  onProductSelect={handleProductSelect}
                />
              ))}
              
              {isTyping && (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                  </div>
                  <span className="text-sm text-gray-500">SANSHIN AI đang suy nghĩ...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Quick Replies & Input Area */}
          <div className="p-4 border-t bg-white">
            {/* Quick Replies */}
            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-2">Câu hỏi nhanh:</p>
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleQuickReply(reply)}
                    className="px-3 py-1.5 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 text-sm rounded-full hover:from-purple-100 hover:to-blue-100 transition-colors border border-purple-200 hover:border-purple-300"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Paperclip className="w-5 h-5 text-gray-500" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Smile className="w-5 h-5 text-gray-500" />
              </button>
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Nhập câu hỏi của bạn..."
                  className="w-full px-4 py-3 pr-12 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-200 transition-all placeholder:text-gray-500"
                />
                <button 
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded"
                  aria-label="Ghi âm"
                >
                  <Mic className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md hover:shadow-lg"
                aria-label="Gửi tin nhắn"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            {/* Footer Note */}
            <p className="text-xs text-gray-500 text-center mt-3 flex items-center justify-center gap-1">
              <Bot className="w-3 h-3" />
              SANSHIN AI • Powered by Ollama LLM • Data secured
            </p>
          </div>
        </div>
      )}
    </>
  );
}