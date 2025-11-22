import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ChatUserTable from '../../components/chats/chatUserTable';
import ChatPanel from '../../components/chats/chatPannel';
import { paths } from '../../config/paths';
import { getAllUsers } from '../../services/users';

interface User {
  _id: string;
  name: string;
  lastMessage?: string;
}

const ChatLayout: React.FC = () => {
  const navigate = useNavigate();
  const { chatId } = useParams<{ chatId: string }>();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAllUsers({
        search: '',
        page: 1,
        limit: 100,
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch users on mount
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Update selectedUser when chatId or users change
  useEffect(() => {
    if (!chatId) {
      setSelectedUser(null);
      return;
    }
    const found = users.find((u) => u._id === chatId);
    setSelectedUser(found || null);
  }, [chatId, users]);

  // Handle selection in sidebar
  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    navigate(paths.app.chats.single.getHref(user._id));
  };

  return (
    <div className="flex h-[calc(90vh-60px)] gap-2">
      <aside className="w-[300px] p-4 overflow-y-auto scrollbar-hide bg-white rounded-lg shadow-md">
        <ChatUserTable
          onSelectUser={handleSelectUser}
          selectedUser={selectedUser || undefined}
          loading={loading}
        />
      </aside>
      <main
        className="flex-1 p-4 rounded-lg bg-white shadow-md"
        style={{
          backgroundImage: "url('src/assets/chatbackground.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <ChatPanel userId={chatId} />
      </main>
    </div>
  );
};

export default ChatLayout;
