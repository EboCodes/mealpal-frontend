import { FaUtensils } from "react-icons/fa";

function SectionHeader({ title, icon: Icon = FaUtensils }) {
  return (
    <h3 className="text-xl font-semibold text-pepper flex items-center gap-2 mb-4">
      <Icon className="text-pepper" />
      {title}
    </h3>
  );
}

export default SectionHeader;
