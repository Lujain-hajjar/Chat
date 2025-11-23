import { useState } from "react";
import Person from "./Persons/Person";
import Groups from "./Groups/Groups";
import "./Person&gGroups.css";

// أنواع منفصلة لكل مكون
interface PersonItem {
  type: "person";
  id: number | string;
  name: string;
  profileImage?: string;
  data?: any;
}

interface AIItem {
  type: "ai";
  id: number | string;
  name: string;
  isAI: boolean;
  data?: any;
}

interface GroupItem {
  type: "group";
  id: number;
  name: string;
  members?: any[];
  data?: any;
}

type ActiveItem = PersonItem | AIItem | GroupItem;

interface PersonGroupsProps {
  onSelectChat: (item: ActiveItem) => void;
  newMessageSent: number;
}

const Person_gGroups = ({
  onSelectChat,
  newMessageSent,
}: PersonGroupsProps) => {
  const [activeItem, setActiveItem] = useState<ActiveItem | null>(null);

  const handleItemClick = (item: ActiveItem) => {
    setActiveItem(item);

    if (onSelectChat) {
      onSelectChat(item);
    }
  };

  const handleDeactivate = () => {
    setActiveItem(null);
  };

  // تحويل النوع ليتوافق مع Groups
  const groupActiveItem = activeItem?.type === "group" ? activeItem : null;

  return (
    <>
      <Groups
        activeItem={groupActiveItem}
        onItemClick={handleItemClick}
        onDeactivate={handleDeactivate}
      />
      <Person
        activeItem={activeItem}
        onItemClick={handleItemClick}
        onDeactivate={handleDeactivate}
        newMessageSent={newMessageSent}
      />
    </>
  );
};

export default Person_gGroups;