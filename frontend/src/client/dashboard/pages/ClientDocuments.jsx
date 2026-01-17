import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  File, 
  Download, 
  Eye, 
  Trash2, 
  Search, 
  Filter,
  Folder,
  FileText,
  Image,
  Archive,
  Plus
} from 'lucide-react';

const ClientDocuments = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedFiles, setSelectedFiles] = useState([]);

  // Mock data - in real app, this would come from API
  const documents = [
    {
      id: 1,
      name: 'Carte_Identite.pdf',
      type: 'pdf',
      size: '2.3 MB',
      uploadDate: '2024-01-15',
      category: 'Identité',
      status: 'Validé'
    },
    {
      id: 2,
      name: 'Justificatif_Revenus.pdf',
      type: 'pdf',
      size: '1.8 MB',
      uploadDate: '2024-01-10',
      category: 'Financier',
      status: 'En attente'
    },
    {
      id: 3,
      name: 'Photo_Profil.jpg',
      type: 'image',
      size: '850 KB',
      uploadDate: '2024-01-08',
      category: 'Profil',
      status: 'Validé'
    },
    {
      id: 4,
      name: 'Contrat_Service.pdf',
      type: 'pdf',
      size: '3.1 MB',
      uploadDate: '2024-01-05',
      category: 'Contrat',
      status: 'Validé'
    },
    {
      id: 5,
      name: 'Releve_Bancaire.pdf',
      type: 'pdf',
      size: '1.2 MB',
      uploadDate: '2024-01-03',
      category: 'Financier',
      status: 'Expiré'
    }
  ];

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <File className="w-5 h-5 text-red-500" />;
      case 'image':
        return <Image className="w-5 h-5 text-green-500" />;
      default:
        return <FileText className="w-5 h-5 text-blue-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'Validé': { bg: 'bg-green-100', text: 'text-green-800', label: 'Validé' },
      'En attente': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En attente' },
      'Expiré': { bg: 'bg-red-100', text: 'text-red-800', label: 'Expiré' },
      'Rejeté': { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejeté' }
    };
    
    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || doc.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleFileSelect = (fileId) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleSelectAll = () => {
    setSelectedFiles(
      selectedFiles.length === filteredDocuments.length 
        ? [] 
        : filteredDocuments.map(doc => doc.id)
    );
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <button
              onClick={() => navigate('/client/dashboard')}
              className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-[#004990]"
            >
              Dashboard
            </button>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Documents</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestionnaire de Documents</h1>
          <p className="text-gray-600 mt-2">Organisez et gérez vos documents personnels</p>
        </div>
        <button className="bg-[#004990] text-white px-4 py-2 rounded-lg hover:bg-[#0066CC] transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Ajouter un Document
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-blue-50 rounded-lg">
              <File className="w-6 h-6 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Documents</p>
              <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-green-50 rounded-lg">
              <File className="w-6 h-6 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">PDF</p>
              <p className="text-2xl font-bold text-gray-900">{documents.filter(d => d.type === 'pdf').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-purple-50 rounded-lg">
              <Image className="w-6 h-6 text-purple-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Images</p>
              <p className="text-2xl font-bold text-gray-900">{documents.filter(d => d.type === 'image').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-50 rounded-lg">
              <Archive className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Taille Totale</p>
              <p className="text-2xl font-bold text-gray-900">9.3 MB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Rechercher des documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
            />
          </div>

          {/* Filter by Type */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
          >
            <option value="all">Tous les types</option>
            <option value="pdf">PDF</option>
            <option value="image">Images</option>
            <option value="doc">Documents</option>
          </select>

          {/* Bulk Actions */}
          {selectedFiles.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{selectedFiles.length} sélectionné(s)</span>
              <button className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-1">
                <Trash2 className="w-4 h-4" />
                Supprimer
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedFiles.length === filteredDocuments.length && filteredDocuments.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-[#004990] focus:ring-[#004990]"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Taille</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDocuments.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedFiles.includes(doc.id)}
                      onChange={() => handleFileSelect(doc.id)}
                      className="rounded border-gray-300 text-[#004990] focus:ring-[#004990]"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getFileIcon(doc.type)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{doc.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{doc.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{doc.size}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(doc.status)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(doc.uploadDate).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        className="text-blue-600 hover:text-blue-700 p-1 rounded-full hover:bg-blue-50 transition-colors"
                        title="Voir"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-700 p-1 rounded-full hover:bg-green-50 transition-colors"
                        title="Télécharger"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ajouter de Nouveaux Documents</h3>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#004990] transition-colors">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Glissez-déposez vos fichiers ici ou</p>
          <button className="bg-[#004990] text-white px-4 py-2 rounded-lg hover:bg-[#0066CC] transition-colors">
            Parcourir les fichiers
          </button>
          <p className="text-xs text-gray-500 mt-2">
            Formats acceptés: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Catégories de Documents</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Identité', 'Financier', 'Profil', 'Contrat'].map((category) => (
            <div key={category} className="p-4 bg-gray-50 rounded-lg text-center">
              <Folder className="w-8 h-8 text-[#004990] mx-auto mb-2" />
              <h4 className="font-medium text-gray-900">{category}</h4>
              <p className="text-sm text-gray-600">
                {documents.filter(d => d.category === category).length} document(s)
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClientDocuments;