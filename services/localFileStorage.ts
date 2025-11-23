// services/localFileStorage.ts
interface StoredFile {
  key: string;
  blob: Blob;
  filename: string;
  uploadDate: Date;
}

class LocalFileStorage {
  private dbName = 'CaritasFileStorage';
  private storeName = 'documents';
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'key' });
        }
      };
    });
  }

  async saveFile(key: string, file: File): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      const storedFile: StoredFile = {
        key,
        blob: file,
        filename: file.name,
        uploadDate: new Date()
      };

      const request = store.put(storedFile);
      request.onsuccess = () => {
        console.log(`[LocalStorage] Saved file: ${key}`);
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getFile(key: string): Promise<Blob | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);

      request.onsuccess = () => {
        const result = request.result as StoredFile | undefined;
        resolve(result ? result.blob : null);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getAllFilesForCase(caseId: string): Promise<Map<string, Blob>> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        const files = new Map<string, Blob>();
        const allFiles = request.result as StoredFile[];
        
        allFiles.forEach(file => {
          if (file.key.startsWith(`cases/${caseId}/`)) {
            files.set(file.key, file.blob);
          }
        });

        console.log(`[LocalStorage] Found ${files.size} files for case ${caseId}`);
        resolve(files);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async deleteFile(key: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        console.log(`[LocalStorage] Deleted file: ${key}`);
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }
}

export const localFileStorage = new LocalFileStorage();