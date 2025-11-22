


import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { getAllUsers } from '../../services/users';

interface User {
  _id: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  age?: number;
  gender?: string;
  height_cm?: number;
  weight_kg?: number;
  status?: string;
  lastMessage?: string;
}

interface Props {
  onSelectUser: (user: User) => void;
  selectedUser?: User;
  loading?: boolean;
}

const ChatUserTable: React.FC<Props> = ({ onSelectUser, selectedUser }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(5);

  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const fetchUsers = useCallback(async () => {
    if(page > totalPages) return;
    setLoading(true);
    try {
      const response = await getAllUsers({
        search: debouncedSearch,
        page,
        limit,
        chatSidebar : true
      });

      const { data, pagination } = response;
      setUsers((prev) => (page === 1 ? data : [...prev, ...data]));
      setTotalPages(pagination.totalPages)
      setHasMore(data.length === limit);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, limit]);

  useEffect(() => {
    setUsers([]);
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    fetchUsers();
  }, [page, debouncedSearch, limit]);

  // Infinite scroll observer
  useEffect(() => {
    if (!loaderRef.current || page > totalPages || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1 }
    );

    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loading]);

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 max-w-[500px]">
      <div className="sticky top-0 bg-white z-10 pb-2 relative">
        <input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm pr-10"
        />
        {search && (
          <span
            onClick={() => {
              setSearch('');
              setUsers([]);
              setPage(1);
            }}
            className="absolute right-3  transform -translate-y-1/2 flex items-center justify-center text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
            
          >
            <i className="fas fa-xmark text-base mb-8"></i>
          </span>
        )}
      </div>

      <div className="max-h-[60vh] overflow-y-auto scrollbar-hide pr-1 space-y-2">
        {users.map((user) => (
          <div
            key={`User-${user._id}`}
            className={`flex flex-col cursor-pointer px-2 py-2 rounded border border-gray-300 ${
              selectedUser?._id === user._id
                ? 'bg-gray-200 text-gray-800 font-semibold'
                : 'hover:bg-gray-100'
            }`}
            onClick={() => onSelectUser(user)}
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm aspect-square border border-gray-300">
                {user.name?.charAt(0)}
              </div>
              <div>
                <div className="text-sm text-left">{user.name}</div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-center py-3 text-sm text-gray-400">Loading...</div>
        )}
        {hasMore && !loading && (
          <div ref={loaderRef} className="text-center py-4 text-sm text-gray-500">
            {/* Loading more... */}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatUserTable;
