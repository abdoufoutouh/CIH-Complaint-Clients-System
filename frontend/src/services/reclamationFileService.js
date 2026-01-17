import apiClient from './apiClient';

/**
 * Service pour gérer les fichiers des réclamations stockés dans MinIO
 */
class ReclamationFileService {
    
    /**
     * Génère une URL sécurisée pour télécharger une pièce jointe
     * @param {string} fileKey - Clé du fichier dans MinIO
     * @returns {Promise<string>} URL sécurisée valable 10 minutes
     */
    async getDownloadUrl(fileKey) {
        try {
            // Backend returns the presigned URL directly (string)
            const { data } = await apiClient.get(`/api/files/download/${encodeURIComponent(fileKey)}`, {
                responseType: 'text'
            });
            return typeof data === 'string' ? data : (data?.url || data?.downloadUrl);
        } catch (error) {
            console.error('Erreur lors de la génération de l\'URL de téléchargement:', error);
            throw error;
        }
    }

    /**
     * Télécharge un fichier depuis MinIO
     * @param {string} fileKey - Clé du fichier dans MinIO
     * @param {string} fileName - Nom du fichier à télécharger
     */
    async downloadFile(fileKey, fileName) {
        try {
            const downloadUrl = await this.getDownloadUrl(fileKey);
            
            // Créer un lien temporaire pour le téléchargement
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName || 'piece_jointe';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
            throw error;
        }
    }

    /**
     * Supprime un fichier depuis MinIO
     * @param {string} fileKey - Clé du fichier dans MinIO
     * @returns {Promise<string>} Message de confirmation
     */
    async deleteFile(fileKey) {
        try {
            const response = await apiClient.delete(`/reclamations/files/delete`, {
                params: { fileKey }
            });
            return response.data;
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            throw error;
        }
    }

    /**
     * Ouvre un fichier dans un nouvel onglet (pour les images, PDFs, etc.)
     * @param {string} fileKey - Clé du fichier dans MinIO
     */
    async openFile(fileKey) {
        try {
            const downloadUrl = await this.getDownloadUrl(fileKey);
            window.open(downloadUrl, '_blank');
        } catch (error) {
            console.error('Erreur lors de l\'ouverture du fichier:', error);
            throw error;
        }
    }

    /**
     * Vérifie si un fichier est une image
     * @param {string} fileName - Nom du fichier
     * @returns {boolean} True si c'est une image
     */
    isImageFile(fileName) {
        if (!fileName) return false;
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
        const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
        return imageExtensions.includes(extension);
    }

    /**
     * Vérifie si un fichier est un PDF
     * @param {string} fileName - Nom du fichier
     * @returns {boolean} True si c'est un PDF
     */
    isPdfFile(fileName) {
        if (!fileName) return false;
        return fileName.toLowerCase().endsWith('.pdf');
    }

    /**
     * Obtient l'icône appropriée pour le type de fichier
     * @param {string} fileName - Nom du fichier
     * @returns {string} Nom de l'icône
     */
    getFileIcon(fileName) {
        if (this.isImageFile(fileName)) return 'image';
        if (this.isPdfFile(fileName)) return 'picture_as_pdf';
        if (fileName?.toLowerCase().includes('.doc')) return 'description';
        if (fileName?.toLowerCase().includes('.xls')) return 'table_chart';
        return 'insert_drive_file';
    }
}

export default new ReclamationFileService();
