import {
  Heart, GraduationCap, Landmark, Activity, Users, Droplets, BookOpen, Radio,
  Utensils, HandHeart, Shield, Coins, Home, Briefcase, Globe, Sparkles,
  Sun, TreePine, Phone, Wrench, Baby, Accessibility, Award, Flame,
  Gift, Compass, Scale, Smile, Building2, Stethoscope, LucideIcon
} from "lucide-react";

export interface CategoryIconDef {
  key: string;
  label: string;
  icon: LucideIcon;
}

export const CATEGORY_ICONS: CategoryIconDef[] = [
  { key: "heart", label: "Charity", icon: Heart },
  { key: "school", label: "Education", icon: GraduationCap },
  { key: "mosque", label: "Masjid", icon: Landmark },
  { key: "medical", label: "Healthcare", icon: Activity },
  { key: "stethoscope", label: "Clinical", icon: Stethoscope },
  { key: "users", label: "Community", icon: Users },
  { key: "water", label: "Water Wells", icon: Droplets },
  { key: "book", label: "Quran & Books", icon: BookOpen },
  { key: "media", label: "Media & Dawah", icon: Radio },
  { key: "food", label: "Food & Iftar", icon: Utensils },
  { key: "relief", label: "Relief & Aid", icon: HandHeart },
  { key: "coins", label: "Zakat & Funds", icon: Coins },
  { key: "home", label: "Shelter & Homes", icon: Home },
  { key: "building", label: "Construction", icon: Building2 },
  { key: "briefcase", label: "Livelihood", icon: Briefcase },
  { key: "baby", label: "Orphans", icon: Baby },
  { key: "accessibility", label: "Special Needs", icon: Accessibility },
  { key: "gift", label: "Sadaqah", icon: Gift },
  { key: "flame", label: "Emergency", icon: Flame },
  { key: "tool", label: "Maintenance", icon: Wrench },
  { key: "award", label: "Youth & Sports", icon: Award },
  { key: "sun", label: "Solar & Energy", icon: Sun },
  { key: "tree", label: "Environment", icon: TreePine },
  { key: "globe", label: "Outreach", icon: Globe },
  { key: "shield", label: "Security & Trust", icon: Shield },
  { key: "scale", label: "Waqf & Legal", icon: Scale },
  { key: "compass", label: "Qibla & Travel", icon: Compass },
  { key: "smile", label: "Welfare", icon: Smile },
  { key: "sparkles", label: "Special Causes", icon: Sparkles },
  { key: "phone", label: "Helpline", icon: Phone },
];
