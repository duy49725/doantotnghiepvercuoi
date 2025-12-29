import { User, Bot, ThumbsUp, ThumbsDown, ShoppingBag } from 'lucide-react';
import { format } from 'date-fns';
import type { ProductSuggestion } from '@/services/apimcp'; 

interface ChatMessageProps {
  message: {
    id: string;
    content: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    type?: 'text' | 'product' | 'suggestion';
  };
  suggestions?: ProductSuggestion[];
  onProductSelect?: (productName: string) => void;
}

export default function ChatMessage({ message, suggestions, onProductSelect }: ChatMessageProps) {
  const isBot = message.sender === 'bot';
  
  // Use provided suggestions or fallback
  const displaySuggestions = suggestions;

  const renderProductCards = () => {
    // Only show suggestions for bot messages that are marked as suggestion type
    if (message.type !== 'suggestion' || !isBot || displaySuggestions?.length === 0) {
      return null;
    }

    return (
      <div className="mt-3 ml-0">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          <p className="text-sm font-medium text-gray-700">Gợi ý sản phẩm cho bạn:</p>
        </div>
        <div className="grid gap-2">
          {displaySuggestions && displaySuggestions.map((product) => (
            <button
              key={product.id}
              onClick={() => onProductSelect?.(product.name)}
              className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl hover:border-purple-500 hover:shadow-sm transition-all text-left w-full group"
            >
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-12 h-12 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = `https://via.placeholder.com/80/6d28d9/ffffff?text=${product.name.charAt(0)}`;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-purple-500/10 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {product.name}
                </p>
                <p className="text-xs text-gray-500 truncate">{product.category}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-sm font-semibold text-purple-600">
                    {product.price}
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-3 h-3 ${
                            i < Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-gray-600">{product.rating}</span>
                  </div>
                </div>
              </div>
              
              <ShoppingBag className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
            </button>
          ))}
        </div>
        
        {displaySuggestions && displaySuggestions.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <button
              onClick={() => onProductSelect?.('xem tất cả sản phẩm')}
              className="text-sm text-purple-600 hover:text-purple-700 transition-colors w-full text-center py-1 flex items-center justify-center gap-1"
            >
              <span>Xem thêm sản phẩm khác</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`flex gap-3 ${isBot ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isBot ? 'bg-purple-100' : 'bg-blue-100'
      }`}>
        {isBot ? (
          <Bot className="w-4 h-4 text-purple-600" />
        ) : (
          <User className="w-4 h-4 text-blue-600" />
        )}
      </div>
      
      <div className={`flex flex-col ${isBot ? 'items-start' : 'items-end'} max-w-[70%]`}>
        <div className={`rounded-2xl px-4 py-2.5 ${
          isBot 
            ? 'bg-white border border-gray-200 rounded-tl-none shadow-sm' 
            : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-tr-none shadow-md'
        }`}>
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        
        {/* Render product cards if message is a suggestion */}
        {renderProductCards()}
        
        <div className="flex items-center gap-4 mt-1">
          <span className="text-xs text-gray-500">
            {format(new Date(message.timestamp), 'HH:mm')}
          </span>
          
          {isBot && message.type === 'text' && (
            <div className="flex items-center gap-1">
              <button 
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                onClick={() => console.log('Like message:', message.id)}
                aria-label="Thích câu trả lời"
              >
                <ThumbsUp className="w-3 h-3 text-gray-500 hover:text-green-500" />
              </button>
              <button 
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                onClick={() => console.log('Dislike message:', message.id)}
                aria-label="Không thích câu trả lời"
              >
                <ThumbsDown className="w-3 h-3 text-gray-500 hover:text-red-500" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}