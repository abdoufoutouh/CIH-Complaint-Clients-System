/**
 * Utility functions for handling profile image URLs
 */

/**
 * Resolves a profile image URL to a full URL that can be used in img src
 * @param {string} imageUrl - The image URL from the backend
 * @param {string} userType - The type of user (admin, agent, client)
 * @returns {string|null} - The resolved image URL or null if no image
 */
export const resolveProfileImageUrl = (imageUrl, userType = 'client') => {
  if (!imageUrl || imageUrl === 'null' || imageUrl === 'undefined') {
    return null;
  }

  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }

  // If it starts with /uploads/, it's a relative path
  if (imageUrl.startsWith('/uploads/')) {
    return `http://localhost:8080${imageUrl}`;
  }

  // Default fallback for different user types
  const baseUrl = 'http://localhost:8080';
  switch (userType) {
    case 'admin':
      return `${baseUrl}/uploads/profile-images/admins/${imageUrl}`;
    case 'agent':
      return `${baseUrl}/uploads/agent-profile-images/${imageUrl}`;
    case 'client':
    default:
      return `${baseUrl}/uploads/profile-images/clients/${imageUrl}`;
  }
};

/**
 * Gets a fallback avatar with initials when no profile image is available
 * @param {string} prenom - First name
 * @param {string} nom - Last name
 * @returns {string} - Initials for the avatar
 */
export const getInitials = (prenom, nom) => {
  const first = (prenom || '').trim();
  const last = (nom || '').trim();
  const a = first.length > 0 ? first[0] : '';
  const b = last.length > 0 ? last[0] : '';
  const result = `${a}${b}`.toUpperCase();
  return result || '?';
};

/**
 * Gets the appropriate background color class for different user types
 * @param {string} userType - The type of user (admin, agent, client)
 * @returns {string} - Tailwind CSS classes for background
 */
export const getAvatarBackgroundClass = (userType) => {
  switch (userType) {
    case 'admin':
    case 'agent':
      return 'bg-gradient-to-r from-[#004990] to-[#0066CC]';
    case 'client':
    default:
      return 'bg-gray-300';
  }
}; 