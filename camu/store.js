const NAME = "camu";
const SHOTS = "shots";
const PRESETS = "presets";

const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(NAME, 2);
  request.onupgradeneeded = () => {
    for (const store of [SHOTS, PRESETS]) if (!request.result.objectStoreNames.contains(store)) request.result.createObjectStore(store, { keyPath: "id" });
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run(store, mode, work) {
  const database = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(store, mode);
      const request = work(transaction.objectStore(store));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

const table = (store) => ({
  all: () => run(store, "readonly", (objects) => objects.getAll()),
  put: (record) => run(store, "readwrite", (objects) => objects.put(record)),
  remove: (id) => run(store, "readwrite", (objects) => objects.delete(id)),
});

export const shotStore = { ...table(SHOTS), all: async () => (await table(SHOTS).all()).sort((first, second) => second.time - first.time) };
export const presetStore = { ...table(PRESETS), all: async () => (await table(PRESETS).all()).sort((first, second) => first.time - second.time) };
