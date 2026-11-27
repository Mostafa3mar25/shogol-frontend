import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationType } from '../../../core/models/notification.model';
import { NotificationsService } from '../../../core/services/notifications-service';
import { TimeAgo } from '../../../shared/pipes/time-ago';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'sg-notifications',
  imports: [RouterLink, EmptyState, TimeAgo],
  templateUrl: './notifications.html',
})
export class NotificationsPage {
  protected readonly service = inject(NotificationsService);
  protected readonly list = this.service.list;
  protected readonly items = computed(() => this.list.value() ?? []);

  protected readonly icons: Record<NotificationType, string> = {
    ad_comment: 'bi-chat-left-text',
    offer_accepted: 'bi-check-circle',
    offer_received: 'bi-envelope-paper',
  };
}
