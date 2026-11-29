interface ChatChipRowProps {
  items: string[];
  onSelect: (value: string) => void;
  className: string;
}

const ChatChipRow = ({ items, onSelect, className }: ChatChipRowProps) => (
  <div className={className}>
    {items.map((item) => (
      <button
        key={item}
        onClick={() => onSelect(item)}
        className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/20 bg-primary-subtle px-3 py-1.5 text-xs text-primary transition-colors hover:border-primary"
      >
        {item}
      </button>
    ))}
  </div>
);

export default ChatChipRow;
