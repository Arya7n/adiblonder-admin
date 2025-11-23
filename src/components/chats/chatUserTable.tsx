import React, { useEffect, useRef, useState, useCallback } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import { getAllUsers } from "../../services/users";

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

  // Added fields for last message info
  lastMessage?: string;
  lastMessageTime?: string; // ISO string expected
}

interface Props {
  onSelectUser: (user: User) => void;
  selectedUser?: User;
  loading?: boolean;
}

const ChatUserTable: React.FC<Props> = ({ onSelectUser, selectedUser }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  const loaderRef = useRef<HTMLDivElement | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const fetchUsers = useCallback(async () => {
    if (loading) return;
    if (page > totalPages && totalPages > 0) {
      setHasMore(false);
      return;
    }

    setLoading(true);
    try {
      const response = await getAllUsers({
        search: debouncedSearch,
        page,
        limit,
        chatSidebar: true,
      });

      const { data, pagination } = response;

      setUsers((prev) => (page === 1 ? data : [...prev, ...data]));
      setTotalPages(pagination.totalPages);
      setTotalUsers(pagination.total);
      setHasMore(page < pagination.totalPages);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [debouncedSearch, page, limit, loading, totalPages]);

  useEffect(() => {
    setUsers([]);
    setPage(1);
    setHasMore(true);
    setTotalPages(1);
  }, [debouncedSearch]);

  useEffect(() => {
    fetchUsers();
  }, [page, debouncedSearch]);

  useEffect(() => {
    const currentLoaderRef = loaderRef.current;
    if (!currentLoaderRef || !hasMore || loading) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasMore && !loading) {
          setPage((prev) => prev + 1);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "20px",
      }
    );

    observer.observe(currentLoaderRef);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, page]);

  const handleClearSearch = () => {
    setSearch("");
    setUsers([]);
    setPage(1);
    setHasMore(true);
    setTotalPages(1);
  };

  return (
    <div className="bg-white h-full flex flex-col max-w-[350px] w-full border-r border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="text-lg flex font-semibold text-left text-gray-900 mb-3">
          Chat
        </h2>

        {/* Search Bar */}
        <div className="relative">
          <input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {search && (
            <span
              onClick={handleClearSearch}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
              aria-label="Clear search"
            >
              <i className="fas fa-times text-xs"></i>
            </span>
          )}
        </div>
      </div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto">
        {users.length === 0 && !loading && !initialLoad && (
          <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
            {search
              ? "No users found matching your search."
              : "No users available."}
          </div>
        )}

        {users.map((user) => (
          <div
            key={`User-${user._id}`}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg transition-colors duration-150 ${
              selectedUser?._id === user._id
                ? "bg-[#696CFF] text-white font-medium"
                : "hover:bg-[#EAEAFF] hover:text-[#696CFF]"
            }`}
            onClick={() => onSelectUser(user)}
          >
            {/* Avatar */}
            <div className="relative">
              <div className="w-10 h-10 bg-[#D4D4D4] text-gray-500 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
            </div>

            {/* User Info with Last Message and Timestamp */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3
                  className={`text-sm text-left font-medium truncate ${
                    selectedUser?._id === user._id
                      ? "text-white"
                      : "text-gray-900"
                  }`}
                >
                  {user.name}
                </h3>
                {(user.lastMessageTime && (
                  <span
                    className={`text-xs ${
                      selectedUser?._id === user._id
                        ? "text-white"
                        : "text-gray-500"
                    } ml-2 whitespace-nowrap`}
                  >
                    {new Date(user.lastMessageTime).toLocaleTimeString(
                      "en-IN",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      }
                    )}
                  </span>
                )) ||
                  "-"}
              </div>
              <div
                className={`text-xs text-left  truncate mt-1 ${
                  selectedUser?._id === user._id
                    ? "text-white/90"
                    : "text-gray-500"
                }`}
                // title={user.lastMessage}
              >
                {user.lastMessage || (
                  <span className="italic">No messages yet</span>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {loading && (
          <div className="flex items-center justify-center py-4 text-sm text-gray-500">
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Loading...
          </div>
        )}

        {/* Infinite scroll trigger element */}
        {hasMore && !loading && users.length > 0 && (
          <div ref={loaderRef} className="h-4" />
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-600 text-center">
          Total Users: {totalUsers}
        </div>
      </div>
    </div>
  );
};

export default ChatUserTable;
