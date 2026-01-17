# Client Dashboard - CIH Bank

## 🎯 Overview

The Client Dashboard is a comprehensive React-based interface designed for CIH Bank clients, providing a modern, user-friendly platform for managing complaints, communications, and banking services. The dashboard maintains perfect visual consistency with the existing Agent Dashboard while offering client-specific functionality.

## 🎨 Design Features

### Visual Identity
- **CIH Bank Color Palette**: Navy blue (`#004990`), light blue gradients, green for resolved items, red/orange for alerts
- **Typography**: Clean, modern fonts with excellent readability
- **Components**: Rounded corners (16px), subtle shadows, glassmorphism effects
- **Responsive Design**: Mobile-first approach with desktop optimization

### Premium Mode Toggle
- Simple/Premium mode switch in the top-right corner
- Enhanced visual effects and animations in premium mode
- Consistent with Agent Dashboard design patterns

## 📋 Main Sections

### 1. Quick Actions Cards
Four prominent action cards for immediate access:

- **Ajouter une Réclamation** (Blue gradient)
  - Primary action for creating new complaints
  - Anti-spam protection (1-minute cooldown)
  - Integrated modal with form validation

- **Boîte de Réception** (Green gradient)
  - Displays agent responses to complaints
  - Unread message counter with notification badge
  - Attachment support (PDF, images)

- **Assistant IA** (Purple gradient)
  - AI-powered chatbot for instant help
  - Quick action buttons for common queries
  - Minimizable chat interface

- **Documents** (Red gradient)
  - Secure document management
  - Upload/download functionality
  - Version control and categorization

### 2. Statistics Dashboard
Real-time statistics cards showing:
- Total complaints count
- Active complaints (in progress)
- Resolved complaints
- Unread messages count

### 3. Tabbed Interface

#### Vue d'ensemble (Overview)
- Recent activity summary
- Quick access to latest complaints and messages
- Visual status indicators

#### Mes Réclamations (My Complaints)
- Comprehensive complaints table
- Advanced filtering system:
  - **État** (Status): En attente, En cours, Résolue, Refusée
  - **Catégorie** (Category): Carte bancaire, Virement, Documents, etc.
  - **Priorité** (Priority): Haute, Moyenne, Basse
  - **Search**: Full-text search by title/description
- Sortable columns with visual indicators
- Status badges with color coding
- Priority badges with appropriate colors

#### Boîte de Réception (Inbox)
- Agent responses to complaints
- Unread message indicators
- Attachment preview and download
- Timestamp and sender information
- Mark as read functionality

#### Historique (History)
- Only resolved and refused complaints
- Detailed resolution information
- Agent response history
- Date tracking and status changes

## 🤖 AI Assistant Features

### Chatbot Integration
- **Floating Action Button**: Always accessible in bottom-right corner
- **Smart Responses**: Context-aware AI responses for common queries
- **Quick Actions**: Pre-defined buttons for frequent questions
- **Minimizable Interface**: Can be minimized to save screen space
- **Real-time Typing Indicators**: Shows when AI is processing

### Common Query Support
- How to create a complaint
- Complaint tracking
- Card-related issues
- Document requests
- Transfer problems
- General banking assistance

## 🛡️ Anti-Spam Protection

### Smart Rate Limiting
- 1-minute cooldown between complaint submissions
- Visual warning modal for rapid submissions
- User-friendly error messages
- Prevents system abuse while maintaining usability

## 📱 Responsive Design

### Mobile Optimization
- Touch-friendly interface elements
- Swipe gestures for navigation
- Optimized card layouts for small screens
- Collapsible sidebar for mobile devices

### Desktop Enhancement
- Full-width dashboard layout
- Hover effects and animations
- Keyboard shortcuts support
- Multi-column layouts

## 🔧 Technical Implementation

### Component Structure
```
client/dashboard/
├── ClientDashboard.jsx          # Main dashboard component
├── components/
│   ├── ClientSidebar.jsx        # Client-specific navigation
│   ├── ClientTopNavbar.jsx      # Client header with branding
│   └── ChatbotAssistant.jsx     # AI assistant component
└── README.md                    # This documentation
```

### State Management
- React hooks for local state
- localStorage for user persistence
- Real-time data updates
- Optimistic UI updates

### Performance Features
- Lazy loading for components
- Debounced search inputs
- Efficient re-rendering
- Memory leak prevention

## 🎯 Future Enhancements

### Planned Features
1. **Document Management System**
   - Secure file upload/download
   - Version control
   - Agent-uploaded documents
   - Document categorization

2. **Advanced Chatbot**
   - Natural language processing
   - FAQ integration
   - Multi-language support
   - Voice input/output

3. **Notification System**
   - Real-time push notifications
   - Email integration
   - SMS alerts
   - Custom notification preferences

4. **Analytics Dashboard**
   - Complaint trends
   - Response time metrics
   - Satisfaction ratings
   - Personal statistics

## 🚀 Getting Started

### Prerequisites
- React 18+
- Tailwind CSS
- Lucide React icons
- Modern browser support

### Installation
```bash
# Navigate to the client dashboard directory
cd frontend/src/client/dashboard

# The dashboard is ready to use with the main application
```

### Usage
1. Access the dashboard via `/client/dashboard` route
2. Use the sidebar for navigation between sections
3. Click on action cards for quick access to features
4. Utilize the chatbot for instant assistance
5. Toggle premium mode for enhanced experience

## 🎨 Customization

### Theme Colors
The dashboard uses CIH Bank's official color palette:
- Primary: `#004990` (Navy Blue)
- Secondary: `#0066CC` (Light Blue)
- Success: `#10b981` (Green)
- Warning: `#f59e0b` (Yellow)
- Danger: `#ef4444` (Red)
- Purple: `#6d28d9` (Violet)

### Component Styling
All components use Tailwind CSS classes with consistent:
- Border radius: `rounded-2xl` (16px)
- Shadows: `shadow-lg` to `shadow-2xl`
- Transitions: `transition-all duration-300`
- Hover effects: `hover:scale-[1.02]`

## 📞 Support

For technical support or feature requests, please contact the development team or refer to the main project documentation.

---

**Note**: This dashboard is designed to be fully compatible with the existing CIH Bank system while providing an enhanced user experience for clients. All components follow the established design patterns and maintain visual consistency across the application. 