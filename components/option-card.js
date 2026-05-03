import {
  Factory,
  CreditCard,
  Car,
  ShoppingCart,
  Heart,
  GraduationCap,
  Plane,
  Building2,
  Settings,
  Globe,
  Cloud,
  Smartphone,
  Database,
} from "lucide-react";

const iconMap = {
  Factory,
  CreditCard,
  Car,
  ShoppingCart,
  Heart,
  GraduationCap,
  Plane,
  Building2,
  Settings,
  Globe,
  Cloud,
  Smartphone,
  Database,
};

export default function OptionCard({
  option,
  group,
  selected,
  onSelect,
}) {
  const Icon = iconMap[option.icon] ?? Settings;
  const isIndustry = group === "industry";
  const iconClassName = isIndustry ? "text-blue-600" : "text-green-600";
  const selectedClassName = isIndustry
    ? "border-blue-500 bg-blue-50"
    : "border-green-500 bg-green-50";

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(option)}
      className={[
        "rounded-lg border-2 p-4 text-left transition-all",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500",
        selected ? selectedClassName : "border-gray-200 hover:border-gray-300",
      ].join(" ")}
    >
      <Icon
        className={`mb-2 h-8 w-8 ${iconClassName}`}
        strokeWidth={2}
        aria-hidden="true"
      />
      <h3 className="mb-1 font-semibold text-gray-900">{option.title}</h3>
      <p className="text-sm text-gray-600">{option.description}</p>
    </button>
  );
}
