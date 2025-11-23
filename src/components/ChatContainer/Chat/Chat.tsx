import { useState, useEffect, useRef } from "react";
import "./Chat.css";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { sendMessageToAI, getFallbackResponse } from "../services/aiService";

const Chat = ({
  selectedChat,
  onBack,
  showBackButton,
  currentUserId = 5,
  onMessageSent,
}) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userData, setUserData] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (selectedChat) {
      if (selectedChat.type === "person") {
        fetchUserData(selectedChat.id);
        fetchMessages(selectedChat.id);
      } else if (selectedChat.type === "group") {
        if (selectedChat.members && selectedChat.members.length > 0) {
          setGroupMembers(selectedChat.members);
        } else {
          fetchGroupMembers(selectedChat.id);
        }
        fetchGroupMessages(selectedChat.id);
      } else if (selectedChat.type === "ai") {
        loadAIConversation();
      }
    }
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadAIConversation = () => {
    try {
      const savedConversation = localStorage.getItem("ai_conversation");
      if (savedConversation) {
        const parsedMessages = JSON.parse(savedConversation);
        setMessages(
          parsedMessages.map((msg) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }))
        );
      } else {
        setMessages([
          {
            id: "ai-welcome",
            message:
              "مرحباً! أنا مساعدك الذكي الممثل بـ DeepSeek. كيف يمكنني مساعدتك اليوم؟\n\nHello! I'm your AI assistant powered by DeepSeek. How can I help you today?",
            isOwn: false,
            isAI: true,
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      console.error("Error loading AI conversation:", error);
    }
  };

  const saveAIConversation = (updatedMessages) => {
    try {
      localStorage.setItem("ai_conversation", JSON.stringify(updatedMessages));
    } catch (error) {
      console.error("Error saving AI conversation:", error);
    }
  };

  const fetchUserData = async (userId) => {
    try {
      const response = await fetch(`/api/chatSystem/user/${userId}`);
      const data = await response.json();
      setUserData(data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const fetchGroupMembers = async (groupId) => {
    try {
      const response = await fetch(`/api/chatSystem/group/${groupId}/members`);
      const data = await response.json();
      setGroupMembers(data);
    } catch (error) {
      console.error("Error fetching group members:", error);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await fetch(`/api/chatSystem/chatByUserId/${userId}`);
      const data = await response.json();

      const processedMessages = data.map((message) => ({
        ...message,
        isOwn: message.fromUser === currentUserId,
        timestamp: new Date(message.timestamp),
      }));

      setMessages(processedMessages);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const response = await fetch(`/api/chatSystem/group/${groupId}/messages`);
      const data = await response.json();

      const processedMessages = data.map((message) => ({
        ...message,
        isOwn: message.fromUser === currentUserId,
        timestamp: new Date(message.timestamp),
      }));

      setMessages(processedMessages);
    } catch (error) {
      console.error("Error fetching group messages:", error);
      setMessages([]);
    }
  };

  const prepareConversationHistory = () => {
    return messages
      .filter((msg) => !msg.isTypingIndicator && msg.message.trim())
      .slice(-15) 
      .map((msg) => ({
        role: msg.isOwn ? "user" : "assistant",
        content: msg.message,
      }));
  };

 
  const sendMessageToAIAssistant = async (message) => {
    setIsAIThinking(true);

    try {
      const conversationHistory = prepareConversationHistory();

      console.log("📤 Sending to AI:", {
        message,
        historyLength: conversationHistory.length,
        fullHistory: conversationHistory,
      });

      const aiResponse = await sendMessageToAI(message, conversationHistory, {
        systemPrompt: getSystemPrompt().content,
        temperature: 0.8,
        maxTokens: 1500,
        useCache: true,
      });

      const aiMessage = {
        id: `ai-${Date.now()}`,
        message: aiResponse,
        isOwn: false,
        isAI: true,
        timestamp: new Date(),
      };

      setMessages((prev) => {
        const updatedMessages = [
          ...prev.filter((msg) => !msg.isTypingIndicator),
          aiMessage,
        ];
        saveAIConversation(updatedMessages);
        return updatedMessages;
      });
    } catch (error) {
      console.error("Error getting AI response:", error);

      const fallbackMessage = {
        id: `ai-fallback-${Date.now()}`,
        message: `🤖 ${getFallbackResponse(
          message
        )}\n\nI apologize for the technical issue. Please try again in a moment.`,
        isOwn: false,
        isAI: true,
        timestamp: new Date(),
      };

      setMessages((prev) => {
        const updatedMessages = [
          ...prev.filter((msg) => !msg.isTypingIndicator),
          fallbackMessage,
        ];
        saveAIConversation(updatedMessages);
        return updatedMessages;
      });
    } finally {
      setIsAIThinking(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || isSending || isAIThinking)
      return;

    setIsSending(true);

    const newMessageObj = {
      id: Date.now().toString(),
      message: newMessage.trim(),
      isOwn: true,
      timestamp: new Date(),
    };

    if (selectedChat.type === "ai") {
      setMessages((prev) => {
        const updatedMessages = [...prev, newMessageObj];
        saveAIConversation(updatedMessages);
        return updatedMessages;
      });

      setNewMessage("");
      setIsSending(false);

      await sendMessageToAIAssistant(newMessage.trim());
    } else {
      try {
        let url = "";
        let body = {};

        if (selectedChat.type === "person") {
          url = "/api/chatSystem/chat/add";
          body = {
            toUser: selectedChat.id,
            message: newMessage,
            fromUser: currentUserId,
          };
        } else if (selectedChat.type === "group") {
          url = "/api/chatSystem/messages/send-group";
          body = {
            groupId: selectedChat.id,
            message: newMessage,
            fromUser: currentUserId,
          };
        }

        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });

        if (response.ok) {
          setNewMessage("");

          await refreshData();

          if (onMessageSent) {
            onMessageSent();
          }
        } else {
          console.error("Failed to send message");
        }
      } catch (error) {
        console.error("Error sending message:", error);
      } finally {
        setIsSending(false);
      }
    }
  };

  const refreshData = async () => {
    if (!selectedChat) return;

    try {
      if (selectedChat.type === "person") {
        await Promise.all([
          fetchMessages(selectedChat.id),
          fetchUserData(selectedChat.id),
        ]);
      } else if (selectedChat.type === "group") {
        await Promise.all([
          fetchGroupMessages(selectedChat.id),
          fetchGroupMembers(selectedChat.id),
        ]);
      }
    } catch (error) {
      console.error("Error refreshing data:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearAIConversation = () => {
    if (selectedChat?.type === "ai") {
      setMessages([
        {
          id: "ai-welcome",
          message:
            "مرحباً! أنا مساعدك الذكي الممثل بـ DeepSeek. كيف يمكنني مساعدتك اليوم؟\n\nHello! I'm your AI assistant powered by DeepSeek. How can I help you today?",
          isOwn: false,
          isAI: true,
          timestamp: new Date(),
        },
      ]);
      localStorage.removeItem("ai_conversation");
    }
  };

  if (!selectedChat) {
    return (
      <div className="chat-placeholder">
        <div className="placeholder-content">
          <h3>Select a chat to start messaging</h3>
          <p>Choose a person, group, or AI assistant from the list</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat">
      <ChatHeader
        selectedChat={selectedChat}
        onBack={onBack}
        showBackButton={showBackButton}
        userData={userData}
        groupMembers={groupMembers}
       
      />

      <ChatMessages
        messages={messages}
        selectedChat={selectedChat}
        messagesEndRef={messagesEndRef}
        currentUserId={currentUserId}
        isAIThinking={isAIThinking}
      />

      <ChatInput
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        sendMessage={sendMessage}
        handleKeyPress={handleKeyPress}
        selectedChat={selectedChat}
        isSending={isSending || isAIThinking}
        placeholder={isAIThinking ? "AI is thinking..." : "Type a message..."}
        onClearConversation={
          selectedChat.type === "ai" ? clearAIConversation : null
        }
      />
    </div>
  );
};

export default Chat;
