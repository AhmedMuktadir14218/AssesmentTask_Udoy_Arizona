export interface FeatureItem {
  id: string
  title: string
  description: string
  icon: string
}

export interface StatItem {
  label: string
  value: string | number
}

export interface AnnouncementItem {
  id: string
  title: string
  date: string
}

export interface HomeContent {
  title: string
  tagline: string
  features: FeatureItem[]
  stats: StatItem[]
  announcements: AnnouncementItem[]
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
}

export interface DashboardUser {
  username: string
  displayName: string
  email: string
  role: string
}

export interface ActivityItem {
  id: string
  type: string
  description: string
  timestamp: string
}

export interface DashboardContent {
  user: DashboardUser
  stats: StatItem[]
  recentActivity: ActivityItem[]
}

export type MessageRole = 'user' | 'bot'

export type MessageStatus = 'sent' | 'pending' | 'failed'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: string
  status: MessageStatus
}

export interface ChatRequest {
  message: string
}

export interface ChatResponse {
  reply: string
}

export interface StreamTokenEvent {
  token: string
}

export interface StreamDoneEvent {
  id: string
}

export interface ApiErrorBody {
  status: number
  error: string
  message: string
  timestamp: string
}
