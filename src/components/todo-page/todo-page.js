import { BaseComponent } from '../../core/base-component.js';
import { fillTemplate } from '../../core/bind.js';
import { Store } from '../../core/store.js';
const template = "<div class=\"page\">\n  <div>\n\n    <!-- Heading -->\n    <div class=\"intro\">\n      <span class=\"badge\">\n        Enterprise Application Demo\n      </span>\n      <h1 class=\"page-title\">\n        To-Do Task Manager\n      </h1>\n      <p class=\"muted\">\n        Declarative state-managed task list built with Boba Store standards.\n      </p>\n    </div>\n\n    <!-- Main Card -->\n    <div class=\"card\">\n\n      <!-- Input Row -->\n      <div class=\"new-task\">\n        <input\n          type=\"text\"\n          id=\"new-task-input\"\n          aria-label=\"New task\"\n          placeholder=\"Add a new task...\" class=\"field\"\n          autocomplete=\"off\"\n        />\n        <button\n          id=\"add-task-btn\" class=\"button\"\n        >\n          <svg stroke=\"currentColor\" fill=\"none\" viewBox=\"0 0 24 24\" stroke-width=\"2.5\">\n            <path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M12 4.5v15m7.5-7.5h-15\" />\n          </svg>\n          Add\n        </button>\n      </div>\n\n      <!-- Filters -->\n      <div class=\"toolbar\">\n        <div role=\"group\" aria-label=\"Filter tasks\" class=\"filters\">\n          <button\n            data-filter=\"all\"\n            data-bind=\"aria-pressed:showingAll\" class=\"filter-btn\"\n          >\n            All\n          </button>\n          <button\n            data-filter=\"active\"\n            data-bind=\"aria-pressed:showingActive\" class=\"filter-btn\"\n          >\n            Active <span class=\"count\" data-bind=\"activeCount\"></span>\n          </button>\n          <button\n            data-filter=\"completed\"\n            data-bind=\"aria-pressed:showingCompleted\" class=\"filter-btn\"\n          >\n            Completed\n          </button>\n        </div>\n\n        <button\n          id=\"clear-completed-btn\"\n          data-bind=\"hidden:noneCompleted\"\n        >\n          Clear Completed\n        </button>\n      </div>\n\n      <!-- Task List -->\n      <ul id=\"task-list\"></ul>\n\n      <!-- Empty State -->\n      <div id=\"empty-state\" data-bind=\"hidden:anyShown\" class=\"muted\">\n        <svg stroke=\"currentColor\" fill=\"none\" viewBox=\"0 0 24 24\" stroke-width=\"1.5\">\n          <path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9 12h3.75M9 15h3.375M9 18h3.375m1.875-10.125A2.25 2.25 0 0115.75 6H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9\" />\n        </svg>\n        <p>No tasks found in this view.</p>\n      </div>\n\n      <!-- Task Footer Stats -->\n      <div class=\"stats muted\">\n        <span role=\"status\" data-bind=\"remainingLabel\"></span>\n        <span>Total tasks: <span data-bind=\"totalCount\"></span></span>\n      </div>\n\n    </div>\n  </div>\n</div>\n\n<!-- Task item template, filled in per task by todo-page.ts -->\n<template id=\"task-item-template\">\n  <li>\n    <!-- A native checkbox in its label: focusable, toggled with Space, and\n         announced with the task's text, with no key handling of our own. -->\n    <label class=\"toggle-task\">\n      <input type=\"checkbox\" data-bind=\"data-id:id checked:completed\" class=\"task-checkbox\" />\n      <span data-bind=\"text\" class=\"task-text\"></span>\n    </label>\n\n    <!-- Delete Button -->\n    <button\n      data-bind=\"data-id:id aria-label:deleteLabel\" class=\"delete-task\"\n      title=\"Delete Task\"\n    >\n      <svg stroke=\"currentColor\" fill=\"none\" stroke-width=\"2\" viewBox=\"0 0 24 24\">\n        <path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16\" />\n      </svg>\n    </button>\n  </li>\n</template>\n";
const style = ":scope {\n  display: block;\n}\n\n.badge {\n  display: inline-block;\n  margin-bottom: 0.75rem;\n  padding: 0.25rem 0.75rem;\n  font-size: 0.75rem;\n  font-weight: 600;\n  text-transform: uppercase;\n  letter-spacing: 0.05em;\n  color: var(--boba-secondary);\n  border: 1px solid var(--boba-border);\n  border-radius: 1rem;\n}\n\n.new-task {\n  display: flex;\n  gap: 0.75rem;\n  margin-bottom: 2rem;\n\n  .field {\n    flex: 1;\n    min-width: 0;\n  }\n}\n\nsvg {\n  width: 1rem;\n  height: 1rem;\n}\n\n.toolbar {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  margin-bottom: 1.5rem;\n  padding-bottom: 1rem;\n  font-size: 0.875rem;\n  border-bottom: 1px solid var(--boba-border);\n}\n\n.filters {\n  display: flex;\n  padding: 0.25rem;\n  border: 1px solid var(--boba-border);\n  border-radius: 0.5rem;\n}\n\n.filter-btn {\n  padding: 0.375rem 0.75rem;\n  font-weight: 500;\n  color: var(--boba-text-muted);\n  border-radius: 0.375rem;\n\n  &[aria-pressed='true'] {\n    color: var(--boba-button-text);\n    background: var(--boba-button-bg);\n  }\n}\n\n.count {\n  margin-left: 0.25rem;\n  font-size: 0.6875rem;\n}\n\n#clear-completed-btn {\n  font-size: 0.75rem;\n  font-weight: 600;\n  color: var(--boba-danger);\n}\n\n#empty-state {\n  padding: 2.5rem 0;\n  text-align: center;\n\n  svg {\n    width: 3rem;\n    height: 3rem;\n    margin: 0 auto 0.75rem;\n  }\n}\n\nli {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0.875rem;\n  background: var(--boba-field-bg);\n  border: 1px solid var(--boba-border);\n  border-radius: 0.5rem;\n\n  & + & {\n    margin-top: 0.75rem;\n  }\n}\n\n.toggle-task {\n  display: flex;\n  flex: 1;\n  align-items: center;\n  gap: 0.75rem;\n  font-size: 0.875rem;\n  font-weight: 500;\n  cursor: pointer;\n}\n\n.task-checkbox {\n  width: 1.25rem;\n  height: 1.25rem;\n  accent-color: #16a34a;\n\n  &:checked + .task-text {\n    font-weight: 400;\n    text-decoration: line-through;\n    color: var(--boba-text-muted);\n  }\n}\n\n.delete-task {\n  padding: 0.375rem;\n  color: var(--boba-text-muted);\n\n  &:hover {\n    color: var(--boba-danger);\n  }\n}\n\n.stats {\n  display: flex;\n  justify-content: space-between;\n  margin-top: 2rem;\n  padding-top: 1.25rem;\n  border-top: 1px solid var(--boba-border);\n}\n";

                
             
               
                     
 

                     
                
                                         
 

const initialTasks         = [
  { id: 1, text: 'Discover Boba framework standards', completed: true },
  { id: 2, text: 'Explore the upgraded regex router', completed: false },
  { id: 3, text: 'Build a gorgeous state-driven interface', completed: false },
];

function shownTasks({ tasks, filter }           ) {
  return tasks.filter(
    (t) => filter === 'all' || t.completed === (filter === 'completed')
  );
}

/** The values that `data-bind` attributes in todo-page.html refer to. */
function view(state           ) {
  const { tasks, filter } = state;
  const activeCount = tasks.filter((t) => !t.completed).length;
  return {
    activeCount,
    totalCount: tasks.length,
    remainingLabel: `${activeCount} active task${activeCount === 1 ? '' : 's'} remaining`,
    noneCompleted: activeCount === tasks.length,
    anyShown: shownTasks(state).length > 0,
    showingAll: filter === 'all',
    showingActive: filter === 'active',
    showingCompleted: filter === 'completed',
  };
}

export class TodoPageComponent extends BaseComponent {
  static tagName = 'todo-page';
          store                  ;
          nextTaskId = 4;

  constructor() {
    super(template, style);

    // Load from local storage or fall back to defaults
    const saved = localStorage.getItem('boba-todo-state');
    const initialState            = saved
      ? JSON.parse(saved)
      : { tasks: initialTasks, filter: 'all' };

    // Determine next taskId
    const maxId = initialState.tasks.reduce(
      (max, t) => (t.id > max ? t.id : max),
      0
    );
    this.nextTaskId = maxId >= 1 ? maxId + 1 : 1;

    // Force reset filter to 'all' on load
    initialState.filter = 'all';

    this.store = new Store           (initialState);
  }

  init() {
    // Keep the data-bind elements up to date
    this.bind(this.store, view);

    this.store.addEventListener('change', () => {
      // Persist state to localStorage
      localStorage.setItem(
        'boba-todo-state',
        JSON.stringify(this.store.getState())
      );
      this.renderTaskList();
    });

    // Register delegated event listeners (they survive DOM updates perfectly!)
    this.delegate('click', '#add-task-btn', () => this.addTask());
    this.delegate('keypress', '#new-task-input', (e) => {
      if ((e                 ).key === 'Enter') this.addTask();
    });
    this.delegate('change', '.task-checkbox', (_, el) => {
      const taskId = parseInt(el.getAttribute('data-id') || '0', 10);
      this.toggleTask(taskId);
    });
    this.delegate('click', '.delete-task', (_, el) => {
      const taskId = parseInt(el.getAttribute('data-id') || '0', 10);
      this.deleteTask(taskId);
    });
    this.delegate('click', '.filter-btn', (_, el) => {
      const filter = el.getAttribute('data-filter')   
                                      ;
      this.setFilter(filter);
    });
    this.delegate('click', '#clear-completed-btn', () => this.clearCompleted());

    // Initial paint
    this.renderTaskList();
  }

  addTask() {
    const input = this.querySelector('#new-task-input')                    ;
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const { tasks } = this.store.getState();
    const newTask       = { id: this.nextTaskId++, text, completed: false };

    this.store.setState({ tasks: [...tasks, newTask] });

    // Keep focus in input
    const newInput = this.querySelector('#new-task-input')                    ;
    if (newInput) {
      newInput.value = '';
      newInput.focus();
    }
  }

  toggleTask(id        ) {
    const { tasks } = this.store.getState();
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    this.store.setState({ tasks: updated });
  }

  deleteTask(id        ) {
    const { tasks } = this.store.getState();
    const updated = tasks.filter((t) => t.id !== id);
    this.store.setState({ tasks: updated });
  }

  setFilter(filter                                ) {
    this.store.setState({ filter });
  }

  clearCompleted() {
    const { tasks } = this.store.getState();
    const updated = tasks.filter((t) => !t.completed);
    this.store.setState({ tasks: updated });
    // The button that was pressed is now hidden, so move focus off it.
    this.focusCurrentFilter();
  }

          focusCurrentFilter() {
    this.querySelector             (
      '.filter-btn[aria-pressed="true"]'
    )?.focus();
  }

          renderTaskList() {
    const taskList = this.querySelector('#task-list') ;
    const itemTemplate = this.querySelector                     (
      '#task-item-template'
    ) ;

    // Rebuilding the list removes the focused control; note which one it was,
    // so keyboard users aren't sent back to the top of the page.
    const focused = taskList.querySelector             (':focus');
    const focusedRow = [...taskList.children].findIndex((row) =>
      row.contains(focused)
    );
    const focusedControl = focused?.matches('.delete-task')
      ? '.delete-task'
      : '.task-checkbox';

    const tasks = shownTasks(this.store.getState());
    taskList.replaceChildren(
      ...tasks.map((task) =>
        fillTemplate(itemTemplate, {
          ...task,
          deleteLabel: `Delete ${task.text}`,
        })
      )
    );

    if (focused && tasks.length === 0) {
      this.focusCurrentFilter();
    } else if (focused) {
      // The same row, or the new last row if the last one was removed.
      const row = Math.min(focusedRow, tasks.length - 1);
      taskList.children[row]
        .querySelector             (focusedControl)
        ?.focus();
    }
  }
}

if (!customElements.get(TodoPageComponent.tagName)) {
  customElements.define(TodoPageComponent.tagName, TodoPageComponent);
}
