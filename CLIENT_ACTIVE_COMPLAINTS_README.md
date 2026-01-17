# Client Active Complaints Feature

## Overview
This feature implements a client-facing page that lists active complaints (EN_ATTENTE, EN_COURS) by consuming the existing backend API. The implementation follows the existing design patterns and reuses components from the agent module.

## Features Implemented

### 1. Backend API
- **Endpoint**: `GET /api/clients/{clientId}/reclamations/actives`
- **Service Method**: `getActiveReclamationsByClient(Long clientId)`
- **Repository Method**: `findActiveReclamationsByClientId(Long clientId)`
- **Filters**: Returns only EN_ATTENTE and EN_COURS statuses

### 2. Frontend Implementation

#### API Layer
- **File**: `frontend/src/services/api.js`
  - Axios instance with JWT authentication
  - Automatic 401 redirect to login
  - Base URL configuration

- **File**: `frontend/src/services/reclamationsClient.js`
  - `fetchActiveClientReclamations()` function
  - `getUserIdFromToken()` utility
  - Client-side pagination support

#### Components
- **File**: `frontend/src/components/complaints/ClientComplaintsTable.jsx`
  - Reuses agent table structure
  - Client-appropriate columns (Titre, Catégorie, Date, État, Priorité, Actions)
  - Same styling and UX as agent table
  - Read-only actions (View only)

- **File**: `frontend/src/pages/client/ActiveReclamations.jsx`
  - Main page component
  - Statistics cards (En attente, En cours, Total actives)
  - Search and filter functionality
  - Status tabs (Toutes, En attente, En cours)
  - Loading, error, and empty states
  - Reclamation details modal

#### Routing
- **Route**: `/client/reclamations/actives`
- **Protection**: ROLE_CLIENT only
- **Navigation**: Updated sidebar with "Mes Réclamations" link

## Data Structure

### Backend Response (Reclamation Model)
```json
{
  "id": 1,
  "tire": "Problème avec ma carte bancaire",
  "description": "Ma carte ne fonctionne plus depuis hier",
  "etat": "EN_COURS",
  "priorite": "HAUTE",
  "categorie": "CARTE_BANCAIRE",
  "date": "2024-01-15T10:30:00",
  "pieceJointe": "https://example.com/file.pdf",
  "lien": "https://example.com/link",
  "clientId": 123
}
```

### Frontend State
```javascript
{
  reclamations: [], // Array of reclamation objects
  loading: true,    // Loading state
  error: null,      // Error message
  searchTerm: '',   // Search filter
  categoryFilter: 'all', // Category filter
  statusFilter: 'all'    // Status filter
}
```

## UI/UX Features

### Statistics Cards
- **En attente**: Blue theme with Clock icon
- **En cours**: Yellow theme with AlertCircle icon  
- **Total actives**: CIH blue theme with FileText icon

### Filters
- **Search**: Title and description search
- **Category**: Dropdown with predefined categories
- **Status**: Dropdown + tab buttons for quick filtering

### Table Features
- **Sorting**: Click column headers to sort
- **Pagination**: Client-side pagination (10 items per page)
- **Responsive**: Mobile-friendly design
- **Badges**: Color-coded status and priority badges

### Modal
- **Details View**: Full reclamation information
- **Attachments**: Links to attached files
- **Read-only**: No edit capabilities for clients

## Security & Authentication

### JWT Token Handling
- Automatic token inclusion in API requests
- Token extraction from localStorage
- 401 error handling with redirect to login

### Route Protection
- Client role verification
- Automatic redirect for unauthorized users
- Protected route wrapper

## Error Handling

### Network Errors
- Loading states with spinners
- Error messages with retry buttons
- Graceful fallbacks

### Empty States
- "Aucune réclamation active pour le moment" message
- Consistent with agent table empty state

## Responsive Design

### Mobile Support
- Stacked layout on small screens
- Touch-friendly buttons
- Readable text sizes
- Proper spacing

### Desktop Experience
- Full table view
- Hover effects
- Keyboard navigation
- Efficient use of screen space

## Testing Scenarios

### Manual Testing Checklist
- [ ] Login as client user
- [ ] Navigate to "Mes Réclamations" in sidebar
- [ ] Verify only EN_ATTENTE and EN_COURS complaints shown
- [ ] Test search functionality
- [ ] Test category filter
- [ ] Test status tabs
- [ ] Test pagination
- [ ] Test sorting
- [ ] Test view details modal
- [ ] Test responsive design
- [ ] Test error states
- [ ] Test empty state
- [ ] Verify agent page not affected

### Error Testing
- [ ] Network failure handling
- [ ] Invalid token handling
- [ ] 401 unauthorized handling
- [ ] Empty response handling

## File Structure

```
frontend/src/
├── services/
│   ├── api.js                    # HTTP client configuration
│   └── reclamationsClient.js     # Client reclamations API
├── components/complaints/
│   └── ClientComplaintsTable.jsx # Reusable table component
├── pages/client/
│   └── ActiveReclamations.jsx    # Main page component
└── client/dashboard/components/
    └── ClientSidebar.jsx         # Updated navigation

backend/src/main/java/
├── controllers/
│   └── ClientController.java     # Added active reclamations endpoint
├── service/
│   └── ReclamationServiceImpl.java # getActiveReclamationsByClient method
└── repository/
    └── ReclamationRepo.java      # findActiveReclamationsByClientId method
```

## Environment Configuration

### Frontend
```javascript
// .env
VITE_API_URL=http://localhost:8080
```

### Backend
- No additional configuration required
- Uses existing database schema
- Existing security configuration

## Performance Considerations

### Frontend
- Client-side pagination for small datasets
- Efficient filtering and sorting
- Minimal re-renders with React hooks
- Lazy loading of components

### Backend
- Optimized database queries with JOIN FETCH
- Indexed queries on client_id and etat
- Efficient filtering at database level

## Future Enhancements

### Potential Improvements
- Server-side pagination for large datasets
- Real-time updates with WebSocket
- Export functionality
- Advanced filtering options
- Bulk actions
- Email notifications
- Mobile app integration

### Technical Debt
- Consider extracting badge components to shared library
- Add unit tests for components
- Add integration tests for API
- Implement proper error boundaries
- Add loading skeletons
- Optimize bundle size

## Deployment Notes

### Frontend
- Build with `npm run build`
- Deploy to static hosting
- Configure environment variables

### Backend
- No database migrations required
- Existing security configuration
- Standard Spring Boot deployment

## Support & Maintenance

### Monitoring
- API response times
- Error rates
- User engagement metrics
- Performance metrics

### Troubleshooting
- Check browser console for errors
- Verify JWT token validity
- Check network connectivity
- Validate API responses
- Review server logs
