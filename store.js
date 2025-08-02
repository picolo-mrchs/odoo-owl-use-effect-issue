import * as owl from '@odoo/owl';

class Item {
  constructor(uuid, name, kind) {
    this.uuid = uuid;
    this.name = name;
    this.kind = kind;
  }
}

const _ITEMS_STORE = owl.reactive({
  items: new Map(),
  register(item) {
    let previous = this.get(item.uuid);
    let newItem = Object.assign(Object.create(Item.prototype), {
      ...(previous || {}),
      ...item,
    });
    // Let's ensure we assign the currently-being-observed-elsewhere item, instead of just
    // replacing the map.
    if (previous !== undefined) {
      Object.assign(previous, newItem);
    } else {
      this.items.set(item.uuid, newItem);
    }
  },
  remove(uuid) {
    return this.items.delete(uuid);
  },
  clear() {
    return this.items.clear();
  },
  get(uuid) {
    return this.items.get(uuid);
  },
});


function elapsed(time) {
  return new Promise((r) => setTimeout(r, time));
}

async function loadItems() {
  console.log('Loading items...');
  const delay = Math.floor(Math.random() * 800) + 200;
  await elapsed(delay);

  const count = Math.floor(Math.random() * 10) + 1;
  const kinds = ['task', 'event'];
  for (let i = 0; i < count; i++) {
    const uuid = crypto.randomUUID();
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const name = `${kind.charAt(0).toUpperCase() + kind.slice(1)} ${Math.floor(Math.random() * 1000)}`;
    _ITEMS_STORE.register({ uuid, name, kind });
  }
  console.log(`Loaded ${count} items`);
}

async function deleteItems() {
  console.log('Deleting items...');
  const delay = Math.floor(Math.random() * 800) + 200;
  await elapsed(delay);

  const allUuids = Array.from(_ITEMS_STORE.items.keys());
  if (allUuids.length === 0) {
    console.log('No items to delete');
    return;
  }

  const deleteCount = Math.min(Math.floor(Math.random() * 3) + 1, allUuids.length);
  const shuffled = allUuids.sort(() => 0.5 - Math.random());
  const toDelete = shuffled.slice(0, deleteCount);

  toDelete.forEach(uuid => _ITEMS_STORE.remove(uuid));
  console.log(`Deleted ${deleteCount} items`);
}

function useStore() {
  return owl.useState(_ITEMS_STORE);
}

function useItems() {
  return useStore().items;
}


export {
  useStore,
  useItems,
  loadItems,
  deleteItems,
}
