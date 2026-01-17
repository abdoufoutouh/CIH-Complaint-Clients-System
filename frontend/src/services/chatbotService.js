import api from './api.js';

/**
 * Chatbot service for communicating with the backend chatbot API
 */
class ChatbotService {
  /**
   * Send a question to the chatbot and get a response
   * @param {string} question - The user's question
   * @returns {Promise<Object>} - Response object with { response, success, error }
   */
  async askQuestion(question) {
    try {
      const response = await api.post('/api/chatbot/ask', {
        question: question
      });
      
      return {
        response: response.data.response,
        success: response.data.success,
        error: response.data.error
      };
    } catch (error) {
      console.error('Chatbot API error:', error);
      
      // Handle different types of errors
      if (error.response) {
        // Server responded with error status
        return {
          response: 'Désolé, je rencontre des difficultés techniques. Veuillez réessayer plus tard.',
          success: false,
          error: error.response.data?.message || 'Erreur serveur'
        };
      } else if (error.request) {
        // Network error
        return {
          response: 'Impossible de contacter le serveur. Vérifiez votre connexion internet.',
          success: false,
          error: 'Erreur réseau'
        };
      } else {
        // Other errors
        return {
          response: 'Une erreur inattendue s\'est produite. Veuillez réessayer.',
          success: false,
          error: error.message || 'Erreur inconnue'
        };
      }
    }
  }
}

export default new ChatbotService();
