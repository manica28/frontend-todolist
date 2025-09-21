// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Plus, LogOut, Wifi, WifiOff, Users } from 'lucide-react';
import Login from './components/Login';
import TachesCard from './components/TachesCard';
import TacheModal from './components/TacheModal';
import { Store } from './data/Store';
import * as api from './api/Taches';

const App = () => {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('checking');

  // Test de connexion et chargement initial
  useEffect(() => {
    testConnection();
    loadUsers();
    
    const token = localStorage.getItem('token');
    if (token) {
      setUser({ token });
      loadTasks();
    }
  }, []);

  const testConnection = async () => {
    try {
      await fetch('http://localhost:4000/health');
      setConnectionStatus('connected');
      console.log('✅ Backend connection successful');
    } catch (error) {
      setConnectionStatus('disconnected');
      console.error('❌ Backend connection failed:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const userData = await api.getUsers();
      setUsers(userData);
    } catch (error) {
      console.error('Erreur chargement utilisateurs:', error);
    }
  };

  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await api.getTasks();
      setTasks(data);
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Erreur chargement:', error);
      setConnectionStatus('error');
      
      if (error.message.includes('401') || error.message.includes('403')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('token', userData.token);
    loadTasks();
  };

  const handleLogout = () => {
    setUser(null);
    setTasks([]);
    localStorage.removeItem('token');
  };

  // const handleCreateTask = async (taskData) => {
  //   try {
  //     console.log('📝 Creating task with data:', taskData);
  //     await api.createTask(taskData);
  //     loadTasks();
  //     setShowModal(false);
  //   } catch (error) {
  //     alert('Erreur création: ' + error.message);
  //   }
  // };
 const handleCreateTask = async (taskData) => {
  try {
    const submitData = {
      ...taskData,
      user_id: parseInt(user?.user?.id || 0), // ID du créateur
      delegue_id: taskData.delegue_id ? parseInt(taskData.delegue_id) : null
    };
    console.log('📝 Creating task with data:', submitData);
    await api.createTask(submitData);
    loadTasks();
    setShowModal(false);
  } catch (error) {
    console.error('❌ Create task error:', error);
    alert('Erreur création: ' + error.message);
  }
};



  const handleUpdateTask = async (taskData) => {
    try {
      console.log('📝 Updating task with data:', taskData);
      await api.updateTask(editingTask.id, taskData);
      loadTasks();
      setShowModal(false);
      setEditingTask(null);
    } catch (error) {
      alert('Erreur modification: ' + error.message);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm('Supprimer cette tâche ?')) return;
    try {
      await api.deleteTask(id);
      loadTasks();
    } catch (error) {
      alert('Erreur suppression: ' + error.message);
    }
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'EN_COURS' ? 'TERMINEE' : 'EN_COURS';
    try {
      await api.updateTaskStatus(task.id, newStatus);
      loadTasks();
    } catch (error) {
      alert('Erreur statut: ' + error.message);
    }
  };

  const handleDelegate = async (taskId, delegueId) => {
    try {
      await api.delegateTask(taskId, delegueId);
      loadTasks();
    } catch (error) {
      alert('Erreur délégation: ' + error.message);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.status === 'TERMINEE';
    if (filter === 'pending') return task.status === 'EN_COURS';
    if (filter === 'created') return task.user_id === parseInt(user?.user?.id || 0);
    if (filter === 'delegated') return task.delegue_id === parseInt(user?.user?.id || 0);
    return true;
  });

  const completedCount = tasks.filter(t => t.status === 'TERMINEE').length;
  const pendingCount = tasks.filter(t => t.status === 'EN_COURS').length;
  const createdCount = tasks.filter(t => t.user_id === parseInt(user?.user?.id || 0)).length;
  const delegatedCount = tasks.filter(t => t.delegue_id === parseInt(user?.user?.id || 0)).length;

  if (!user) {
    return <Login onLogin={handleLogin} connectionStatus={connectionStatus} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                YallaBakhna
              </h1>
              
              {/* Indicateur de connexion */}
              <div className={`flex items-center space-x-2 px-2 py-1 rounded-full text-xs ${
                connectionStatus === 'connected' ? 'bg-green-100 text-green-700' :
                connectionStatus === 'error' ? 'bg-red-100 text-red-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {connectionStatus === 'connected' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span>
                  {connectionStatus === 'connected' ? 'Connecté' :
                   connectionStatus === 'error' ? 'Erreur' : 'Connexion...'}
                </span>
              </div>
              
              <div className="hidden sm:flex items-center space-x-3 text-sm">
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  {completedCount} terminées
                </span>
                <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                  {pendingCount} en cours
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all transform hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                <span className="hidden sm:inline">Nouvelle tâche</span>
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filtres améliorés */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { key: 'all', label: 'Toutes', count: tasks.length },
            { key: 'pending', label: 'En cours', count: pendingCount },
            { key: 'completed', label: 'Terminées', count: completedCount },
            { key: 'created', label: 'Mes créations', count: createdCount },
            { key: 'delegated', label: 'Déléguées à moi', count: delegatedCount },
          ].map(filterOption => (
            <button
              key={filterOption.key}
              onClick={() => setFilter(filterOption.key)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105 ${
                filter === filterOption.key
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm'
              }`}
            >
              {filterOption.key === 'delegated' && <Users className="w-4 h-4" />}
              <span>{filterOption.label} ({filterOption.count})</span>
            </button>
          ))}
        </div>

        {/* Liste des tâches */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Aucune tâche</h3>
            <p className="text-gray-500">
              {filter === 'delegated' 
                ? 'Aucune tâche ne vous a été déléguée'
                : 'Créez votre première tâche pour commencer !'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTasks.map(task => (
              <TachesCard
                key={task.id}
                task={task}
                currentUserId={parseInt(user?.user?.id || 0)}
                onEdit={(task) => {
                  setEditingTask(task);
                  setShowModal(true);
                }}
                onDelete={handleDeleteTask}
                onToggleStatus={handleToggleStatus}
                onDelegate={handleDelegate}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <TacheModal
          task={editingTask}
          users={users}
          onClose={() => {
            setShowModal(false);
            setEditingTask(null);
          }}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        />
      )}
    </div>
  );
};

export default App;