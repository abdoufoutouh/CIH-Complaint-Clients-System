import React, { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar.jsx";
import AdminTopNavbar from "../components/AdminTopNavbar.jsx";
import { GroupApi } from "../../services/reclamationsClient.js";
import api from "../../services/api.js";

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [agents, setAgents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catSelect, setCatSelect] = useState({});
  const [agentSelect, setAgentSelect] = useState({});
  const [pending, setPending] = useState({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await GroupApi.list();
        const normalized = (data || []).map(g => ({
          ...g,
          categories: (g.categories || []).map(c => typeof c === 'string' ? c : c.code),
        }));
        if (mounted) setGroups(normalized);
        
        const a = await GroupApi.listAgents();
        if (mounted) setAgents(a || []);
        
        const c = await api.get('/api/categories');
        if (mounted) setCategories(c.data || []);
      } catch (e) {
        console.error('Groups init failed:', e?.response || e);
        const msg = e?.response?.data?.message || e?.message || 'Erreur inconnue';
        if (mounted) setError(`Impossible de charger les groupes: ${msg}`);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const onCreateGroup = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    setCreating(true);
    try {
      const created = await GroupApi.create({ nom: newName.trim() });
      const normalized = {
        ...created,
        categories: (created.categories || []).map(c => typeof c === 'string' ? c : c.code)
      };
      setGroups((prev) => [normalized, ...prev]);
      setNewName("");
    } catch (e) {
      console.error('Create group failed:', e?.response || e);
      setError(e?.response?.data?.message || 'Échec de création du groupe');
    } finally {
      setCreating(false);
    }
  };

  const updateCategories = async (groupId, newCategories) => {
    if (pending[groupId]) return;
    
    setPending(prev => ({ ...prev, [groupId]: true }));
    
    // Optimistic update
    const prevGroups = [...groups];
    setGroups(prev => 
      prev.map(g => g.id === groupId ? { ...g, categories: newCategories } : g)
    );
    
    try {
      await GroupApi.setCategories(groupId, newCategories);
    } catch (e) {
      console.error('Failed to update categories:', e);
      // Rollback on error
      setGroups(prevGroups);
      setError('Échec de mise à jour des catégories');
    } finally {
      setPending(prev => ({ ...prev, [groupId]: false }));
    }
  };

  const addCategory = (groupId) => {
    const selectedCategory = catSelect[groupId];
    if (!selectedCategory || pending[groupId]) return;
    
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    const existingCodes = (group.categories || []).map(c => c.toString().trim().toUpperCase());
    const newCode = selectedCategory.toString().trim();
    
    if (existingCodes.includes(newCode.toUpperCase())) {
      setError('Cette catégorie est déjà assignée au groupe');
      return;
    }
    
    const newCategories = [...(group.categories || []), newCode];
    updateCategories(groupId, newCategories);
    
    // Clear selection
    setCatSelect(prev => ({ ...prev, [groupId]: '' }));
  };

  const removeCategory = (groupId, categoryCode) => {
    if (pending[groupId]) return;
    
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    const newCategories = (group.categories || []).filter(c => c !== categoryCode);
    updateCategories(groupId, newCategories);
  };

  const assignAgent = async (groupId) => {
    const selectedAgentId = agentSelect[groupId];
    if (!selectedAgentId || pending[groupId]) return;
    
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    const agent = agents.find(a => a.id === Number(selectedAgentId));
    if (!agent) return;
    
    // Check if agent already assigned
    const alreadyAssigned = (group.agents || []).some(a => a.id === agent.id);
    if (alreadyAssigned) {
      setError('Cet agent est déjà assigné au groupe');
      return;
    }
    
    setPending(prev => ({ ...prev, [groupId]: true }));
    
    // Optimistic update
    const prevGroups = [...groups];
    setGroups(prev => 
      prev.map(g => g.id === groupId 
        ? { ...g, agents: [...(g.agents || []), agent] }
        : g
      )
    );
    
    try {
      const current = groups.find(g => g.id === groupId);
      const existing = new Set((current?.agents || []).map(a => a.id));
      existing.add(agent.id);
      await GroupApi.setAgents(groupId, Array.from(existing));
      
      // Clear selection
      setAgentSelect(prev => ({ ...prev, [groupId]: '' }));
    } catch (e) {
      console.error('Failed to assign agent:', e);
      // Rollback on error
      setGroups(prevGroups);
      setError('Échec d\'assignation de l\'agent');
    } finally {
      setPending(prev => ({ ...prev, [groupId]: false }));
    }
  };

  const removeAgent = async (groupId, agentId) => {
    if (pending[groupId]) return;
    
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    setPending(prev => ({ ...prev, [groupId]: true }));
    
    // Optimistic update
    const prevGroups = [...groups];
    setGroups(prev => 
      prev.map(g => g.id === groupId 
        ? { ...g, agents: (g.agents || []).filter(a => a.id !== agentId) }
        : g
      )
    );
    
    try {
      const remaining = (group.agents || []).map(a => a.id).filter(id => id !== agentId);
      await GroupApi.setAgents(groupId, remaining);
    } catch (e) {
      console.error('Failed to remove agent:', e);
      // Rollback on error
      setGroups(prevGroups);
      setError('Échec de suppression de l\'agent');
    } finally {
      setPending(prev => ({ ...prev, [groupId]: false }));
    }
  };

  const deleteGroup = async (groupId) => {
    if (!confirm('Supprimer ce groupe ?')) return;
    
    try {
      await GroupApi.delete(groupId);
      setGroups(prev => prev.filter(g => g.id !== groupId));
    } catch (e) {
      console.error('Failed to delete group:', e);
      setError('Échec de suppression du groupe');
    }
  };

  const clearError = () => setError("");

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        <AdminTopNavbar />
        <div className="p-6">
          <h1 className="text-xl font-semibold text-white mb-4">Groupes</h1>
          
          {/* Error Display */}
          {error && (
            <div className="mb-4 p-3 bg-red-900/20 border border-red-500/40 rounded-lg flex items-center justify-between">
              <span className="text-red-400 text-sm">{error}</span>
              <button
                onClick={clearError}
                className="text-red-400 hover:text-red-300 text-sm"
              >
                ×
              </button>
            </div>
          )}
          
          {/* Create Group Form */}
          <form onSubmit={onCreateGroup} className="mb-6 flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nom du groupe"
              className="bg-gray-900/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
            <button
              type="submit"
              disabled={creating || !newName.trim()}
              className="px-3 py-2 rounded-lg text-sm bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating ? 'Création...' : 'Créer'}
            </button>
          </form>
          
          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm">Chargement des groupes...</p>
            </div>
          )}
          
          {/* Groups Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((g) => (
                <div key={g.id} className="rounded-xl border border-gray-700 bg-gray-900/50 p-4 text-gray-200">
                  {/* Group Header */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-white">{g.nom}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">#{g.id}</span>
                      <button
                        onClick={() => deleteGroup(g.id)}
                        disabled={pending[g.id]}
                        className="text-red-400 hover:text-red-300 text-xs border border-red-500/40 rounded px-2 py-0.5 disabled:opacity-50"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                  
                  {/* Group Stats */}
                  <div className="text-xs text-gray-400 mb-3">
                    <div>Agents: {g.agents?.length ?? 0}</div>
                    <div>Catégories: {g.categories?.length ?? 0}</div>
                  </div>
                  
                  {/* Add Category Section */}
                  <div className="mb-4">
                    <label className="text-xs text-gray-400 block mb-1">Ajouter une catégorie</label>
                    <div className="flex gap-2">
                      <select
                        className="flex-1 bg-gray-900/60 border border-gray-700 rounded-lg px-2 py-2 text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        value={catSelect[g.id] || ''}
                        onChange={(e) => setCatSelect(prev => ({ ...prev, [g.id]: e.target.value }))}
                        disabled={pending[g.id]}
                      >
                        <option value="">Sélectionner une catégorie</option>
                        {categories.map(c => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => addCategory(g.id)}
                        disabled={pending[g.id] || !catSelect[g.id]}
                        className="px-3 py-2 rounded text-white text-xs bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Ajouter
                      </button>
                    </div>
                    
                    {/* Category Chips */}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(g.categories || []).map(code => (
                        <div key={code} className="px-2 py-1 bg-gray-800/60 border border-gray-700 rounded text-xs flex items-center gap-2">
                          <span className="text-gray-200">{code}</span>
                          <button
                            onClick={() => removeCategory(g.id, code)}
                            disabled={pending[g.id]}
                            className="text-red-400 hover:text-red-300 disabled:opacity-50"
                            title="Retirer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Add Agent Section */}
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Ajouter un agent</label>
                    <div className="flex gap-2">
                      <select
                        className="flex-1 bg-gray-900/60 border border-gray-700 rounded-lg px-2 py-2 text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        value={agentSelect[g.id] || ''}
                        onChange={(e) => setAgentSelect(prev => ({ ...prev, [g.id]: e.target.value }))}
                        disabled={pending[g.id]}
                      >
                        <option value="">Sélectionner un agent</option>
                        {agents.map(a => (
                          <option key={a.id} value={a.id}>{a.nom} {a.prenom}{a.groupeNom ? ` — ${a.groupeNom}` : ''}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => assignAgent(g.id)}
                        disabled={pending[g.id] || !agentSelect[g.id]}
                        className="px-3 py-2 rounded text-white text-xs bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Ajouter
                      </button>
                    </div>
                    
                    {/* Agent Chips */}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(g.agents || []).map(a => (
                        <div key={a.id} className="px-2 py-1 bg-gray-800/60 border border-gray-700 rounded text-xs flex items-center gap-2">
                          <span className="text-gray-200">{a.nom} {a.prenom}</span>
                          <button
                            onClick={() => removeAgent(g.id, a.id)}
                            disabled={pending[g.id]}
                            className="text-red-400 hover:text-red-300 disabled:opacity-50"
                            title="Retirer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Empty State */}
              {groups.length === 0 && (
                <div className="col-span-full text-center py-8">
                  <p className="text-gray-400 text-sm">Aucun groupe trouvé.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Groups;


