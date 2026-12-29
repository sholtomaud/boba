import{n as e,t}from"./index-CFdv_BzA.js";var n=class extends EventTarget{state;constructor(e){super(),this.state={...e}}getState(){return{...this.state}}setState(e){this.state={...this.state,...e},this.dispatchEvent(new CustomEvent(`change`,{detail:this.getState()}))}},r=`<div class="min-h-[calc(100vh-4rem)] bg-[var(--boba-bg)] text-slate-900 dark:text-slate-100 py-12 px-4 sm:px-6 transition-colors duration-200">
  <div class="max-w-2xl mx-auto">

    <!-- Heading -->
    <div class="text-center mb-10">
      <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 mb-3 uppercase tracking-wider shadow-sm">
        Enterprise Application Demo
      </span>
      <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight mb-2">
        To-Do Task Manager
      </h1>
      <p class="text-sm text-slate-500 dark:text-slate-400 font-normal">
        Declarative state-managed task list built with Boba Store standards.
      </p>
    </div>

    <!-- Main Card -->
    <div class="bg-[var(--boba-surface)] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">

      <!-- Input Row -->
      <div class="flex gap-3 mb-8">
        <input
          type="text"
          id="new-task-input"
          aria-label="New task"
          placeholder="Add a new task..."
          class="flex-grow px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all text-sm font-medium"
          autocomplete="off"
        />
        <button
          id="add-task-btn"
          class="px-5 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-semibold rounded-lg transition-all shadow-sm flex items-center justify-center gap-1.5 text-sm cursor-pointer"
        >
          <svg class="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add
        </button>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6 text-xs sm:text-sm">
        <div role="group" aria-label="Filter tasks" class="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200/80 dark:border-slate-800">
          <button
            data-filter="all"
            data-bind="aria-pressed:showingAll"
            class="filter-btn px-3 py-1.5 font-medium rounded-md transition-all cursor-pointer text-gray-500 hover:text-gray-900 aria-pressed:bg-white aria-pressed:text-gray-900 aria-pressed:shadow-sm"
          >
            All
          </button>
          <button
            data-filter="active"
            data-bind="aria-pressed:showingActive"
            class="filter-btn px-3 py-1.5 font-medium rounded-md transition-all cursor-pointer text-gray-500 hover:text-gray-900 aria-pressed:bg-white aria-pressed:text-gray-900 aria-pressed:shadow-sm"
          >
            Active <span class="ml-1 text-[11px] px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-semibold" data-bind="activeCount"></span>
          </button>
          <button
            data-filter="completed"
            data-bind="aria-pressed:showingCompleted"
            class="filter-btn px-3 py-1.5 font-medium rounded-md transition-all cursor-pointer text-gray-500 hover:text-gray-900 aria-pressed:bg-white aria-pressed:text-gray-900 aria-pressed:shadow-sm"
          >
            Completed
          </button>
        </div>

        <button
          id="clear-completed-btn"
          data-bind="hidden:noneCompleted"
          class="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline transition-colors py-1 px-2 cursor-pointer"
        >
          Clear Completed
        </button>
      </div>

      <!-- Task List -->
      <ul id="task-list" class="space-y-3"></ul>

      <!-- Empty State -->
      <div id="empty-state" data-bind="hidden:anyShown" class="py-10 text-center">
        <svg class="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 stroke-current" fill="none" viewBox="0 0 24 24" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.375M9 18h3.375m1.875-10.125A2.25 2.25 0 0115.75 6H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9" />
        </svg>
        <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">No tasks found in this view.</p>
      </div>

      <!-- Task Footer Stats -->
      <div class="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
        <span role="status" data-bind="remainingLabel"></span>
        <span>Total tasks: <span data-bind="totalCount"></span></span>
      </div>

    </div>
  </div>
</div>

<!-- Task item template, filled in per task by todo-page.ts -->
<template id="task-item-template">
  <li class="flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg transition-all group shadow-sm">
    <!-- A native checkbox in its label: focusable, toggled with Space, and
         announced with the task's text, with no key handling of our own. -->
    <label class="flex items-center space-x-3 flex-grow cursor-pointer toggle-task">
      <input type="checkbox" data-bind="data-id:id checked:completed" class="task-checkbox peer w-5 h-5 shrink-0 accent-green-600 cursor-pointer" />
      <span data-bind="text" class="task-text font-medium text-sm transition-all peer-checked:line-through peer-checked:text-gray-400 peer-checked:font-normal"></span>
    </label>

    <!-- Delete Button -->
    <button
      data-bind="data-id:id aria-label:deleteLabel"
      class="delete-task p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-all cursor-pointer"
      title="Delete Task"
    >
      <svg class="w-4 h-4 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>
  </li>
</template>
`,i=`:host {
  display: block;
}
`,a=[{id:1,text:`Discover Boba framework standards`,completed:!0},{id:2,text:`Explore the upgraded regex router`,completed:!1},{id:3,text:`Build a gorgeous state-driven interface`,completed:!1}];function o({tasks:e,filter:t}){return e.filter(e=>t===`all`||e.completed===(t===`completed`))}function s(e){let{tasks:t,filter:n}=e,r=t.filter(e=>!e.completed).length;return{activeCount:r,totalCount:t.length,remainingLabel:`${r} active task${r===1?``:`s`} remaining`,noneCompleted:r===t.length,anyShown:o(e).length>0,showingAll:n===`all`,showingActive:n===`active`,showingCompleted:n===`completed`}}var c=class extends t{static tagName=`todo-page`;store;nextTaskId=4;constructor(){super(r,i);let e=localStorage.getItem(`boba-todo-state`),t=e?JSON.parse(e):{tasks:a,filter:`all`},o=t.tasks.reduce((e,t)=>t.id>e?t.id:e,0);this.nextTaskId=o>=1?o+1:1,t.filter=`all`,this.store=new n(t)}init(){this.bind(this.store,s),this.store.addEventListener(`change`,()=>{localStorage.setItem(`boba-todo-state`,JSON.stringify(this.store.getState())),this.renderTaskList()}),this.delegate(`click`,`#add-task-btn`,()=>this.addTask()),this.delegate(`keypress`,`#new-task-input`,e=>{e.key===`Enter`&&this.addTask()}),this.delegate(`change`,`.task-checkbox`,(e,t)=>{let n=parseInt(t.getAttribute(`data-id`)||`0`,10);this.toggleTask(n)}),this.delegate(`click`,`.delete-task`,(e,t)=>{let n=parseInt(t.getAttribute(`data-id`)||`0`,10);this.deleteTask(n)}),this.delegate(`click`,`.filter-btn`,(e,t)=>{let n=t.getAttribute(`data-filter`);this.setFilter(n)}),this.delegate(`click`,`#clear-completed-btn`,()=>this.clearCompleted()),this.renderTaskList()}addTask(){let e=this.querySelector(`#new-task-input`);if(!e)return;let t=e.value.trim();if(!t)return;let{tasks:n}=this.store.getState(),r={id:this.nextTaskId++,text:t,completed:!1};this.store.setState({tasks:[...n,r]});let i=this.querySelector(`#new-task-input`);i&&(i.value=``,i.focus())}toggleTask(e){let{tasks:t}=this.store.getState(),n=t.map(t=>t.id===e?{...t,completed:!t.completed}:t);this.store.setState({tasks:n})}deleteTask(e){let{tasks:t}=this.store.getState(),n=t.filter(t=>t.id!==e);this.store.setState({tasks:n})}setFilter(e){this.store.setState({filter:e})}clearCompleted(){let{tasks:e}=this.store.getState(),t=e.filter(e=>!e.completed);this.store.setState({tasks:t}),this.focusCurrentFilter()}focusCurrentFilter(){this.querySelector(`.filter-btn[aria-pressed="true"]`)?.focus()}renderTaskList(){let t=this.querySelector(`#task-list`),n=this.querySelector(`#task-item-template`),r=t.querySelector(`:focus`),i=[...t.children].findIndex(e=>e.contains(r)),a=r?.matches(`.delete-task`)?`.delete-task`:`.task-checkbox`,s=o(this.store.getState());if(t.replaceChildren(...s.map(t=>e(n,{...t,deleteLabel:`Delete ${t.text}`}))),r&&s.length===0)this.focusCurrentFilter();else if(r){let e=Math.min(i,s.length-1);t.children[e].querySelector(a)?.focus()}}};customElements.get(c.tagName)||customElements.define(c.tagName,c);export{c as TodoPageComponent};