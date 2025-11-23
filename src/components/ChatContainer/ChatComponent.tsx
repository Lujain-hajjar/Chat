import "./ChatComponent.css";
import Header from "./Header/Header";
import Person_gGroups from "./Person&gGroups";
import Chat from "./Chat/Chat";
import { useState } from "react";

const ChatComponent = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [messageSentTrigger, setMessageSentTrigger] = useState(0);

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);
    setShowChat(true);
  };

  const handleBackToContacts = () => {
    setShowChat(false);
    setSelectedChat(null);
  };

  const handleMessageSent = () => {
    setMessageSentTrigger((prev) => prev + 1);
  };

  return (
    <>
      <div className="ChatComponent">
        <Header />
        <div className="chatsection">
          <div
            className={`person-groups-container ${
              showChat ? "hidden-on-mobile" : ""
            }`}
          >
            <Person_gGroups 
              onSelectChat={handleSelectChat} 
              newMessageSent={messageSentTrigger}  
            />
          </div>

          <div className={`chat-container ${showChat ? "show-on-mobile" : ""}`}>
            <Chat
              selectedChat={selectedChat}
              onBack={handleBackToContacts}
              showBackButton={showChat}
              onMessageSent={handleMessageSent}  
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatComponent;