const API_BASE = 'http://localhost:8000';

function updateTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('current-time').textContent = timeStr;
}

setInterval(updateTime, 1000);
updateTime();

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        e.target.classList.add('active');
        const tabId = e.target.dataset.tab;
        document.getElementById(tabId).classList.add('active');
        
        if (tabId === 'quotes') {
            getQuote();
        }
    });
});

let display = '0';

function appendToDisplay(value) {
    if (display === '0' && value !== '.') {
        display = value;
    } else {
        display += value;
    }
    document.getElementById('calc-display').textContent = display;
}

function clearDisplay() {
    display = '0';
    document.getElementById('calc-display').textContent = display;
}

function calculate() {
    fetch(`${API_BASE}/api/calculate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expression: display })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            display = data.result.toString();
            document.getElementById('calc-display').textContent = display;
        } else {
            alert('计算错误: ' + data.detail);
        }
    })
    .catch(error => {
        alert('网络错误');
    });
}

function getWeather() {
    const city = document.getElementById('city-input').value.trim();
    if (!city) {
        alert('请输入城市名');
        return;
    }
    
    fetch(`${API_BASE}/api/weather/${city}`)
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const result = document.getElementById('weather-result');
            result.innerHTML = `
                <h3>${data.city}</h3>
                <p>温度: ${data.temperature}°C</p>
                <p>天气: ${data.condition}</p>
                <p>湿度: ${data.humidity}%</p>
            `;
        }
    })
    .catch(error => {
        alert('获取天气失败');
    });
}

function getTodos() {
    fetch(`${API_BASE}/api/todos`)
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            renderTodos(data.data);
        }
    })
    .catch(error => {
        console.error('获取待办失败');
    });
}

function renderTodos(todos) {
    const list = document.getElementById('todo-list');
    list.innerHTML = '';
    
    todos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo(${todo.id}, this.checked)">
            <span>${todo.title}</span>
            <button onclick="deleteTodo(${todo.id})">删除</button>
        `;
        list.appendChild(li);
    });
}

function addTodo() {
    const input = document.getElementById('todo-input');
    const title = input.value.trim();
    
    if (!title) {
        alert('请输入待办内容');
        return;
    }
    
    fetch(`${API_BASE}/api/todos`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, completed: false })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            input.value = '';
            getTodos();
        }
    })
    .catch(error => {
        alert('添加失败');
    });
}

function toggleTodo(id, completed) {
    fetch(`${API_BASE}/api/todos/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, completed })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            getTodos();
        }
    })
    .catch(error => {
        console.error('更新失败');
    });
}

function deleteTodo(id) {
    if (!confirm('确定删除？')) return;
    
    fetch(`${API_BASE}/api/todos/${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            getTodos();
        }
    })
    .catch(error => {
        alert('删除失败');
    });
}

function getQuote() {
    fetch(`${API_BASE}/api/quote`)
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('quote-content').textContent = `"${data.data.quote}"`;
            document.getElementById('quote-author').textContent = `— ${data.data.author}`;
        }
    })
    .catch(error => {
        console.error('获取名言失败');
    });
}

getTodos();
getQuote();