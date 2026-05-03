import OptionCard from "@/components/option-card";

export default function OptionGrid({
  options,
  group,
  selectedId,
  onSelect,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {options.map((option) => (
        <OptionCard
          key={option.id}
          option={option}
          group={group}
          selected={selectedId === option.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
