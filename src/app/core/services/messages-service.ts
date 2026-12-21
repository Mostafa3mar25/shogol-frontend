import { Injectable, computed, inject, resource, signal } from '@angular/core';
import { delay } from '../../shared/utils/delay';
import { AuthService } from '../auth/auth-service';
import { ChatMessage, ChatParticipant, Conversation, MessageStatus } from '../models/message.model';
import { ToastService } from './toast-service';

const ago = (minutes: number): string => new Date(Date.now() - minutes * 60_000).toISOString();

const msg = (id: number, mine: boolean, text: string, minutes: number): ChatMessage => ({
  id,
  mine,
  text,
  createdAt: ago(minutes),
  status: 'sent',
});

/** محادثات تجريبية. بنبنيها من جديد في كل مرة عشان ما نعدّلش في نسخة مشتركة */
function seed(): Conversation[] {
  return [
    {
      id: 1,
      unread: 2,
      participant: {
        key: 'client:7',
        name: 'محمد أحمد محمد',
        subtitle: 'مستخدم',
        online: true,
        profileId: null,
      },
      messages: [
        msg(1, false, 'السلام عليكم، هل ما زال العرض متاحاً؟', 55),
        msg(2, true, 'وعليكم السلام، نعم متاح. ما هي تفاصيل المشروع؟', 50),
        msg(3, false, 'أحتاج موقعاً تعريفياً لشركتي بخمس صفحات.', 42),
        msg(4, false, 'وما المدة التي تحتاجها للتنفيذ؟', 40),
      ],
    },
    {
      id: 2,
      unread: 0,
      participant: {
        key: 'client:8',
        name: 'هيثم عبد الحميد',
        subtitle: 'مستخدم',
        online: false,
        profileId: null,
      },
      messages: [
        msg(1, true, 'تم تسليم الملفات، بانتظار ملاحظاتك.', 26 * 60),
        msg(2, false, 'ممتاز، شكراً لك على الالتزام بالموعد.', 25 * 60),
      ],
    },
    {
      id: 3,
      unread: 0,
      participant: {
        key: 'company:1',
        name: 'المعهد للاستثمار العقاري',
        subtitle: 'شركة',
        online: false,
        profileId: null,
      },
      messages: [msg(1, false, 'نود التعاقد معك على تصميم هوية بصرية جديدة.', 3 * 24 * 60)],
    },
    {
      id: 4,
      unread: 1,
      participant: {
        key: 'freelancer:2',
        name: 'مها الحربي',
        subtitle: 'مصممة هوية بصرية',
        online: true,
        profileId: 2,
      },
      messages: [
        msg(1, true, 'هل يمكنك مراجعة التصميم المرفق؟', 8 * 60),
        msg(2, false, 'بالتأكيد، سأرسل ملاحظاتي اليوم.', 7 * 60),
      ],
    },
  ];
}

// ردود جاهزة بتتوزع بالترتيب (مش عشوائي، عشان السلوك يتكرر ويتختبر)
const REPLIES = [
  'شكراً لتواصلك، سأرد عليك بالتفاصيل قريباً.',
  'تمام، يمكنني البدء في أقرب وقت.',
  'هل يمكنك إرسال المزيد من التفاصيل؟',
];

const lastTime = (c: Conversation): number => Date.parse(c.messages.at(-1)?.createdAt ?? '') || 0;

@Injectable({ providedIn: 'root' })
export class MessagesService {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  private replyIndex = 0;

  /** المحادثة المفتوحة دلوقتي (الصفحة هي اللي بتحددها) */
  readonly activeId = signal<number | null>(null);
  /** المحادثة اللي الطرف التاني بيكتب فيها (محاكاة) */
  readonly typingId = signal<number | null>(null);

  /** params = رقم المستخدم (رقم مش كائن): تغيير اسمه ما بيعيدش الجلب ويضيّع المحادثات */
  readonly list = resource({
    params: () => this.auth.user()?.id,
    loader: async () => {
      await delay(300);
      return seed();
    },
  });

  /** الأحدث أولاً */
  readonly conversations = computed(() =>
    [...(this.list.value() ?? [])].sort((a, b) => lastTime(b) - lastTime(a)),
  );

  /** مجموع غير المقروء (للنقطة في الـ Navbar) */
  readonly unread = computed(() => this.conversations().reduce((sum, c) => sum + c.unread, 0));

  markRead(id: number): void {
    this.patch(id, (c) => (c.unread === 0 ? c : { ...c, unread: 0 }));
  }

  async send(conversationId: number, text: string): Promise<void> {
    const tempId = -Date.now(); // سالب = لسه مفيش رقم من السيرفر
    const message: ChatMessage = {
      id: tempId,
      mine: true,
      text,
      createdAt: new Date().toISOString(),
      status: 'sending',
    };

    // 1) تفاؤلي: الرسالة تظهر فوراً
    this.patch(conversationId, (c) => ({ ...c, messages: [...c.messages, message] }));
    // 2) نكلم "السيرفر"
    await this.deliver(conversationId, tempId, text, true);
  }

  async retry(conversationId: number, messageId: number): Promise<void> {
    const message = this.list
      .value()
      ?.find((c) => c.id === conversationId)
      ?.messages.find((m) => m.id === messageId);
    if (message?.status !== 'failed') return;

    this.setStatus(conversationId, messageId, 'sending');
    await this.deliver(conversationId, messageId, message.text, false);
  }

  /** بيفتح محادثة مع طرف (أو بيكمّل في الموجودة) وبيبعت أول رسالة. بيرجّع رقم المحادثة */
  async start(participant: ChatParticipant, text: string): Promise<number> {
    await delay(400); // مؤقت: API call

    const message: ChatMessage = {
      id: Date.now(),
      mine: true,
      text,
      createdAt: new Date().toISOString(),
      status: 'sent',
    };
    const existing = this.list.value()?.find((c) => c.participant.key === participant.key);

    let id: number;
    if (existing) {
      id = existing.id;
      this.patch(id, (c) => ({ ...c, messages: [...c.messages, message] }));
    } else {
      id = Math.max(0, ...(this.list.value() ?? []).map((c) => c.id)) + 1;
      this.list.update((items) => [
        ...(items ?? []),
        { id, participant, messages: [message], unread: 0 },
      ]);
    }

    this.simulateReply(id);
    return id;
  }

  private async deliver(
    conversationId: number,
    messageId: number,
    text: string,
    mayFail: boolean,
  ): Promise<void> {
    try {
      await delay(500); // مؤقت: API call
      // مؤقت: أي رسالة فيها "fail" بتفشل أول مرة، لتجربة حالة الخطأ
      if (mayFail && /fail/i.test(text)) throw new Error('network');

      this.setStatus(conversationId, messageId, 'sent');
      this.simulateReply(conversationId);
    } catch {
      this.setStatus(conversationId, messageId, 'failed');
    }
  }

  /** محاكاة: الطرف التاني "بيكتب" ثانيتين وبعدين يرد */
  private simulateReply(conversationId: number): void {
    this.typingId.set(conversationId);

    setTimeout(() => {
      this.typingId.update((t) => (t === conversationId ? null : t));
      this.receive(conversationId, REPLIES[this.replyIndex++ % REPLIES.length]);
    }, 1800);
  }

  private receive(conversationId: number, text: string): void {
    const conversation = this.list.value()?.find((c) => c.id === conversationId);
    if (!conversation) return;

    const open = this.activeId() === conversationId;
    const message: ChatMessage = {
      id: Date.now(),
      mine: false,
      text,
      createdAt: new Date().toISOString(),
      status: 'sent',
    };

    this.patch(conversationId, (c) => ({
      ...c,
      unread: open ? c.unread : c.unread + 1, // المحادثة مفتوحة: مش غير مقروء
      messages: [...c.messages, message],
    }));

    if (!open) this.toast.info(`رسالة جديدة من ${conversation.participant.name}`);
  }

  private setStatus(conversationId: number, messageId: number, status: MessageStatus): void {
    this.patch(conversationId, (c) => ({
      ...c,
      messages: c.messages.map((m) => (m.id === messageId ? { ...m, status } : m)),
    }));
  }

  /** بيعدّل محادثة واحدة في القائمة المحلية (من غير إعادة جلب) */
  private patch(id: number, fn: (c: Conversation) => Conversation): void {
    this.list.update((items) => items?.map((c) => (c.id === id ? fn(c) : c)));
  }
}
    