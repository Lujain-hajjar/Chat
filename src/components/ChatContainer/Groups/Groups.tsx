import { useState, useEffect } from "react";
import "./Groups.css";

interface User {
  id: number;
  username: string;
  position: string;
  profileImage: string;
}

interface Group {
  id: number;
  name: string;
  users: number[];
}

interface GroupData {
  type: "group";
  id: number;
  name: string;
  members: User[];
  data: Group;
}

interface GroupsProps {
  activeItem: GroupData | null;
  onItemClick: (groupData: GroupData) => any;
  onDeactivate: () => any;
}

const Groups: React.FC<GroupsProps> = ({ activeItem, onItemClick, onDeactivate }) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [groupMembers, setGroupMembers] = useState<User[]>([]);

  useEffect(() => {
    fetchGroups();
    fetchUsers();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await fetch("/api/chatSystem/groups/list");
      const data = await response.json();
      setGroups(data);
    } catch (error) {
      console.error("Error fetching groups:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/chatSystem/users/list");
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const getGroupInitials = (groupName: string) => {
    return groupName
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getGroupColor = (groupName: string) => {
    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#DDA0DD",
      "#98D8C8",
      "#F7DC6F",
      "#BB8FCE",
      "#85C1E9",
    ];
    const colorIndex = groupName.length % colors.length;
    return colors[colorIndex];
  };

  const getGroupMembers = (groupUsers: number[]) => {
    return users.filter((user) => groupUsers.includes(user.id));
  };

  const getMembersCount = (groupUsers: number[]) => {
    return groupUsers ? groupUsers.length : 0;
  };

  const displayedGroups = showAll ? groups : groups.slice(0, 4);

  const handleGroupCardClick = async (group: Group) => {
    const members = getGroupMembers(group.users);

    const groupData: GroupData = {
      type: "group",
      id: group.id,
      name: group.name,
      members: members,
      data: group,
    };

    onItemClick(groupData);
  };

  const handleAvatarClick = async (group: Group, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedGroup(group);

    const members = getGroupMembers(group.users);
    setGroupMembers(members);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedGroup(null);
    setGroupMembers([]);
    onDeactivate();
  };

  const isGroupActive = (group: Group) => {
    return (
      activeItem && activeItem.type === "group" && activeItem.id === group.id
    );
  };

  return (
    <div className="groups-container">
      <h2>Group</h2>

      <div className="groups-list">
        {displayedGroups.map((group) => (
          <div
            key={group.id}
            className={`group-card ${isGroupActive(group) ? "active" : ""}`}
            onClick={() => handleGroupCardClick(group)}
          >
            <div
              className="group-avatar"
              onClick={(e) => handleAvatarClick(group, e)}
              style={{ color: getGroupColor(group.name) }}
            >
              <span className="group-initials">
                {getGroupInitials(group.name)}
              </span>
            </div>

            <div className="group-info">
              <h3 className="group-name">{group.name}</h3>
              <p className="group-members-count">
                {getMembersCount(group.users)} members
              </p>
            </div>
          </div>
        ))}
      </div>

      {groups.length > 4 && (
        <div className="show-all-container">
          <button className="show-all-btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : "Show All"}
          </button>
        </div>
      )}

      {showModal && selectedGroup && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeModal}>
              ×
            </button>

            <div className="modal-header">
              <div
                className="modal-group-avatar"
                style={{ color: getGroupColor(selectedGroup.name) }}
              >
                <span className="modal-group-initials">
                  {getGroupInitials(selectedGroup.name)}
                </span>
              </div>
              <div className="modal-group-basic-info">
                <h2>{selectedGroup.name}</h2>
                <p className="modal-group-members">
                  {getMembersCount(selectedGroup.users)} members
                </p>
              </div>
            </div>

            <div className="modal-details">
              <div className="members-section">
                <h3 className="members-title">Group Members</h3>
                <div className="members-list">
                  {groupMembers.length > 0 ? (
                    groupMembers.map((member) => (
                      <div key={member.id} className="member-item">
                        <img
                          src={member.profileImage}
                          alt={member.username}
                          className="member-image"
                        />
                        <div className="member-info">
                          <h4 className="member-name">{member.username}</h4>
                          <p className="member-position">{member.position}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-members">
                      <p>No members in this group</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;