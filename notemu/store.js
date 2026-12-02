const NAME = "notemu";
const STORE = "tabs";
const ACTIVE = "active-tab";

function open() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(store, mode, work) {
  const database = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(store, mode);
      const request = work(transaction.objectStore(store));
      transaction.oncomplete = () => resolve(request?.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export const tabStore = {
  all: () => run(STORE, "readonly", (store) => store.getAll()).then((records) => records.filter((record) => record.id !== ACTIVE)).catch(() => []),
  put: (record) => run(STORE, "readwrite", (store) => store.put(record)),
  remove: (id) => run(STORE, "readwrite", (store) => store.delete(id)),
  clear: () => run(STORE, "readwrite", (store) => store.clear()),
};

export const metaStore = {
  get: () => run(STORE, "readonly", (store) => store.get(ACTIVE)).catch(() => undefined),
  put: (value) => run(STORE, "readwrite", (store) => store.put({ id: ACTIVE, value })),
};
