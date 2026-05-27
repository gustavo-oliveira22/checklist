'use strict';

// ─────────────────────────────────────────
// ESTADO
// ─────────────────────────────────────────

let lists = [];

function getAllTasks() {
  return lists.flatMap(list =>
    list.tasks.map(task => ({
      ...task,
      listId: list.id,
      listName: list.name
    }))
  );
}

let currentFilter = 'todas';

const STORAGE_KEY_TASKS = 'taskflow-lists';
const STORAGE_KEY_THEME = 'taskflow-theme';


// ─────────────────────────────────────────
// DOM
// ─────────────────────────────────────────

const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const taskPriority = document.getElementById('taskPriority');

const addTaskBtn = document.getElementById('addTaskBtn');

const taskList = document.getElementById('taskList');

const emptyState = document.getElementById('emptyState');

const counterText = document.getElementById('counterText');

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeLabel = document.getElementById('themeLabel');

const filterBtns =
document.querySelectorAll('.filter-btn');

const listInput =
document.getElementById('listInput');

const addListBtn =
document.getElementById('addListBtn');

const taskListSelect =
document.getElementById('taskListSelect');


// ─────────────────────────────────────────
// INIT
// ─────────────────────────────────────────

init();

function init(){

loadTasks();

loadTheme();

setDateMin();

bindEvents();

renderAll();

}


// ─────────────────────────────────────────
// STORAGE
// ─────────────────────────────────────────

function loadTasks(){

try{

const raw=
localStorage.getItem(
STORAGE_KEY_TASKS
);

lists=
raw
? JSON.parse(raw)
: [];

if(!Array.isArray(lists))
lists=[];

}catch{

lists=[];

}

}

function saveTasks(){

localStorage.setItem(

STORAGE_KEY_TASKS,

JSON.stringify(lists)

);

}


// ─────────────────────────────────────────
// THEME
// ─────────────────────────────────────────

function loadTheme(){

const saved=
localStorage.getItem(
STORAGE_KEY_THEME
);

const prefersDark=
window.matchMedia(
'(prefers-color-scheme: dark)'
).matches;

applyTheme(

saved ??
(prefersDark ? 'dark':'light')

);

}

function applyTheme(theme){

document.documentElement.setAttribute(
'data-theme',
theme
);

if(theme==='dark'){

themeIcon.textContent='☀️';

themeLabel.textContent='Modo claro';

}else{

themeIcon.textContent='🌙';

themeLabel.textContent='Modo escuro';

}

}

function toggleTheme(){

const current=
document.documentElement
.getAttribute(
'data-theme'
);

const next=
current==='dark'
?'light'
:'dark';

applyTheme(next);

localStorage.setItem(
STORAGE_KEY_THEME,
next
);

}


// ─────────────────────────────────────────
// LISTAS
// ─────────────────────────────────────────

function createList(){

const name=
listInput.value.trim();

if(!name)return;

lists.push({

id:
crypto.randomUUID(),

name,

tasks:[]

});

listInput.value='';

saveTasks();

renderAll();

}


// ─────────────────────────────────────────
// TASKS
// ─────────────────────────────────────────

function addTask(){

const text=
taskInput.value.trim();

if(!text)return;

if(!taskListSelect.value){

alert(
'Escolha uma lista'
);

return;

}

const list=
lists.find(
l=>
l.id===taskListSelect.value
);

if(!list)return;

list.tasks.unshift({

id:
crypto.randomUUID(),

text,

date:
taskDate.value||null,

priority:
taskPriority.value,

completed:false,

createdAt:
new Date()
.toISOString()

});

saveTasks();

resetForm();

renderAll();

}

function toggleTask(id){

lists.forEach(list=>{

const task=
list.tasks.find(
t=>t.id===id
);

if(task){

task.completed=
!task.completed;

}

});

saveTasks();

renderAll();

}

function deleteTask(id){

lists.forEach(list=>{

list.tasks=
list.tasks.filter(
t=>t.id!==id
);

});

saveTasks();

renderAll();

}

function resetForm(){

taskInput.value='';

taskDate.value='';

taskPriority.value='media';

}


// ─────────────────────────────────────────
// FILTER
// ─────────────────────────────────────────

function getFilteredTasks(){

const tasks=
getAllTasks();

switch(currentFilter){

case 'concluidas':

return tasks.filter(
t=>t.completed
);

case 'pendentes':

return tasks.filter(
t=>!t.completed
);

default:

return tasks;

}

}


// ─────────────────────────────────────────
// RENDER
// ─────────────────────────────────────────

function renderAll(){

taskList.innerHTML='';

taskListSelect.innerHTML=

'<option value="">Selecione uma lista</option>';

lists.forEach(list=>{

const option=
document.createElement(
'option'
);

option.value=list.id;

option.textContent=list.name;

taskListSelect.appendChild(
option
);

const group=
document.createElement(
'div'
);

group.className=
'task-group';

group.innerHTML=
`<h3 class="group-title">
📚 ${list.name}
</h3>`;

list.tasks.forEach(task=>{

if(
currentFilter==='pendentes'
&& task.completed
)return;

if(
currentFilter==='concluidas'
&& !task.completed
)return;

group.appendChild(
createTaskElement(
task
)
);

});

taskList.appendChild(
group);

});

emptyState.classList.toggle(

'visible',

getFilteredTasks()
.length===0

);

updateCounter();

}

function createTaskElement(task){

const item=
document.createElement(
'div'
);

item.classList.add(
'task-item',
`priority-${task.priority}`
);

if(task.completed)
item.classList.add(
'completed'
);

item.innerHTML=`

<input
type="checkbox"
class="task-check"
${task.completed?'checked':''}
>

<div class="task-info">

<span class="task-text">

${task.text}

</span>

</div>

<button class="btn-delete">

🗑️

</button>

`;

item
.querySelector(
'.task-check'
)

.addEventListener(
'change',
()=>toggleTask(
task.id
)
);

item
.querySelector(
'.btn-delete'
)

.addEventListener(
'click',
()=>deleteTask(
task.id
)
);

return item;

}

function updateCounter(){

const tasks=
getAllTasks();

const total=
tasks.length;

const completed=
tasks.filter(
t=>t.completed
).length;

counterText.textContent=

`${total} tarefas · ${completed} concluídas`;

}


// ─────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────

function setDateMin(){

const today=
new Date();

const yyyy=
today.getFullYear();

const mm=
String(
today.getMonth()+1
).padStart(
2,
'0'
);

const dd=
String(
today.getDate()
).padStart(
2,
'0'
);

taskDate.setAttribute(

'min',

`${yyyy}-${mm}-${dd}`

);

}


// ─────────────────────────────────────────
// EVENTS
// ─────────────────────────────────────────

function bindEvents(){

addTaskBtn.addEventListener(
'click',
addTask
);

addListBtn.addEventListener(
'click',
createList
);

taskInput.addEventListener(
'keydown',
e=>{

if(
e.key==='Enter'
)

addTask();

}
);

filterBtns.forEach(btn=>{

btn.addEventListener(
'click',
()=>{

filterBtns.forEach(
b=>{

b.classList.remove(
'active'
);

b.setAttribute(
'aria-selected',
'false'
);

}
);

btn.classList.add(
'active'
);

btn.setAttribute(
'aria-selected',
'true'
);

currentFilter=
btn.dataset.filter;

renderAll();

}
)

})

themeToggle.addEventListener(
'click',
toggleTheme
);

}

const authScreen=
document.getElementById(
'authScreen'
);

const loginBtn=
document.getElementById(
'loginBtn'
);

const registerBtn=
document.getElementById(
'registerBtn'
);

function checkLogin(){

const logged=
localStorage.getItem(
"taskflow-user"
);

if(logged){

authScreen.style.display=
'none';

}

}

registerBtn.onclick=()=>{

const email=
loginEmail.value;

const pass=
loginPass.value;

if(!email||!pass)return;

localStorage.setItem(

"taskflow-account",

JSON.stringify({

email,
pass

})

);

alert(
"Conta criada"
);

};

loginBtn.onclick=()=>{

const acc=
JSON.parse(

localStorage.getItem(
"taskflow-account"
)

);

if(!acc)return;

if(

acc.email===loginEmail.value &&

acc.pass===loginPass.value

){

localStorage.setItem(

"taskflow-user",

acc.email

);

authScreen.style.display=
'none';

}else{

alert(
"Login inválido"
);

}

};

checkLogin();