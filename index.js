import * as owl from '@odoo/owl';
import { useItems, loadItems, deleteItems } from './store.js';

const { Component, xml, mount, useEffect, useState, onWillStart } = owl;

class Item extends Component {
  static template = xml`
    <div class="item">
      <div>UUID: <t t-esc="props.item.uuid"/></div>
      <div>Name: <t t-esc="props.item.name"/></div>
      <div>Kind: <t t-esc="props.item.kind"/></div>
    </div>
  `;

  static props = ['item'];
}

class ItemList extends Component {
  static template = xml`
    <div class="item-list" t-if="state.status == 'loaded'">
      <div class="tasks-section">
        <h2>Tasks (<t t-esc="state.tasks.length"/>)</h2>
        <t t-foreach="state.tasks" t-as="item" t-key="item.uuid">
          <Item item="item"/>
        </t>
      </div>
      <div class="events-section">
        <h2>Events (<t t-esc="state.events.length"/>)</h2>
        <t t-foreach="state.events" t-as="item" t-key="item.uuid">
          <Item item="item"/>
        </t>
      </div>
    </div>
  `;

  static components = { Item };
  items = useItems();
  state = useState({
    tasks: [],
    events: [],
    status: "init"
  });

  setup() {
    onWillStart(async () => {
      if (this.state.status === "init") {
        await loadItems();
        this.state.status = "loaded";
      }
    });

    useEffect(() => {
      const itemsArray = Array.from(this.items.values());
      this.state.tasks = itemsArray.filter(item => item.kind === 'task');
      this.state.events = itemsArray.filter(item => item.kind === 'event');
    }, () => [this.items]);
  }
}

class MainApp extends Component {
  static template = xml`
    <div class="main-app">
      <h1>Owl Reactive Map Demo</h1>
      <div class="controls">
        <button t-on-click="onLoadItems">Load Items</button>
        <button t-on-click="onDeleteItems">Delete Items</button>
      </div>
      <ItemList/>
    </div>
  `;

  static components = { ItemList };

  onLoadItems() {
    loadItems();
  }

  onDeleteItems() {
    deleteItems();
  }
}

mount(MainApp, document.getElementById('app'));
