import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  X, 
  Minimize2, 
  Maximize2, 
  MessageCircle,
  HelpCircle,
  FileText,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import chatbotService from '../../../services/chatbotService.js';

const ChatbotAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: 'Bonjour ! Je suis votre assistant CIH Bank. Comment puis-je vous aider aujourd\'hui ?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chatbot opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, isMinimized]);

  // Quick action buttons for common queries
  const quickActions = [
    { text: 'Comment créer une réclamation ?', icon: <FileText className="w-4 h-4" /> },
    { text: 'Suivre ma réclamation', icon: <CheckCircle className="w-4 h-4" /> },
    { text: 'Problème de carte bancaire', icon: <AlertCircle className="w-4 h-4" /> },
    { text: 'Demande de document', icon: <HelpCircle className="w-4 h-4" /> }
  ];

  // Handle API response and error states
  const handleApiResponse = (apiResponse) => {
    if (apiResponse.success) {
      return {
        content: apiResponse.response,
        type: 'bot'
      };
    } else {
      return {
        content: apiResponse.response || 'Une erreur s\'est produite. Veuillez réessayer.',
        type: 'bot',
        isError: true
      };
    }
  };

  const handleSendMessage = async () => {
    console.log('handleSendMessage called with:', inputValue);
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);
    setIsOnline(false); // Assume offline until we get a response

    try {
      // Call the chatbot API
      const apiResponse = await chatbotService.askQuestion(inputValue);
      const botResponse = handleApiResponse(apiResponse);
      
      setIsOnline(true); // Back online
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        ...botResponse,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Error sending message:', error);
      setIsOnline(false); // Mark as offline on error
      // Add error message to chat
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        content: 'Une erreur s\'est produite lors de l\'envoi de votre message. Veuillez réessayer.',
        type: 'bot',
        isError: true,
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = async (action) => {
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: action,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    setIsOnline(false); // Assume offline until we get a response

    try {
      // Call the chatbot API
      const apiResponse = await chatbotService.askQuestion(action);
      const botResponse = handleApiResponse(apiResponse);
      
      setIsOnline(true); // Back online
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        ...botResponse,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Error sending quick action:', error);
      setIsOnline(false); // Mark as offline on error
      // Add error message to chat
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        content: 'Une erreur s\'est produite lors de l\'envoi de votre message. Veuillez réessayer.',
        type: 'bot',
        isError: true,
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleRetryMessage = async (messageContent) => {
    setIsTyping(true);
    setIsOnline(false); // Assume offline until we get a response
    
    try {
      // Call the chatbot API again
      const apiResponse = await chatbotService.askQuestion(messageContent);
      const botResponse = handleApiResponse(apiResponse);
      
      setIsOnline(true); // Back online
      // Replace the last error message with the new response
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessageIndex = newMessages.length - 1;
        
        if (lastMessageIndex >= 0 && newMessages[lastMessageIndex].isError) {
          newMessages[lastMessageIndex] = {
            id: Date.now(),
            ...botResponse,
            timestamp: new Date()
          };
        }
        
        return newMessages;
      });
    } catch (error) {
      console.error('Error retrying message:', error);
      setIsOnline(false); // Mark as offline on error
      // Keep the error message as is
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-[#004990] to-[#0066CC] text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 group"
        >
          <MessageCircle className="w-6 h-6" />
          <div className={`absolute -top-2 -right-2 w-4 h-4 rounded-full ${
            isOnline ? 'bg-green-500' : 'bg-red-500'
          } ${isOnline ? '' : 'animate-pulse'}`}></div>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 transition-all duration-300 ${
        isMinimized ? 'w-80 h-16' : 'w-96 h-[500px]'
      }`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-[#004990] to-[#0066CC] text-white p-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold">Assistant CIH Bank</h3>
              <p className={`text-xs ${isOnline ? 'text-green-100' : 'text-red-100'}`}>
                {isOnline ? 'En ligne' : 'Hors ligne'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

                 {!isMinimized && (
           <div className="flex flex-col h-[432px]">
             {/* Messages */}
             <div className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl ${
                        message.type === 'user'
                          ? 'bg-gradient-to-r from-[#004990] to-[#0066CC] text-white'
                          : message.isError
                          ? 'bg-red-50 border border-red-200 text-red-800'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      {message.isError && (
                        <div className="text-xs text-red-600 mt-1 flex items-center justify-between">
                          <span className="flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Erreur de communication
                          </span>
                          <button
                            onClick={() => handleRetryMessage(message.content)}
                            className="text-blue-600 hover:text-blue-800 underline text-xs"
                          >
                            Réessayer
                          </button>
                        </div>
                      )}
                      <p className={`text-xs mt-1 ${
                        message.isError ? 'text-red-500' : 'opacity-70'
                      }`}>
                        {message.timestamp.toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 p-3 rounded-2xl">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-xs text-gray-500">Assistant CIH réfléchit...</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-4 border-t border-gray-100">
              <p className="text-xs text-gray-600 mb-3">Actions rapides :</p>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickAction(action.text)}
                    className="flex items-center space-x-2 p-2 text-xs bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                  >
                    {action.icon}
                    <span className="truncate">{action.text}</span>
                  </button>
                ))}
              </div>
            </div>

                        {/* Input */}
            <div className="p-4 border-t border-gray-100 bg-white relative z-10">
              <div className="flex items-center space-x-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Tapez votre message..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent text-sm bg-white"
                  style={{ minHeight: '40px' }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim()}
                  className="p-2 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
           </div>
         )}
      </div>
    </div>
  );
};

export default ChatbotAssistant; 