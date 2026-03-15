import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetResources } from "@workspace/api-client-react";
import { Search, ExternalLink, BookOpen, Video, FileText, Wrench, Globe } from "lucide-react";
import { CategoryBadge } from "@/components/shared/CategoryBadge";

const TYPE_ICONS: Record<string, any> = {
  article: FileText,
  video: Video,
  guide: BookOpen,
  tool: Wrench,
  website: Globe,
};

const TYPE_COLORS: Record<string, string> = {
  article: "bg-blue-100 text-blue-700",
  video: "bg-red-100 text-red-700",
  guide: "bg-green-100 text-green-700",
  tool: "bg-yellow-100 text-yellow-700",
  website: "bg-purple-100 text-purple-700",
};

const CATEGORIES = ["all", "renewable_energy", "waste_reduction", "eco_lifestyle", "water_conservation", "sustainable_food"];
const TYPES = ["all", "article", "video", "guide", "tool", "website"];

export default function Resources() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");

  const { data, isLoading } = useGetResources({
    category: selectedCategory !== "all" ? selectedCategory : undefined,
    type: selectedType !== "all" ? selectedType : undefined,
    search: search || undefined,
  });

  const resources = data?.resources ?? [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Resource Library</h1>
          <p className="text-muted-foreground">Curated articles, guides, tools and videos to deepen your sustainable living knowledge.</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search resources..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="text-sm font-medium text-muted-foreground self-center mr-1">Category:</span>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors capitalize ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                  }`}
                >
                  {cat === "all" ? "All" : cat.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-muted-foreground mr-1">Type:</span>
            {TYPES.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors capitalize ${
                  selectedType === type
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                }`}
              >
                {type === "all" ? "All" : type}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {!isLoading && (
          <p className="text-sm text-muted-foreground mb-4">{resources.length} resource{resources.length !== 1 ? "s" : ""} found</p>
        )}

        {/* Resources Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No resources found</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map(resource => {
              const Icon = TYPE_ICONS[resource.type] ?? Globe;
              const typeColor = TYPE_COLORS[resource.type] ?? "bg-gray-100 text-gray-700";
              return (
                <a
                  key={resource.id}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:border-primary/30 transition-all duration-200 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className={`p-2.5 rounded-xl ${typeColor} shrink-0`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-0.5 shrink-0" />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
                      {resource.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3">{resource.description}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <CategoryBadge category={resource.category} />
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${typeColor}`}>
                      {resource.type}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
