import React, { useState } from 'react';
import { Edit2, Trash2, Check, Clock, User, UserPlus, Crown } from 'lucide-react';

const TachesCard = ({ task, onEdit, onDelete, onToggleStatus, onDelegate, currentUserId }) => {
  const [showDelegateInput, setShowDelegateInput] = useState(false);
  const [delegateUserId, setDelegateUserId] = useState('');
  
  const isCompleted = task.status === 'TERMINEE';
  const isCreator = task.user_id === currentUserId;
  const isDelegatedToMe = task.delegue_id === currentUserId;
  const canModify = (!task.delegue_id && isCreator) || (task.delegue_id && isDelegatedToMe);

  const handleDelegate = () => {
    if (delegateUserId) {
      onDelegate(task.id, Number(delegateUserId));
      setShowDelegateInput(false);
      setDelegateUserId('');
    }
  };

  return (
    <div className={`bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 border-l-4 ${
      isCompleted ? 'border-green-500 bg-green-50' : 
      isDelegatedToMe ? 'border-blue-500 bg-blue-50' :
      'border-purple-500'
    }`}>
      
      {/* En-tête avec statuts */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {isCreator && <Crown className="w-4 h-4 text-yellow-500" title="Créateur" />}
          {isDelegatedToMe && <UserPlus className="w-4 h-4 text-blue-500" title="Délégué à vous" />}
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
          isCompleted ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
        }`}>
          {isCompleted ? 'Terminée' : 'En cours'}
        </div>
      </div>

      {task.imageUrl && (
        <div className="mb-4">
          <img
            src={task.imageUrl}
            alt={task.nom}
            className="w-full h-32 object-cover rounded-lg"
            onError={(e) => e.target.style.display = 'none'}
          />
        </div>
      )}

      <h3 className={`font-bold text-lg mb-2 ${isCompleted ? 'text-green-700 line-through' : 'text-gray-800'}`}>
        {task.nom}
      </h3>

      <p className={`text-gray-600 mb-4 ${isCompleted ? 'line-through' : ''}`}>
        {task.description}
      </p>

      {/* Infos utilisateurs */}
      <div className="space-y-2 mb-4 text-sm">
        {task.user && (
          <div className="flex items-center text-gray-600">
            <User className="w-4 h-4 mr-2" />
            <span>Créé par: {task.user.prenom} {task.user.nom}</span>
            {isCreator && <Crown className="w-3 h-3 ml-1 text-yellow-500" />}
          </div>
        )}
        {task.delegue && (
          <div className="flex items-center text-blue-600">
            <UserPlus className="w-4 h-4 mr-2" />
            <span>Délégué à: {task.delegue.prenom} {task.delegue.nom}</span>
            {isDelegatedToMe && <span className="ml-1 text-xs">(Vous)</span>}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="space-y-2">
        {/* Actions principales - seulement si l'utilisateur peut modifier */}
        {canModify && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onToggleStatus(task)}
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                isCompleted
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isCompleted ? <Clock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
              <span>{isCompleted ? 'Reprendre' : 'Terminer'}</span>
            </button>

            <button
              onClick={() => onEdit(task)}
              className="flex items-center space-x-1 px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              <span>Modifier</span>
            </button>

            <button
              onClick={() => onDelete(task.id)}
              className="flex items-center space-x-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Supprimer</span>
            </button>
          </div>
        )}

        {/* Action de délégation - seulement le créateur peut déléguer */}
        {isCreator && !task.delegue_id && (
          <div className="mt-2">
            {!showDelegateInput ? (
              <button
                onClick={() => setShowDelegateInput(true)}
                className="flex items-center space-x-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Déléguer</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="ID utilisateur"
                  value={delegateUserId}
                  onChange={(e) => setDelegateUserId(e.target.value)}
                  className="px-2 py-1 border rounded text-sm w-24"
                />
                <button
                  onClick={handleDelegate}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                >
                  OK
                </button>
                <button
                  onClick={() => {
                    setShowDelegateInput(false);
                    setDelegateUserId('');
                  }}
                  className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600"
                >
                  Annuler
                </button>
              </div>
            )}
          </div>
        )}

        {/* Indication si l'utilisateur ne peut pas modifier */}
        {!canModify && (
          <div className="text-sm text-gray-500 italic">
            {task.delegue_id 
              ? "Tâche déléguée - seul le délégué peut modifier"
              : "Vous n'êtes pas le propriétaire de cette tâche"
            }
          </div>
        )}
      </div>
    </div>
  );
};

export default TachesCard;