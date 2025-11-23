import { useState, useEffect } from "react";
import "./Chat.css";

const ChatHeader = ({
  selectedChat,
  onBack,
  showBackButton,
  userData,
  groupMembers,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);

  const handleImageClick = async () => {
    if (selectedChat.type === "person") {
      setSelectedUser(userData);
      await fetchUserDetails(userData.id);
      setShowModal(true);
    }
  };

  const fetchUserDetails = async (userId) => {
    try {
      const response = await fetch(`/api/chatSystem/user/${userId}`);
      const data = await response.json();
      setUserDetails(data);
    } catch (error) {
      console.error("Error fetching user details:", error);
      setUserDetails(selectedUser);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    setUserDetails(null);
  };

  return (
    <>
      <div className="chat-header">
        <div className="chat-header-left">
          {showBackButton && (
            <button className="back-button" onClick={onBack}>
              ←
            </button>
          )}

          <div className="chat-title-text">
            <span className="chat-name">
              {selectedChat.type === "person"
                ? userData?.username || "Loading..."
                : selectedChat.name}
            </span>

            {selectedChat.type === "group" && (
              <span className="chat-members-count">
                {groupMembers.length} members
              </span>
            )}
          </div>
        </div>

        <div className="chat-header-right">
          {selectedChat.type === "person" ? (
            <img
              src={userData?.profileImage}
              alt={userData?.username}
              className="chat-avatar clickable"
              onClick={handleImageClick}
              onError={(e) => {
                e.target.src = "/default-avatar.png";
              }}
            />
          ) : (
            <div className="group-avatars-stack">
              {groupMembers.slice(0, 3).map((member, index) => (
                <img
                  key={member.id}
                  src={member.profileImage}
                  alt={member.username}
                  className="stacked-avatar clickable"
                  style={{
                    zIndex: 3 - index,
                    transform: `translateX(-${index * 8}px)`,
                  }}
                  onClick={async (e) => {
                    e.stopPropagation();
                    setSelectedUser(member);
                    await fetchUserDetails(member.id);
                    setShowModal(true);
                  }}
                  onError={(e) => {
                    e.target.src = "/default-avatar.png";
                  }}
                />
              ))}
              {groupMembers.length > 3 && (
                <div
                  className="stacked-avatar more-members"
                  style={{ transform: `translateX(-24px)` }}
                >
                  +{groupMembers.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showModal && userDetails && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeModal}>
              ×
            </button>

            <div className="modal-header">
              <img
                src={userDetails.profileImage}
                alt={userDetails.username}
                className="modal-user-image"
                onError={(e) => {
                  e.target.src = "/default-avatar.png";
                }}
              />
              <div className="modal-user-basic-info">
                <h2>{userDetails.username}</h2>
                <p className="modal-user-position">{userDetails.position}</p>
              </div>
            </div>

            <div className="modal-details">
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{userDetails.email}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{userDetails.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Address:</span>
                <span className="detail-value">{userDetails.address}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatHeader;
