const STORAGE_KEY = 'forum_data';

interface StorageData {
  threads: [string, any][];
  comments: [string, any][];
}

export async function initializeStorageSync() {
  await loadFromLocalStorage();
}

async function loadFromLocalStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      await fetch('/api/storage/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      console.log('Loaded data from localStorage');
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
  }
}

export async function saveToLocalStorage() {
  try {
    const response = await fetch('/api/storage/export');
    if (!response.ok) {
      throw new Error('Failed to export data');
    }
    const data = await response.json();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    console.log('Saved data to localStorage');
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

export async function exportData(): Promise<StorageData | null> {
  try {
    const response = await fetch('/api/storage/export');
    if (!response.ok) throw new Error('Export failed');
    return await response.json();
  } catch (error) {
    console.error('Failed to export data:', error);
    return null;
  }
}
