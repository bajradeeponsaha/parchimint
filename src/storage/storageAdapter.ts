import { createDefaultInvoice } from '../domain/constants';
import type { InvoiceData } from '../domain/types';
import { InvoiceDataSchema } from '../domain/validators';

export interface StorageAdapter {
  loadDraft(): InvoiceData | null;
  saveDraft(invoice: InvoiceData): void;
  clearDraft(): void;
}

const STORAGE_KEY = 'invoice_generator_draft_v1';

export class LocalStorageDraftAdapter implements StorageAdapter {
  loadDraft(): InvoiceData | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      const result = InvoiceDataSchema.safeParse(parsed);
      if (!result.success) {
        return null;
      }
      const defaults = createDefaultInvoice();
      return {
        ...defaults,
        ...result.data,
        seller: { ...defaults.seller, ...result.data.seller },
        buyer: { ...defaults.buyer, ...result.data.buyer },
      };
    } catch {
      return null;
    }
  }

  saveDraft(invoice: InvoiceData): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invoice));
    } catch {
      // Ignore quota exceeded errors gracefully (e.g., if user disables storage)
    }
  }

  clearDraft(): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
}

export const draftStorage: StorageAdapter = new LocalStorageDraftAdapter();
