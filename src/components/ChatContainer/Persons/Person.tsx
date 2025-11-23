import { useState, useEffect, useCallback } from "react";
import "./Person.css";

interface User {
  id: number | string;
  username: string;
  profileImage: string;
  position?: string;
  email?: string;
  phone?: string;
  address?: string;
  isAI?: boolean;
}

interface Message {
  id: number | string;
  message: string;
  image?: string;
  timestamp: number;
  fromUser?: number;
  toUser?: number;
}

interface ActiveItem {
  type: "person" | "ai" | "group";
  id: number | string;
  name: string;
  profileImage?: string;
  isAI?: boolean;
  data?: any;
}

interface PersonProps {
  activeItem: ActiveItem | null;
  onItemClick: (item: ActiveItem) => void;
  onDeactivate: () => void;
  newMessageSent: number;
}

const Person = ({ activeItem, onItemClick, onDeactivate, newMessageSent }: PersonProps) => {
  const [users, setUsers] = useState<User[]>([]);
  const [showAll, setShowAll] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [lastMessages, setLastMessages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (newMessageSent && newMessageSent > 0) {
      refreshLastMessages();
    }
  }, [newMessageSent]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/chatSystem/users/list");
      const data: User[] = await response.json();
      const filteredUsers = data.filter((user) => user.id !== 5);

      const usersWithAI: User[] = [
        {
          id: "ai-assistant",
          username: "AI Assistant",
          profileImage:
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAMAAABF0y+mAAAAMFBMVEVHcExNa/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5Na/5glKuKAAAAD3RSTlMA05QmPhvxp+O+dGJWhBD9rd47AAAA0UlEQVQokcWR2RbDIAhEARXXhP//26IYY9o+9pzOQ9C5LkwE+K9CiaTllIfrCJkRReTUWRMyu/VPlKU+rVodOJ+TTvBmwg7Aa83djAAkD3kAXsMg8k6dDehj46LZ9xvZO3+knVIRqaNfSaN4wxGKLWgGr8jjfMRJw/BYM5m6yzKjmYVywL6XzmgRp7N+493WPE3bXltX5nw5ONeFee1941zeqaDivB96vYLGOkby3moO8KSJejfxtPdLG/W82hRslPMBu8rEXOCbQqu1ha/o13oBhAwQQ4gEzPgAAAAASUVORK5CYII=",
          position: "DeepSeek AI",
          email: "ai@assistant.com",
          phone: "N/A",
          address: "Cloud-based AI Service",
          isAI: true,
        },
        ...filteredUsers,
      ];

      setUsers(usersWithAI);

      const realUsers = usersWithAI.filter((user) => !user.isAI);
      await fetchLastMessages(realUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLastMessages = async (usersList: User[]) => {
    const messages: Record<string, string> = {};

    const promises = usersList.map(async (user) => {
      try {
        const lastMessage = await fetchUserLastMessage(user.id);
        messages[user.id] = lastMessage;
      } catch (error) {
        console.error(`Error fetching messages for user ${user.id}:`, error);
        messages[user.id] = "Error loading messages";
      }
    });

    await Promise.all(promises);
    setLastMessages(messages);
  };

  const fetchUserLastMessage = async (userId: number | string): Promise<string> => {
    try {
      const response = await fetch(`/api/chatSystem/chatByUserId/${userId}`);
      if (!response.ok) throw new Error("Network response was not ok");

      const chatData: Message[] = await response.json();

      if (chatData && chatData.length > 0) {
        const sortedMessages = chatData.sort(
          (a: Message, b: Message) => b.timestamp - a.timestamp
        );
        const lastMessage = sortedMessages[0];
        return formatLastMessage(lastMessage);
      } else {
        return "No messages yet";
      }
    } catch (error) {
      console.error(`Error fetching messages for user ${userId}:`, error);
      return "Error loading messages";
    }
  };

  const refreshLastMessages = useCallback(async () => {
    if (users.length === 0) return;

    setLoading(true);
    try {
      const updatedMessages: Record<string, string> = { ...lastMessages };

      const realUsers = users.filter((user) => !user.isAI);
      const promises = realUsers.map(async (user) => {
        try {
          const lastMessage = await fetchUserLastMessage(user.id);
          updatedMessages[user.id] = lastMessage;
        } catch (error) {
          console.error(`Error updating messages for user ${user.id}:`, error);
        }
      });

      await Promise.all(promises);
      setLastMessages(updatedMessages);
    } catch (error) {
      console.error("Error refreshing last messages:", error);
    } finally {
      setLoading(false);
    }
  }, [users, lastMessages]);

  const refreshUserLastMessage = async (userId: number | string) => {
    try {
      if (userId === "ai-assistant") return;

      const lastMessage = await fetchUserLastMessage(userId);
      setLastMessages((prev) => ({
        ...prev,
        [userId]: lastMessage,
      }));
    } catch (error) {
      console.error(`Error updating message for user ${userId}:`, error);
    }
  };

  const formatLastMessage = (message: Message): string => {
    if (!message) return "";

    let formattedMessage = "";

    if (message.image) {
      formattedMessage = "📷 Image";
    } else if (message.message) {
      const maxLength = 30;
      if (message.message.length > maxLength) {
        formattedMessage = message.message.substring(0, maxLength) + "...";
      } else {
        formattedMessage = message.message;
      }
    }

    return formattedMessage;
  };

  const displayedUsers = showAll ? users : users.slice(0, 3);

  const handleUserCardClick = async (user: User) => {
    if (user.isAI) {
      const aiChatData: ActiveItem = {
        type: "ai",
        id: user.id,
        name: user.username,
        profileImage: user.profileImage,
        isAI: true,
        data: user,
      };
      onItemClick(aiChatData);
    } else {
      const userData: ActiveItem = {
        type: "person",
        id: user.id,
        name: user.username,
        profileImage: user.profileImage,
        data: user,
      };

      await refreshUserLastMessage(user.id);

      onItemClick(userData);
    }
  };

  const handleUserImageClick = (user: User, e: React.MouseEvent) => {
    e.stopPropagation();

    if (user.isAI) {
      return;
    }

    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    onDeactivate();
  };

  const isUserActive = (user: User): boolean => {
    return (
      activeItem !== null &&
      ((activeItem.type === "person" && activeItem.id === user.id) ||
        (activeItem.type === "ai" && activeItem.id === user.id))
    );
  };

  const getDisplayLastMessage = (user: User): string => {
    if (user.isAI) {
      return "Chat with AI Assistant";
    }
    return lastMessages[user.id] || "No messages yet";
  };

  if (loading && users.length === 0) {
    return (
      <div className="person-container">
        <h2>Person & AI</h2>
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="person-container">
      <h2>Person & AI</h2>

      <div className="users-grid">
        {displayedUsers.map((user) => (
          <div
            key={user.id}
            className={`user-card ${isUserActive(user) ? "active" : ""} ${
              user.isAI ? "ai-user-card" : ""
            }`}
            onClick={() => handleUserCardClick(user)}
          >
            <div className="user-avatar-container">
              <img
                src={user.profileImage}
                alt={user.username}
                className={`user-image ${user.isAI ? "ai-avatar" : ""}`}
                onClick={(e) => handleUserImageClick(user, e)}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = user.isAI
                    ? "/ai-default-avatar.png"
                    : "/default-avatar.png";
                }}
              />
              {user.isAI && <div className="ai-online-indicator"></div>}
            </div>
            <div className="user-info">
              <div className="user-name-container">
                <h3 className="user-name">{user.username}</h3>
                {user.isAI && <span className="ai-badge">AI</span>}
              </div>
              <p className="last-message">{getDisplayLastMessage(user)}</p>
            </div>
          </div>
        ))}
      </div>

      {users.length > 3 && (
        <div className="show-all-container">
          <button className="show-all-btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : `Show All `}
          </button>
        </div>
      )}

      {showModal && selectedUser && !selectedUser.isAI && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeModal}>
              ×
            </button>

            <div className="modal-header">
              <img
                src={selectedUser.profileImage}
                alt={selectedUser.username}
                className="modal-user-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/default-avatar.png";
                }}
              />
              <div className="modal-user-basic-info">
                <h2>{selectedUser.username}</h2>
                <p className="modal-user-position">{selectedUser.position}</p>
              </div>
            </div>

            <div className="modal-details">
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{selectedUser.email}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{selectedUser.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Address:</span>
                <span className="detail-value">{selectedUser.address}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Person;