// IndexedDB persistent storage, Cloud Sync, and Audio Package Import/Export for Teacher & Students
// Ensures uploaded sounds work across all student devices (mobile, tablet, desktop)

export interface StoredAudioMeta {
  dataUrl: string;
  name: string;
  size: number;
  updatedAt: number;
}

export interface AudioPackagePayload {
  version: number;
  schoolName: string;
  teacherName: string;
  pin: string;
  exportedAt: number;
  sounds: Record<string, StoredAudioMeta>;
}

const DB_NAME = "alaroos_hajj_media_db";
const DB_VERSION = 1;
const STORE_NAME = "media_store";

export const SIGNATURE_STORAGE_KEY = "teacher_signature_image";
export const AUDIO_STORE_PREFIX = "custom_audio_";
const NTFY_TOPIC_PREFIX = "alaroos_hajj_audiosync_";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not supported"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

export async function setItemInDB<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(`idb_fallback_${key}`, JSON.stringify(value));
    } catch {
      // ignore
    }
  }
}

export async function getItemFromDB<T>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        resolve(req.result !== undefined ? req.result : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const fallback = localStorage.getItem(`idb_fallback_${key}`);
      return fallback ? JSON.parse(fallback) : null;
    } catch {
      return null;
    }
  }
}

export async function removeItemFromDB(key: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.removeItem(`idb_fallback_${key}`);
    } catch {
      // ignore
    }
  }
}

// Load all custom audios from IndexedDB
export async function getAllStoredAudios(): Promise<Record<string, StoredAudioMeta>> {
  const result: Record<string, StoredAudioMeta> = {};
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest).result as IDBCursorWithValue | null;
        if (cursor) {
          const key = String(cursor.key);
          if (key.startsWith(AUDIO_STORE_PREFIX)) {
            const audioKey = key.slice(AUDIO_STORE_PREFIX.length);
            result[audioKey] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      req.onerror = () => resolve(result);
    });
  } catch {
    return result;
  }
}

// Export all sounds and settings as a downloadable package
export function exportAudioPackage(
  sounds: Record<string, StoredAudioMeta>,
  teacherName = "علي راجحي",
  schoolName = "مدرسة العروس الابتدائية",
  pin = "139613"
): void {
  const payload: AudioPackagePayload = {
    version: 1,
    schoolName,
    teacherName,
    pin,
    exportedAt: Date.now(),
    sounds,
  };

  const jsonStr = JSON.stringify(payload);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `حزمة_أصوات_درس_حج_بيت_الله_الحرام_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Publish audio package to Cloud Sync Channel (ntfy.sh relay)
export async function publishAudiosToCloud(
  pin: string,
  sounds: Record<string, StoredAudioMeta>,
  teacherName: string,
  schoolName: string
): Promise<{ ok: boolean; count: number; error?: string }> {
  try {
    const cleanPin = pin.trim() || "139613";
    const topic = `${NTFY_TOPIC_PREFIX}${cleanPin}`;

    const payload: AudioPackagePayload = {
      version: 1,
      schoolName,
      teacherName,
      pin: cleanPin,
      exportedAt: Date.now(),
      sounds,
    };

    const response = await fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "Title": `Hajj Audio Pack - ${cleanPin}`,
        "Priority": "high",
        "Tags": "loudspeaker,kaaba",
      },
    });

    if (!response.ok) {
      throw new Error(`تعذر نشر الأصوات (رمز الخطأ ${response.status})`);
    }

    return { ok: true, count: Object.keys(sounds).length };
  } catch (err) {
    return {
      ok: false,
      count: 0,
      error: err instanceof Error ? err.message : "تعذر الاتصال بخدمة المزامنة السحابية",
    };
  }
}

// Fetch and sync audio package from Cloud Sync Channel for a student device
export async function syncAudiosFromCloud(
  pin: string
): Promise<{ ok: boolean; payload?: AudioPackagePayload; error?: string }> {
  try {
    const cleanPin = pin.trim();
    if (!cleanPin) {
      return { ok: false, error: "يرجى كتابة رمز المزامنة أو رمز المعلم" };
    }
    const topic = `${NTFY_TOPIC_PREFIX}${cleanPin}`;

    const res = await fetch(`https://ntfy.sh/${topic}/json?poll=1`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: "لم يتم العثور على حزمة أصوات منشورة بهذا الرمز" };
    }

    const text = await res.text();
    // ntfy returns line-delimited json
    const lines = text.trim().split("\n");
    let latestPayload: AudioPackagePayload | null = null;

    for (let i = lines.length - 1; i >= 0; i--) {
      try {
        const item = JSON.parse(lines[i]);
        if (item.message) {
          const parsed = JSON.parse(item.message);
          if (parsed.sounds && typeof parsed.sounds === "object") {
            latestPayload = parsed;
            break;
          }
        }
      } catch {
        // continue
      }
    }

    if (!latestPayload || Object.keys(latestPayload.sounds).length === 0) {
      return {
        ok: false,
        error: `لم يتم العثور على أصوات مرفوعة برمز (${cleanPin}). تأكد أن المعلم ضغط «نشر ومزامنة الأصوات» أولاً.`,
      };
    }

    return { ok: true, payload: latestPayload };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "تعذر استلام الأصوات من الخادم السحابي",
    };
  }
}

// Universal PCM to 16-bit Mono WAV encoder that plays natively on 100% of browsers and devices (iOS, Safari, Android, Windows)
export function encodeMonoWAV(samples: Float32Array, sampleRate = 16000): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  // RIFF identifier
  writeString(view, 0, "RIFF");
  // file length
  view.setUint32(4, 36 + samples.length * 2, true);
  // RIFF type
  writeString(view, 8, "WAVE");
  // format chunk identifier
  writeString(view, 12, "fmt ");
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (1 = PCM)
  view.setUint16(20, 1, true);
  // channel count (1 = mono)
  view.setUint16(22, 1, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, sampleRate * 2, true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, 2, true);
  // bits per sample
  view.setUint16(34, 16, true);
  // data chunk identifier
  writeString(view, 36, "data");
  // data chunk length
  view.setUint32(40, samples.length * 2, true);

  // write 16-bit PCM samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}
