;
import React, { useEffect, useRef, useState, type JSX } from 'react';
import { ApiHandler } from '../../lib/ApiHandler';
import { getFormattedDayBreak } from '../../utils/dateHelpers';
import chatbackground from '../../assets/chatbackground.jpg'
type Message = {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: string;
};

type User = {
  _id: string;
  name: string;
};

const PAGE_SIZE = 20;

interface ChatPanelProps {
  userId?: string;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ userId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const loadedCountRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchUser = async () => {
    if (!userId) return;
    try {
      const res = await ApiHandler<{ data: User }>({
        method: 'GET',
        url: `/admin/users/${userId}`,
      });
      setUser(res.data);
    } catch (err) {
      console.error('Failed to fetch user info', err);
    }
  };

  const loadMoreMessages = async () => {
    if (loading || !hasMore || !userId) return;
    setLoading(true);
    try {
      const response = await ApiHandler<{ data: any[] }>({
        method: 'GET',
        url: `/admin/chat/${userId}`,
        params: {
          userId,
          offset: loadedCountRef.current,
          limit: PAGE_SIZE,
        },
      });

      const rawMessages = response.data;

      if (rawMessages.length === 0) {
        setHasMore(false);
      } else {
        const mappedMessages: Message[] = rawMessages
  .map((msg: any): Message => {
    const isUser = !!msg.userMessage;
    return {
      id: msg._id,
      sender: isUser ? 'user' : 'ai',
      content: isUser ? msg.userMessage : msg.aiReply,
      timestamp: msg.timestamp,
    };
  })
  .reverse();


        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const newUnique = mappedMessages.filter((msg) => !existingIds.has(msg.id));
          return [...prev, ...newUnique];
        });

        loadedCountRef.current += rawMessages.length;
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    setMessages([]);
    loadedCountRef.current = 0;
    setHasMore(true);
    fetchUser();
    loadMoreMessages();
  }, [userId]);

  useEffect(() => {
    if (containerRef.current && messages.length > 0 && loadedCountRef.current <= PAGE_SIZE) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop === 0 && hasMore && !loading) {
      loadMoreMessages();
    }
  };

  const formatTimestamp = (isoString: string) => {
    const date = new Date(isoString);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12 || 12;
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minutesStr} ${ampm}`;
  };

  if (!userId) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500"
      style={{
        backgroundImage: `url(${chatbackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
        Select a user to see conversations
      </div>
    );
  }

  return (
    <div
      className="flex flex-col w-full h-full"
      style={{
        backgroundImage: "url('/src/assets/chatbackground.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="flex items-center p-4 rounded-lg bg-gray-100">
        <div className="w-10 h-10 rounded-full bg-blue-500 mr-3 flex items-center justify-center text-white font-bold text-xl">
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="font-semibold text-lg">{user?.name || 'User'}</div>
      </div>

      <div
        className="flex-1 overflow-y-auto p-4 space-y-2 "
        onScroll={handleScroll}
        ref={containerRef}
        style={{
          height: '450px',
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
        }}
      >
        {messages.reduce((acc: JSX.Element[], msg, index) => {
          const currentDate = getFormattedDayBreak(msg.timestamp);
          const previousMsg = messages[index - 1];
          const previousDate = previousMsg ? getFormattedDayBreak(previousMsg.timestamp) : null;

          const showDateHeader = index === 0 || currentDate !== previousDate;

          if (showDateHeader) {
            acc.push(
              <div key={`date-${msg.id}`} className="text-center my-2">
                <span className="text-xs px-3 py-1 rounded-full bg-gray-300 text-gray-800">
                  {currentDate}
                </span>
              </div>
            );
          }

          acc.push(
            <div
  key={msg.id}
  className={`flex ${msg.sender === 'ai' ? 'justify-end' : 'justify-start'}`}
>
  <div
    className={`max-w-xs md:max-w-md p-5 rounded-xl text-sm text-left whitespace-pre-line relative ${
      msg.sender === 'ai'
        ? 'bg-gray-200  text-gray-900 rounded-br-none'
        : 'bg-blue-500 text-white rounded-bl-none shadow'
    }`}
  >
    {msg.content}
    <div className="text-xs text-gray-800 absolute right-2 select-none">
      {formatTimestamp(msg.timestamp)}
    </div>
  </div>
</div>

          );

          return acc;
        }, [])}

        {loading && <div className="text-center text-gray-500">Loading...</div>}
        {!hasMore && messages.length > 0 && (
          <div className="text-center text-gray-500">No more messages</div>
        )}
      </div>
    </div>
  );
};

export default ChatPanel;
