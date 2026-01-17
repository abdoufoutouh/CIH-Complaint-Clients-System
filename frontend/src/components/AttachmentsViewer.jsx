import React, { useState } from 'react';
import reclamationFileService from '../services/reclamationFileService';

/**
 * Composant pour afficher et gérer les pièces jointes des réclamations
 */
const AttachmentsViewer = ({ attachments, onDelete, readOnly = false }) => {
    const [loading, setLoading] = useState({});

    if (!attachments || attachments.length === 0) {
        return (
            <div className="text-gray-500 text-sm italic">
                Aucune pièce jointe
            </div>
        );
    }

    const handleDownload = async (fileKey, fileName) => {
        setLoading({ ...loading, [fileKey]: true });
        try {
            await reclamationFileService.downloadFile(fileKey, fileName);
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
            alert('Erreur lors du téléchargement du fichier');
        } finally {
            setLoading({ ...loading, [fileKey]: false });
        }
    };

    const handleOpen = async (fileKey) => {
        setLoading({ ...loading, [fileKey]: true });
        try {
            await reclamationFileService.openFile(fileKey);
        } catch (error) {
            console.error('Erreur lors de l\'ouverture:', error);
            alert('Erreur lors de l\'ouverture du fichier');
        } finally {
            setLoading({ ...loading, [fileKey]: false });
        }
    };

    const handleDelete = async (fileKey) => {
        if (!onDelete) return;
        
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette pièce jointe ?')) {
            setLoading({ ...loading, [fileKey]: true });
            try {
                await reclamationFileService.deleteFile(fileKey);
                onDelete(fileKey);
            } catch (error) {
                console.error('Erreur lors de la suppression:', error);
                alert('Erreur lors de la suppression du fichier');
            } finally {
                setLoading({ ...loading, [fileKey]: false });
            }
        }
    };

    const getFileName = (fileKey) => {
        // Extraire le nom du fichier depuis la clé MinIO
        // Format: "reclamations/2025/08/09/uuid_filename.pdf"
        const parts = fileKey.split('/');
        const fullFileName = parts[parts.length - 1];
        // Enlever le UUID au début
        const fileName = fullFileName.substring(fullFileName.indexOf('_') + 1);
        return fileName || 'Fichier inconnu';
    };

    return (
        <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Pièces jointes ({attachments.length})</h4>
            <div className="grid gap-3">
                {attachments.map((attachment, index) => {
                    const fileName = getFileName(attachment);
                    const fileIcon = reclamationFileService.getFileIcon(fileName);
                    const isImage = reclamationFileService.isImageFile(fileName);
                    const isPdf = reclamationFileService.isPdfFile(fileName);
                    
                    return (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                            <div className="flex items-center space-x-3 flex-1">
                                <span className="material-icons text-gray-600">
                                    {fileIcon}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {fileName}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {attachment}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                                {isImage && (
                                    <button
                                        onClick={() => handleOpen(attachment)}
                                        disabled={loading[attachment]}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                        title="Aperçu"
                                    >
                                        <span className="material-icons text-sm">
                                            visibility
                                        </span>
                                    </button>
                                )}
                                
                                <button
                                    onClick={() => handleOpen(attachment)}
                                    disabled={loading[attachment]}
                                    className="p-2 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                                    title="Ouvrir"
                                >
                                    <span className="material-icons text-sm">
                                        open_in_new
                                    </span>
                                </button>
                                
                                <button
                                    onClick={() => handleDownload(attachment, fileName)}
                                    disabled={loading[attachment]}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                    title="Télécharger"
                                >
                                    {loading[attachment] ? (
                                        <span className="material-icons text-sm animate-spin">
                                            refresh
                                        </span>
                                    ) : (
                                        <span className="material-icons text-sm">
                                            download
                                        </span>
                                    )}
                                </button>
                                
                                {!readOnly && onDelete && (
                                    <button
                                        onClick={() => handleDelete(attachment)}
                                        disabled={loading[attachment]}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                        title="Supprimer"
                                    >
                                        <span className="material-icons text-sm">
                                            delete
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AttachmentsViewer;
