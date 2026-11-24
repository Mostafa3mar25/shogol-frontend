import { Injectable } from '@angular/core';

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  field: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  // مؤقت: هنستبدله بـ POST للـ API لما يجهز
  send(payload: ContactMessage): Promise<void> {
    console.log('contact message', payload);
    return new Promise((resolve) => setTimeout(resolve, 800));
  }
}
