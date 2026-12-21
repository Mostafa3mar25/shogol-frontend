export type MessageStatus = 'sending' | 'sent' | 'failed';

export interface ChatMessage {
  id: number; // سالب = لسه مفيش رقم من السيرفر
  mine: boolean;
  text: string;
  createdAt: string;
  status: MessageStatus;
}

export interface ChatParticipant {
  key: string; // نوع الطرف + رقمه (freelancer:2)، عشان نعرف لو فيه محادثة معاه أصلاً
  name: string;
  subtitle: string; // مستخدم، شركة، أو مسمى المشتغل
  online: boolean;
  profileId: number | null; // رقم الملف العام (للمشتغلين بس)
}

export interface Conversation {
  id: number;
  participant: ChatParticipant;
  messages: ChatMessage[];
  unread: number;
}
