import { Component, DestroyRef, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessagesService } from '../../../core/services/messages-service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { ChatWindow } from '../components/chat-window/chat-window';
import { ConversationList } from '../components/conversation-list/conversation-list';

@Component({
  selector: 'sg-messages-page',
  imports: [RouterLink, ChatWindow, ConversationList, EmptyState],
  templateUrl: './messages-page.html',
})
export class MessagesPage {
  private readonly service = inject(MessagesService);

  /** من الرابط: ?c=رقم المحادثة */
  readonly c = input<string>();

  protected readonly list = this.service.list;
  protected readonly conversations = this.service.conversations;

  /** المحادثة المفتوحة (null لو مفيش رقم أو الرقم غلط) */
  protected readonly active = computed(() => {
    const id = Number(this.c());
    return this.conversations().find((x) => x.id === id) ?? null;
  });

  protected readonly typing = computed(() => {
    const a = this.active();
    return !!a && this.service.typingId() === a.id;
  });

  constructor() {
    // الـ Service لازم يعرف المحادثة المفتوحة (عشان الرد الجاي ما يتحسبش غير مقروء)
    effect(() => this.service.activeId.set(this.active()?.id ?? null));
    inject(DestroyRef).onDestroy(() => this.service.activeId.set(null));

    // أول ما تتفتح محادثة فيها غير مقروء: علّمها مقروءة
    effect(() => {
      const a = this.active();
      if (a && a.unread > 0) this.service.markRead(a.id);
    });
  }

  protected send(conversationId: number, text: string): void {
    void this.service.send(conversationId, text);
  }

  protected retry(conversationId: number, messageId: number): void {
    void this.service.retry(conversationId, messageId);
  }
}
