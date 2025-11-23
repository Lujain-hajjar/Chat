import LeftSide from "./LeftSide";
import RightSide from "./RightSide";
import "./Sidebar.css";

const Sidebar = () => {
  return (
    <div className="sidebar-container">
      <LeftSide />
      <RightSide />
    </div>
  );
};

export default Sidebar;