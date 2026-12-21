import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Conversation } from '../../../../core/models/message.model';
import { ArTime } from '../../../../shared/pipes/ar-time';
import { Avatar } from '../../../../shared/ui/avatar/avatar';

@Component({
  selector: 'sg-chat-window',
  imports: [RouterLink, ReactiveFormsModule, Avatar, ArTime],
  templateUrl: './chat-window.html',
  styleUrl: './chat-window.scss',
})
export class ChatWindow {
  readonly conversation = input.required<Conversation>();
  readonly typing = input(false);

  readonly sent = output<string>();
  readonly retried = output<number>();

  protected readonly text = new FormControl('', {
    nonNullable: true,
    validators: Validators.maxLength(1000),
  });
  protected readonly canSend = toSignal(
    this.text.valueChanges.pipe(map((v) => v.trim().length > 0)),
    {
      initialValue: false,
    },
  );

  private readonly id = computed(() => this.conversation().id);
  private readonly box = viewChild<ElementRef<HTMLElement>>('box');

  constructor() {
    // محادثة تانية: نفضّي المسودة (بيتنفذ لما الرقم يتغير بس، مش مع كل رسالة)
    effect(() => {
      this.id();
      this.text.reset();
    });

    // بعد ما الـ DOM يتحدث (رسالة جديدة أو محادثة تانية): انزل لآخر الرسايل
    afterRenderEffect(() => {
      void this.id();
      void this.conversation().messages.length;
      void this.typing();

      const el = this.box()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  protected send(): void {
    const value = this.text.value.trim();
    if (!value) return;

    this.sent.emit(value);
    this.text.reset();
  }

  /** Enter يبعت، Shift+Enter سطر جديد */
  protected onEnter(e: Event): void {
    const key = e as KeyboardEvent;
    if (key.shiftKey || key.isComposing) return;

    e.preventDefault();
    this.send();
  }
}
