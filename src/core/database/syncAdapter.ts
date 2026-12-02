import { AppDatabaseState } from '../../shared/models/types';

/**
 * واجهة المزامنة المستقبلية (Supabase-Ready Architecture).
 * التطبيق يعمل Offline-First بالكامل دون الحاجة لأي خادم خارجي.
 */
export interface CloudSyncProvider {
  isConfigured(): boolean;
  pushSnapshot(userId: string, state: AppDatabaseState): Promise<{ ok: boolean; syncedAt: string }>;
  pullSnapshot(userId: string): Promise<AppDatabaseState | null>;
}

export class OfflineOnlySyncProvider implements CloudSyncProvider {
  public isConfigured(): boolean {
    return false;
  }

  public async pushSnapshot(
    _userId: string,
    _state: AppDatabaseState
  ): Promise<{ ok: boolean; syncedAt: string }> {
    return { ok: true, syncedAt: new Date().toISOString() };
  }

  public async pullSnapshot(_userId: string): Promise<AppDatabaseState | null> {
    return null;
  }
}

export const syncProvider: CloudSyncProvider = new OfflineOnlySyncProvider();
