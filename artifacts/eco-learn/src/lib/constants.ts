import { 
  Leaf, 
  Sun, 
  Recycle, 
  Droplets, 
  Utensils, 
  BookOpen, 
  Video, 
  FileText, 
  Wrench, 
  Globe 
} from "lucide-react";
import type { ElementType } from "react";
import { 
  LessonCategory, 
  LessonDifficulty, 
  ResourceType 
} from "@workspace/api-client-react";

export const CATEGORY_META: Record<string, { label: string, icon: ElementType, color: string, bg: string }> = {
  [LessonCategory.renewable_energy]: { 
    label: "Renewable Energy", 
    icon: Sun, 
    color: "text-amber-600", 
    bg: "bg-amber-100 dark:bg-amber-900/30" 
  },
  [LessonCategory.waste_reduction]: { 
    label: "Waste Reduction", 
    icon: Recycle, 
    color: "text-emerald-600", 
    bg: "bg-emerald-100 dark:bg-emerald-900/30" 
  },
  [LessonCategory.eco_lifestyle]: { 
    label: "Eco Lifestyle", 
    icon: Leaf, 
    color: "text-primary", 
    bg: "bg-primary/10" 
  },
  [LessonCategory.water_conservation]: { 
    label: "Water Conservation", 
    icon: Droplets, 
    color: "text-blue-500", 
    bg: "bg-blue-100 dark:bg-blue-900/30" 
  },
  [LessonCategory.sustainable_food]: { 
    label: "Sustainable Food", 
    icon: Utensils, 
    color: "text-orange-500", 
    bg: "bg-orange-100 dark:bg-orange-900/30" 
  },
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  [LessonDifficulty.beginner]: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
  [LessonDifficulty.intermediate]: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  [LessonDifficulty.advanced]: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800",
};

export const RESOURCE_TYPE_META: Record<string, { label: string, icon: ElementType }> = {
  [ResourceType.article]: { label: "Article", icon: FileText },
  [ResourceType.video]: { label: "Video", icon: Video },
  [ResourceType.guide]: { label: "Guide", icon: BookOpen },
  [ResourceType.tool]: { label: "Tool", icon: Wrench },
  [ResourceType.website]: { label: "Website", icon: Globe },
};
