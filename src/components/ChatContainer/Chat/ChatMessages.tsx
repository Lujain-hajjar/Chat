import "./Chat.css";

const ChatMessages = ({
  messages,
  selectedChat,
  messagesEndRef,
  currentUserId,
  isAIThinking, 
}) => {
  const groupMessagesByDate = () => {
    const groups = {};

    messages.forEach((message) => {
      const date = message.timestamp.toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });

    return groups;
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (timestamp) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (timestamp.toDateString() === today.toDateString()) {
      return "Today";
    } else if (timestamp.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return timestamp.toLocaleDateString([], {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
  };

  const shouldShowSenderAvatar = (message, index, dateMessages) => {
    if (selectedChat.type !== "group" || message.isOwn || message.isAI) {
      return false;
    }

    const isFirstMessageFromSender =
      dateMessages.findIndex((msg) => msg.fromUser === message.fromUser) ===
      index;

    return isFirstMessageFromSender;
  };

  const renderThinkingIndicator = () => (
    <div className="message other-message message-ai">
      <div className="message-content">
        <div className="thinking-indicator">
          <span>AI is thinking</span>
          <div className="thinking-dots">
            <div className="thinking-dot"></div>
            <div className="thinking-dot"></div>
            <div className="thinking-dot"></div>
          </div>
        </div>
      </div>
    </div>
  );

  const messageGroups = groupMessagesByDate();

  if (messages.length === 0 && !isAIThinking) {
    return (
      <div className="chat-messages">
        <div className="no-messages">
          {selectedChat.type === "ai" ? (
            <div className="ai-welcome-message">
              <h3>👋 Welcome to AI Assistant!</h3>
              <p>I'm powered by DeepSeek AI. How can I help you today?</p>
              <div className="ai-suggestions">
                <p>Try asking me:</p>
                <ul>
                  <li>"What can you help me with?"</li>
                  <li>"Explain quantum computing"</li>
                  <li>"Help me write an email"</li>
                  <li>"Tell me a joke"</li>
                </ul>
              </div>
            </div>
          ) : (
            <p>No messages yet. Start the conversation!</p>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>
    );
  }

  return (
    <div className="chat-messages">
      {Object.entries(messageGroups).map(([date, dateMessages]) => (
        <div key={date} className="message-date-group">
          <div className="date-divider">
            <span className="divider-line"></span>
            <span className="date-text">{formatDate(new Date(date))}</span>
            <span className="divider-line"></span>
          </div>

          {dateMessages.map((message, index) => (
            <div
              key={message.id}
              className={`message ${
                message.isOwn ? "own-message" : "other-message"
              } ${message.image ? "message-with-image" : ""} ${
                message.isAI ? "message-ai" : ""
              }`}
            >
              {shouldShowSenderAvatar(message, index, dateMessages) && (
                <img
                  src={message.senderProfileImage || "/default-avatar.png"}
                  alt="sender"
                  className="message-sender-avatar"
                  onError={(e) => {
                    e.target.src = "/default-avatar.png";
                  }}
                />
              )}

              <div className="message-content">
                {shouldShowSenderAvatar(message, index, dateMessages) && (
                  <span className="sender-name">
                    {message.senderName || `User ${message.fromUser}`}
                  </span>
                )}

                {message.isAI && !message.isOwn && (
                  <span className="sender-name ai-name">🤖 AI Assistant</span>
                )}

                {message.image ? (
                  <div className="message-image-container">
                    <img
                      src={message.image}
                      alt="sent"
                      className="message-image"
                      loading="lazy"
                    />
                    {message.message && (
                      <p className="message-caption">{message.message}</p>
                    )}
                    <span className="message-time image-time">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="message-text">{message.message}</p>
                    <span className="message-time">
                      {formatTime(message.timestamp)}
                    </span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}

      {isAIThinking && renderThinkingIndicator()}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
