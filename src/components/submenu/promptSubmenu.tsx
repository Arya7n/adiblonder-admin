// components/sidebar/PromptSubmenu.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ApiHandler } from '../../lib/ApiHandler';
import { toast } from 'react-toastify';
import { paths } from '../../config/paths';

interface Prompt {
  _id: string;
  name: string;
  key: string;
  status: 'Active' | 'Inactive';
}

interface PromptSubmenuProps {
  isOpen: boolean;
  onToggle: () => void;
}

 // Store prompt data in memory outside the component to persist until logout
let promptCache: Prompt[] = [];

const PromptSubmenu: React.FC<PromptSubmenuProps> = ({ isOpen }) => {
  const [prompts, setPrompts] = useState<Prompt[]>(promptCache);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isOpen && promptCache.length === 0) {
      fetchPrompts();
    }
  }, [isOpen]);

  const fetchPrompts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ApiHandler<{
        data: Prompt[];
        pagination: { total: number };
      }>({
        method: 'GET',
        url: '/admin/prompts',
        params: { page: 1, limit: 50 },
      });

      const data = response.data || [];

      // Cache prompts globally
      promptCache = data;

      setPrompts(data);

    } catch (err: any) {
      console.error('Error fetching prompts:', err);
      setError('Failed to load prompts');
      toast.error('Failed to load prompts');
    } finally {
      setLoading(false);
    }
  };

  const handlePromptClick = (promptId: string) => {
    navigate(paths.app.prompt.editPrompt.getHref(promptId));
  };

  // const handleAddPromptClick = () => {
  //   navigate(paths.app.prompt.addPrompt.getHref());
  // };

  const refreshPrompts = () => {
    // Reset cache and re-fetch
    promptCache = [];
    fetchPrompts();
  };

  return (
    <div className="py-2">
      {/* Quick Actions */}
      {/* <div className="border-b border-gray-600 pb-2 mb-2">
        <div
          onClick={handleAddPromptClick}
          className={`flex items-center px-4 py-2 text-sm cursor-pointer transition-colors duration-200 rounded-md mx-2 ${
            location.pathname === '/admin/prompts/add'
              ? 'bg-gray-700 text-white'
              : 'text-gray-300 hover:bg-gray-700 hover:text-white'
          }`}
        >
          <i className="fas fa-plus mr-2 text-xs"></i>
          Add New Prompt
        </div>
      </div> */}

      {/* Prompts List */}
      <div className="max-h-64 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <i className="fas fa-spinner fa-spin mr-2 text-gray-400"></i>
            <span className="text-xs text-gray-400">Loading...</span>
          </div>
        ) : error ? (
          <div className="px-4 py-2">
            <div className="text-xs text-red-400 mb-2">{error}</div>
            <span
              onClick={refreshPrompts}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              <i className="fas fa-refresh mr-1"></i>
              Retry
            </span>
          </div>
        ) : prompts.length === 0 ? (
          <div className="px-4 py-2 text-xs text-gray-400">No prompts found</div>
        ) : (
          <>
            <div className="px-4 py-1 text-xs text-gray-300 uppercase tracking-wide">
              Prompts ({prompts.length})
            </div>
            {prompts.map((prompt) => (
              <div
                key={prompt._id}
                onClick={() => handlePromptClick(prompt._id)}
                className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer transition-colors duration-200 group rounded-md mx-2 ${
                  location.pathname === paths.app.prompt.editPrompt.getHref(prompt._id)
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
                title={`Edit ${prompt.name}`}
              >
                <div className="flex items-center min-w-0 ">
                  <i className="fas fa-file-alt mr-1 text-xs"></i>
                  <span className="truncate">{prompt.name}</span>
                </div>
                
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default PromptSubmenu;
