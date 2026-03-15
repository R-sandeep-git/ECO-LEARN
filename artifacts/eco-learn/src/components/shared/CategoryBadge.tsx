import { CATEGORY_META } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";

export function CategoryBadge({ category, className = "" }: { category: string, className?: string }) {
  const meta = CATEGORY_META[category];
  if (!meta) return <Badge variant="outline">{category}</Badge>;

  const Icon = meta.icon;

  return (
    <Badge variant="secondary" className={`${meta.bg} ${meta.color} hover:${meta.bg} border-transparent font-semibold shadow-none ${className}`}>
      <Icon className="w-3.5 h-3.5 mr-1.5" />
      {meta.label}
    </Badge>
  );
}
