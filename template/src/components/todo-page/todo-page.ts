import { BaseComponent } from '../../core/base-component.ts';
import { fillTemplate } from '../../core/bind.ts';
import { Store } from '../../core/store.ts';
import template from './todo-page.html' with { type: 'text' };
import style from './todo-page.css' with { type: 'text' };

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

interface TodoState {
  tasks: Task[];
  filter: 'all' | 'active' | 'completed';
}

const initialTasks: Task[] = [
  { id: 1, text: 'Discover Boba framework standards', completed: true },
  { id: 2, text: 'Explore the upgraded regex router', completed: false },
  { id: 3, text: 'Build a gorgeous state-driven interface', completed: false },
];

function shownTasks({ tasks, filter }: TodoState) {
  return tasks.filter(
    (t) => filter === 'all' || t.completed === (filter === 'completed')
  );
}

/** The values that `data-bind` attributes in todo-page.html refer to. */
function view(state: TodoState) {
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
  private store: Store<TodoState>;
  private nextTaskId = 4;

  constructor() {
    super(template, style);

    // Load from local storage or fall back to defaults
    const saved = localStorage.getItem('boba-todo-state');
    const initialState: TodoState = saved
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

    this.store = new Store<TodoState>(initialState);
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
      if ((e as KeyboardEvent).key === 'Enter') this.addTask();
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
      const filter = el.getAttribute('data-filter') as
        'all' | 'active' | 'completed';
      this.setFilter(filter);
    });
    this.delegate('click', '#clear-completed-btn', () => this.clearCompleted());

    // Initial paint
    this.renderTaskList();
  }

  addTask() {
    const input = this.querySelector('#new-task-input') as HTMLInputElement;
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const { tasks } = this.store.getState();
    const newTask: Task = { id: this.nextTaskId++, text, completed: false };

    this.store.setState({ tasks: [...tasks, newTask] });

    // Keep focus in input
    const newInput = this.querySelector('#new-task-input') as HTMLInputElement;
    if (newInput) {
      newInput.value = '';
      newInput.focus();
    }
  }

  toggleTask(id: number) {
    const { tasks } = this.store.getState();
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    this.store.setState({ tasks: updated });
  }

  deleteTask(id: number) {
    const { tasks } = this.store.getState();
    const updated = tasks.filter((t) => t.id !== id);
    this.store.setState({ tasks: updated });
  }

  setFilter(filter: 'all' | 'active' | 'completed') {
    this.store.setState({ filter });
  }

  clearCompleted() {
    const { tasks } = this.store.getState();
    const updated = tasks.filter((t) => !t.completed);
    this.store.setState({ tasks: updated });
    // The button that was pressed is now hidden, so move focus off it.
    this.focusCurrentFilter();
  }

  private focusCurrentFilter() {
    this.querySelector<HTMLElement>(
      '.filter-btn[aria-pressed="true"]'
    )?.focus();
  }

  private renderTaskList() {
    const taskList = this.querySelector('#task-list')!;
    const itemTemplate = this.querySelector<HTMLTemplateElement>(
      '#task-item-template'
    )!;

    // Rebuilding the list removes the focused control; note which one it was,
    // so keyboard users aren't sent back to the top of the page.
    const focused = taskList.querySelector<HTMLElement>(':focus');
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
        .querySelector<HTMLElement>(focusedControl)
        ?.focus();
    }
  }
}

if (!customElements.get(TodoPageComponent.tagName)) {
  customElements.define(TodoPageComponent.tagName, TodoPageComponent);
}
