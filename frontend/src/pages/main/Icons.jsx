import React from "react"
import {
  Home as LucideHome,
  Compass as LucideCompass,
  Sparkles as LucideSparkles,
  Users as LucideUsers,
  User as LucideUser,
  Search as LucideSearch,
  Mic as LucideMic,
  Bell as LucideBell,
  Star as LucideStar,
  Check as LucideCheck,
  Heart as LucideHeart,
  MessageSquare as LucideMessageSquare,
  Share2 as LucideShare2,
  ChevronRight as LucideChevronRight,
  ArrowLeft as LucideArrowLeft,
  Plus as LucidePlus,
  Trash2 as LucideTrash2,
  RefreshCw as LucideRefreshCw,
  MapPin as LucideMapPin,
  Map as LucideMap,
  Navigation as LucideNavigation,
  Volume2 as LucideVolume2,
  VolumeX as LucideVolumeX,
  AlertTriangle as LucideAlertTriangle,
  DoorOpen as LucideDoorOpen,
  ArrowUpDown as LucideArrowUpDown,
  Car as LucideCar,
  Bus as LucideBus,
  Eye as LucideEye,
  Award as LucideAward,
  Lightbulb as LucideLightbulb,
  SlidersHorizontal as LucideSliders
} from "lucide-react"

export function HomeIcon({ className = "w-5 h-5", on }) {
  return <LucideHome className={`${className} ${on ? "text-blue-600 fill-blue-600" : "text-gray-400"}`} />
}

export function ExploreIcon({ className = "w-5 h-5", on }) {
  return <LucideCompass className={`${className} ${on ? "text-blue-600" : "text-gray-400"}`} />
}

export function CommunityIcon({ className = "w-5 h-5", on }) {
  return <LucideUsers className={`${className} ${on ? "text-blue-600" : "text-gray-400"}`} />
}

export function ProfileIcon({ className = "w-5 h-5", on }) {
  return <LucideUser className={`${className} ${on ? "text-blue-600" : "text-gray-400"}`} />
}

export function SearchIcon({ className = "w-4 h-4 text-gray-400" }) {
  return <LucideSearch className={className} />
}

export function MicIcon({ className = "w-4 h-4 text-blue-600" }) {
  return <LucideMic className={className} />
}

export function BellIcon({ className = "w-5 h-5 text-gray-700" }) {
  return <LucideBell className={className} />
}

export function StarIcon({ className = "w-3.5 h-3.5 text-amber-500 fill-amber-500" }) {
  return <LucideStar className={className} />
}

export function CheckIcon({ className = "w-3.5 h-3.5 text-emerald-600" }) {
  return <LucideCheck className={className} />
}

export function HeartIcon({ className = "w-4 h-4", filled }) {
  return <LucideHeart className={`${className} ${filled ? "text-pink-500 fill-pink-500" : "text-gray-400"}`} />
}

export function CommentIcon({ className = "w-4 h-4 text-gray-400" }) {
  return <LucideMessageSquare className={className} />
}

export function ShareIcon({ className = "w-4 h-4 text-gray-400" }) {
  return <LucideShare2 className={className} />
}

export function NextArrowIcon({ className = "w-4 h-4 text-gray-400" }) {
  return <LucideChevronRight className={className} />
}

export function PlannerIcon({ className = "w-6 h-6 text-white" }) {
  return <LucideSparkles className={className} />
}

export function BackArrowIcon({ className = "w-5 h-5 text-gray-800" }) {
  return <LucideArrowLeft className={className} />
}

export function AddIcon({ className = "w-5 h-5 text-white" }) {
  return <LucidePlus className={className} />
}

export function TrashIcon({ className = "w-4 h-4 text-rose-600" }) {
  return <LucideTrash2 className={className} />
}

export function SwapIcon({ className = "w-4 h-4 text-blue-600" }) {
  return <LucideRefreshCw className={className} />
}

export function MapPinIcon({ className = "w-4 h-4 text-blue-600" }) {
  return <LucideMapPin className={className} />
}

export function MapIcon({ className = "w-4 h-4" }) {
  return <LucideMap className={className} />
}

export function NavigationIcon({ className = "w-5 h-5 text-teal-400" }) {
  return <LucideNavigation className={className} />
}

export function VoiceOnIcon({ className = "w-4 h-4 text-teal-400" }) {
  return <LucideVolume2 className={className} />
}

export function VoiceOffIcon({ className = "w-4 h-4 text-gray-400" }) {
  return <LucideVolumeX className={className} />
}

export function AlertTriangleIcon({ className = "w-4 h-4 text-rose-500" }) {
  return <LucideAlertTriangle className={className} />
}

export function EntranceIcon({ className = "w-5 h-5 text-emerald-700" }) {
  return <LucideDoorOpen className={className} />
}

export function ElevatorIcon({ className = "w-5 h-5 text-emerald-700" }) {
  return <LucideArrowUpDown className={className} />
}

export function ParkingIcon({ className = "w-5 h-5 text-emerald-700" }) {
  return <LucideCar className={className} />
}

export function TransitIcon({ className = "w-5 h-5 text-emerald-700" }) {
  return <LucideBus className={className} />
}

export function VisualAidIcon({ className = "w-5 h-5 text-emerald-700" }) {
  return <LucideEye className={className} />
}

export function AwardIcon({ className = "w-5 h-5 text-amber-600" }) {
  return <LucideAward className={className} />
}

export function TipIcon({ className = "w-5 h-5 text-purple-600" }) {
  return <LucideLightbulb className={className} />
}

export function FilterIcon({ className = "w-4 h-4 text-gray-600" }) {
  return <LucideSliders className={className} />
}

export {
  LucideSparkles as SparklesIcon,
  LucideMapPin as PinIcon
}
