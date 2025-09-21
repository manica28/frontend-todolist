// src/api/Taches.js - Version avec debug complet
const API_URL = 'http://localhost:4000';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
  
  console.log('🔑 Headers being sent:', headers);
  return headers;
};

const handleResponse = async (response) => {
  console.log('📡 Response status:', response.status);
  console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));
  
  if (!response.ok) {
    let errorMessage = `Erreur HTTP: ${response.status}`;
    try {
      const errorData = await response.json();
      console.log('❌ Error data:', errorData);
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch (e) {
      console.log('Could not parse error response as JSON');
    }
    throw new Error(errorMessage);
  }
  
  // Pour les réponses 204 (No Content), ne pas essayer de parser le JSON
  if (response.status === 204) {
    return null;
  }
  
  return response.json();
};

export const login = async (credentials) => {
  console.log('🚀 Login attempt with:', credentials);
  
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    
    const data = await handleResponse(response);
    console.log('✅ Login successful:', data);
    
    if (data.token) {
      localStorage.setItem('token', data.token);
      console.log('🔑 Token stored in localStorage');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Login error:', error);
    throw error;
  }
};

export const getTasks = async () => {
  console.log('📋 Fetching tasks...');
  console.log('🔑 Token in storage:', localStorage.getItem('token') ? 'Present' : 'Missing');
  
  try {
    const response = await fetch(`${API_URL}/taches`, {
      method: 'GET',
      headers: getHeaders()
    });
    
    const data = await handleResponse(response);
    console.log('✅ Tasks fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ Get tasks error:', error);
    throw error;
  }
};

export const createTask = async (taskData) => {
  const res = await fetch('http://localhost:4000/taches', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(taskData)
  });
  if (!res.ok) throw new Error(`Erreur HTTP: ${res.status}`);
  return await res.json();
};


export const updateTask = async (id, taskData) => {
  console.log('📝 Updating task', id, 'with data:', taskData);
  
  try {
    const response = await fetch(`${API_URL}/taches/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(taskData)
    });
    
    const data = await handleResponse(response);
    console.log('✅ Task updated successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ Update task error:', error);
    throw error;
  }
};

export const deleteTask = async (id) => {
  console.log('🗑️ Deleting task:', id);
  
  try {
    const response = await fetch(`${API_URL}/taches/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    
    await handleResponse(response);
    console.log('✅ Task deleted successfully');
    return true;
  } catch (error) {
    console.error('❌ Delete task error:', error);
    throw error;
  }
};

export const updateTaskStatus = async (id, status) => {
  console.log('🔄 Updating task status:', id, 'to', status);
  
  try {
    const response = await fetch(`${API_URL}/taches/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    
    const data = await handleResponse(response);
    console.log('✅ Task status updated successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ Update task status error:', error);
    throw error;
  }
};

export const delegateTask = async (taskId, delegueId) => {
  console.log('👥 Delegating task:', taskId, 'to user:', delegueId);
  
  try {
    // Utiliser la route PUT simple
    const response = await fetch(`${API_URL}/taches/${taskId}`, {
      method: 'GET',
      headers: getHeaders()
    });
    
    if (!response.ok) {
      throw new Error('Impossible de récupérer la tâche');
    }
    
    const existingTask = await response.json();
    console.log('📋 Existing task:', existingTask);
    
    // Mettre à jour avec la nouvelle délégation
    const updateResponse = await fetch(`${API_URL}/taches/${taskId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        nom: existingTask.nom,
        description: existingTask.description,
        user_id: existingTask.user_id,
        delegue_id: delegueId,
        imageUrl: existingTask.imageUrl || ''
      })
    });
    
    const data = await handleResponse(updateResponse);
    console.log('✅ Task delegated successfully:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Delegate task error:', error);
    throw error;
  }
};

export const getUsers = async () => {
  console.log('👥 Fetching users...');
  
  try {
    const response = await fetch(`${API_URL}/users`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    const data = await handleResponse(response);
    console.log('✅ Users fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('❌ Get users error:', error);
    throw error;
  }
};

// Fonction de test
export const testConnection = async () => {
  try {
    const response = await fetch(`${API_URL}/health`);
    const data = await response.json();
    console.log('✅ Connection test successful:', data);
    return data;
  } catch (error) {
    console.error('❌ Connection test failed:', error);
    throw error;
  }
};