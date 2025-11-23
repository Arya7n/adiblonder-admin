import React, {
  useEffect,
  useRef,
  useState,
  type JSX,
  useCallback,
} from "react";
import { ApiHandler } from "../../lib/ApiHandler";
import { toggleAiResponse } from "../../services/users";
import chatbackground from "../../assets/chatbackground.jpg";

import EmojiPicker from "../ui/emojiPicker";
import { toast } from "react-toastify";

type Message = {
  id: string;
  sender: "user" | "ai";
  content: string;
  timestamp: string;
  messageType?: "text" | "image";
  imageData?: {
    path: string;
  };
  tokenUsage?: {
    total_tokens: number;
  };
};

type User = {
  _id: string;
  name: string;
  ai_response_enabled: Boolean;
};

interface ApiResponse {
  data: any[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const PAGE_SIZE = 20;

interface ChatPanelProps {
  userId?: string;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ userId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMessages, setTotalMessages] = useState(0);
  const [isToggled, setIsToggled] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null!);
  const previousTotalRef = useRef(totalMessages);

  const getWhatsAppStyleDate = (timestamp: string): string => {
    const messageDate = new Date(timestamp);
    const today = new Date();
    const msgDateOnly = new Date(
      messageDate.getFullYear(),
      messageDate.getMonth(),
      messageDate.getDate()
    );
    const todayOnly = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    const diffTime = todayOnly.getTime() - msgDateOnly.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays > 1 && diffDays <= 7) {
      const weekdays = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      return weekdays[messageDate.getDay()];
    }
    const options: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    };
    return messageDate.toLocaleDateString("en-GB", options);
  };

  const fetchUser = async () => {
    if (!userId) return;
    try {
      const res = await ApiHandler<{ data: User }>({
        method: "GET",
        url: `/admin/users/${userId}`,
      });
      setUser(res.data);
    } catch (err) {
      console.error("Failed to fetch user info", err);
    }
  };

  const sendMessage = async () => {
    if (!messageText.trim() || !userId || sendingMessage) return;
    setSendingMessage(true);
    try {
      const response = await ApiHandler({
        method: "POST",
        url: `/admin/chat/${userId}`,
        data: { message: messageText.trim() },
      });
      setMessageText("");
      await loadMoreMessages(1, true);
      if (response.status === 428) {
        await fetchUser();
      }
    } catch (error: any) {
      console.error("Failed to send message:", error);
      toast.error(error?.response?.data?.message);
      if (error.response?.status === 428) {
        await fetchUser();
      }
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    const newText = messageText + emoji;
    setMessageText(newText);
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(newText.length, newText.length);
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  };

  // ----------- UPDATED BLOCK --------------
  const loadMoreMessages = useCallback(
    async (page = 1, isNewSearch = false) => {
      if (isLoadingRef.current || !userId) return;

      if (!isNewSearch && page > totalPages && totalPages > 0) {
        setHasMore(false);
        return;
      }

      isLoadingRef.current = true;
      setLoading(true);
      const prevScrollHeight = containerRef.current?.scrollHeight || 0;

      try {
        const response = await ApiHandler<ApiResponse>({
          method: "GET",
          url: `/admin/chat/${userId}`,
          params: { limit: PAGE_SIZE, page },
        });

        const { data: rawMessages, pagination } = response;

        if (!rawMessages || rawMessages.length === 0) {
          if (page === 1) setMessages([]);
          setHasMore(false);
          setTotalPages(pagination.totalPages);
          setCurrentPage(pagination.page);
          setTotalMessages(pagination.total);
        } else {
          // Dynamically select mapping logic based on presence of 'role'
          const mappedMessages: Message[] = rawMessages
            .map((msg: any): Message => {
              if (msg.role) {
                // New format: role-based
                return {
                  id: msg._id,
                  sender: msg.role === "assistant" ? "ai" : "user",
                  content: msg.role === "user" ? msg.userMessage : msg.aiReply,
                  timestamp: msg.timestamp,
                  messageType: msg.messageType || "text",
                  imageData: msg.imageData,
                  tokenUsage: msg.tokenUsage,
                };
              } else {
                // Old format: previous inference logic
                const isUser = !!msg.userMessage || msg.messageType === "image";
                return {
                  id: msg._id,
                  sender: isUser ? "user" : "ai",
                  content: isUser ? msg.userMessage : msg.aiReply,
                  timestamp: msg.timestamp,
                  messageType: msg.messageType || "text",
                  imageData: msg.imageData,
                  tokenUsage: msg.tokenUsage || 0,
                };
              }
            })
            .sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            );

          setMessages((prev) => {
            if (isNewSearch || page === 1) return mappedMessages;
            const existingIds = new Set(prev.map((m) => m.id));
            const newUnique = mappedMessages.filter(
              (msg) => !existingIds.has(msg.id)
            );
            return [...newUnique, ...prev];
          });

          setTotalPages(pagination.totalPages);
          setCurrentPage(pagination.page);
          setTotalMessages(pagination.total);
          setHasMore(pagination.page < pagination.totalPages);

          if (!isNewSearch && page > 1 && containerRef.current) {
            setTimeout(() => {
              if (containerRef.current) {
                const newScrollHeight = containerRef.current.scrollHeight;
                containerRef.current.scrollTop =
                  newScrollHeight - prevScrollHeight;
              }
            }, 50);
          }
        }
      } catch (error) {
        console.error("Failed to load messages:", error);
      } finally {
        setLoading(false);
        setInitialLoad(false);
        isLoadingRef.current = false;
      }
    },
    [userId, totalPages]
  );

  // ----------- END UPDATED BLOCK --------------

  useEffect(() => {
    if (userId) loadMoreMessages(1, true);
  }, [userId]);

  useEffect(() => {
    if (userId) fetchUser();
  }, [userId]);

  useEffect(() => {
    if (
      containerRef.current &&
      messages.length > 0 &&
      (initialLoad || currentPage === 1)
    ) {
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [messages, initialLoad, currentPage]);

  useEffect(() => {
    previousTotalRef.current = totalMessages;
  }, [totalMessages]);

  useEffect(() => {
    if (!userId || !user || isToggled) return;

    const checkNewMessages = async () => {
      try {
        const response = await ApiHandler<ApiResponse>({
          method: "GET",
          url: `/admin/chat/${userId}`,
          params: { limit: 1, page: 1 },
        });

        const newTotal = response.pagination.total;
        const previousTotal = previousTotalRef.current;

        if (newTotal > previousTotal) {
          await loadMoreMessages(1, true);
          previousTotalRef.current = newTotal;
        }
      } catch (error) {
        console.error("Failed to check for new messages:", error);
      }
    };

    checkNewMessages(); // Call once immediately

    const intervalId = setInterval(() => {
      checkNewMessages();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [userId, user, isToggled, loadMoreMessages]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop } = e.currentTarget;
      if (
        scrollTop < 100 &&
        hasMore &&
        !loading &&
        !isLoadingRef.current &&
        !initialLoad
      ) {
        loadMoreMessages(currentPage + 1, false);
      }
    },
    [hasMore, loading, initialLoad, currentPage]
  );

  const formatTimestamp = (isoString: string) => {
    const date = new Date(isoString);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12 || 12;
    return `${hours}:${minutes < 10 ? "0" + minutes : minutes} ${ampm}`;
  };

  const handleChangeAiResponse = async (status: boolean) => {
    setIsToggled(status);
    try {
      await toggleAiResponse({ userId: user?._id, status });
      await fetchUser();
    } catch (error) {
      console.error("Error changing AI response status:", error);
      setIsToggled(!status);
    }
  };

  useEffect(() => {
    if (!user) return;
    if (user?.ai_response_enabled === false) setIsToggled(false);
    else setIsToggled(true);
  }, [user]);

  const shouldShowMessageInput = !isToggled;

  const renderMessageContent = (msg: Message) => {
    if (msg.messageType === "image" && msg.imageData?.path) {
      return (
        <div className="flex flex-col">
          <img
            src={msg?.imageData?.path}
            alt="Shared image"
            className="max-w-full h-auto rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity"
            style={{ maxHeight: "300px", objectFit: "contain" }}
            onClick={() => {
              window.open(msg.imageData?.path, "_blank");
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
              const errorDiv = document.createElement("div");
              errorDiv.className = "text-red-500 text-sm p-2 bg-red-50 rounded";
              errorDiv.textContent = "Failed to load image";
              target.parentNode?.insertBefore(errorDiv, target);
            }}
          />
          {msg.content && <div className="text-sm">{msg.content}</div>}
        </div>
      );
    }
    return msg.content;
  };

  if (!userId) {
    return (
      <div
        className="flex items-center justify-center h-full text-gray-500"
        style={{
          backgroundImage: `url(${chatbackground})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="text-center  bg-opacity-70 p-6 rounded-lg ">
          <div className="text-4xl mb-4">💬</div>
          <p className="text-lg">Select a user to see conversations</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col w-full h-full"
      style={{
        backgroundImage: `url(${chatbackground})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-1 bg-white border-b border-gray-200 ">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-full bg-[#D4D4D4] text-gray-500 mr-3 flex items-center justify-center font-semibold text-lg">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <div className="font-semibold text-lg text-gray-900">
              {user?.name || "User"}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {totalMessages > 0 && (
            <div className="text-sm text-gray-500">
              {messages?.length} of {totalMessages} messages
            </div>
          )}
          <span
            onClick={async () => {
              setRefreshing(true);
              await loadMoreMessages(1, true);
              setRefreshing(false);
            }}
            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
            title="Refresh messages"
          >
            {refreshing ? (
              <i className="fa fa-spinner fa-spin text-lg"></i>
            ) : (
              <i className="fa fa-refresh text-lg"></i>
            )}
          </span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={isToggled}
              onChange={() => handleChangeAiResponse(!isToggled)}
            />
            <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-[#696CFF] transition-all duration-300"></div>
            <div className="absolute left-0.5 top-0.5 bg-white w-5 h-5 rounded-full transition-transform duration-300 transform peer-checked:translate-x-full">
              <p className="text-sm text-gray-500 font-semibold">Ai</p>
            </div>
          </label>
        </div>
      </div>

      {/* Chat Messages */}
      <div
        className={`flex-1 overflow-y-auto p-4 space-y-3 bg-transparent ${
          shouldShowMessageInput ? "pb-2" : ""
        }`}
        ref={containerRef}
        onScroll={handleScroll}
        style={{
          height: shouldShowMessageInput ? "380px" : "450px",
        }}
      >
        {hasMore && !initialLoad && loading && (
          <div
            ref={topSentinelRef}
            className="h-10 flex items-center justify-center text-gray-500 text-sm"
          >
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Loading older messages...
          </div>
        )}

        {!hasMore && messages.length > 0 && !initialLoad && (
          <div className="text-center text-gray-500 text-sm py-2">
            <i className="fas fa-flag text-xs mr-1"></i>
            Beginning of conversation
          </div>
        )}

        {messages.reduce((acc: JSX.Element[], msg, index) => {
          const currentDate = getWhatsAppStyleDate(msg.timestamp);
          const previousDate = messages[index - 1]?.timestamp
            ? getWhatsAppStyleDate(messages[index - 1].timestamp)
            : null;

          if (index === 0 || currentDate !== previousDate) {
            acc.push(
              <div key={`date-${msg.id}`} className="text-center my-4">
                <span className="text-xs px-3 py-1 rounded-full bg-gray-300 text-gray-700 font-medium shadow-sm">
                  {currentDate}
                </span>
              </div>
            );
          }

          acc.push(
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === "ai" ? "justify-end" : "justify-start"
              } mb-2`}
            >
              <div
                className={`max-w-xs md:max-w-md py-3 px-4 rounded-2xl text-sm whitespace-pre-line relative shadow-sm ${
                  msg.sender === "ai"
                    ? "bg-[#696CFF] text-white  text-left rounded-br-md"
                    : " bg-white text-gray-900   text-left border border-gray-200 rounded-bl-md"
                }`}
              >
                <div className="flex items-end justify-between">
                  <div className="flex items-center">
                    <span>{renderMessageContent(msg)}</span>
                  </div>
                </div>
                <div
                  className={`text-xs mt-1 text-right select-none ${
                    msg.sender === "ai" ? "text-blue-100" : "text-gray-500"
                  }`}
                >
                  {formatTimestamp(msg.timestamp)}
                </div>
              </div>
              <div>
                {msg.sender === "user" &&
                  typeof msg.tokenUsage?.total_tokens === "number" &&
                  msg.tokenUsage.total_tokens > 0 && (
                    <span className="inline-flex items-center justify-center text-[10px] font-semibold bg-red-400 text-white px-2.5 py-0.5 rounded-full shadow-sm select-none">
                      {msg.tokenUsage.total_tokens} tokens
                    </span>
                  )}
              </div>
            </div>
          );
          return acc;
        }, [])}

        {initialLoad && loading && (
          <div className="text-center text-gray-500 py-8">
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Loading messages...
          </div>
        )}

        {!loading && messages.length === 0 && !initialLoad && (
          <div className="text-center text-gray-500 mt-16">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-lg">This user has not started chatting yet.</p>
          </div>
        )}
      </div>

      {/* Message Input */}
      {shouldShowMessageInput && (
        <div className="p-1 bg-white border-t border-gray-200 relative">
          <div className="flex items-end space-x-3">
            {/* Emoji Button */}
            <span
              ref={emojiButtonRef}
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-200 mb-1 flex items-center justify-center transition-colors text-gray-600 hover:text-gray-800 disabled:opacity-50"
              aria-disabled={sendingMessage}
            >
              <i className="fas fa-smile text-lg"></i>
            </span>

            {/* Message Input */}
            <div className="flex-1 relative ">
              <textarea
                ref={textareaRef}
                value={messageText}
                onChange={handleTextareaChange}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="w-full px-4 py-3 pr-12 bg-gray-100 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#696CFF] focus:bg-white transition-all duration-200  max-h-[48px] border-0 overflow-y-auto"
                rows={1}
                disabled={sendingMessage}
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              />
              <style>{`
                textarea::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
            </div>

            {/* Send Button */}
            <button
              onClick={sendMessage}
              disabled={!messageText.trim() || sendingMessage}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
                messageText.trim() && !sendingMessage
                  ? "bg-blue-500 hover:bg-blue-600 text-white shadow-lg hover:shadow-xl"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {sendingMessage ? (
                <i className="fas fa-spinner fa-spin text-sm"></i>
              ) : (
                <i className="fas fa-paper-plane text-sm"></i>
              )}
            </button>
          </div>
          {/* Emoji Picker */}
          <EmojiPicker
            isOpen={showEmojiPicker}
            onClose={() => setShowEmojiPicker(false)}
            onEmojiSelect={handleEmojiSelect}
            anchorRef={emojiButtonRef}
          />
        </div>
      )}
    </div>
  );
};

export default ChatPanel;
