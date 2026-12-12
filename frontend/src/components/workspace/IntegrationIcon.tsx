import {
  Briefcase,
  Calendar,
  FileText,
  Layers,
  Video,
} from "lucide-react";
import {
  GmailIcon,
  GoogleMeetIcon,
  SlackIcon,
  ZoomIcon,
} from "@/components/ui/BrandIcons";

export function IntegrationIcon({
  slug,
  className = "h-5 w-5",
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case "gmail":
      return <GmailIcon className={className} />;
    case "slack":
      return <SlackIcon className={className} />;
    case "zoom":
      return <ZoomIcon className={className} />;
    case "google-meet":
      return <GoogleMeetIcon className={className} />;
    case "google-calendar":
      return <Calendar className={`${className} text-sky-400`} />;
    case "microsoft-teams":
      return <Video className={`${className} text-indigo-400`} />;
    case "hubspot":
      return <Briefcase className={`${className} text-orange-400`} />;
    case "notion":
      return <FileText className={`${className} text-zinc-200`} />;
    case "linear":
      return <Layers className={`${className} text-violet-400`} />;
    default:
      return <Layers className={`${className} text-violet-400`} />;
  }
}
