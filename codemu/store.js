const NAME = "codemu";
const STORE = "tabs";
const ACTIVE = "meta:active";
const FOLDER = "meta:folder";

function open() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(mode, work) {
  const database = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request?.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export const tabStore = {
  all: () => run("readonly", (store) => store.getAll()).then((records) => records.filter((record) => !record.id.startsWith("meta:"))).catch(() => []),
  put: (record) => run("readwrite", (store) => store.put(record)),
  remove: (id) => run("readwrite", (store) => store.delete(id)),
};

const meta = (id) => ({
  get: () => run("readonly", (store) => store.get(id)).then((record) => record?.value).catch(() => undefined),
  put: (value) => run("readwrite", (store) => store.put({ id, value })),
  remove: () => run("readwrite", (store) => store.delete(id)),
});

export const activeStore = meta(ACTIVE);
export const folderStore = meta(FOLDER);
