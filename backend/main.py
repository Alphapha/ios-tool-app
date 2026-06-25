from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import time
import json

load_dotenv()

app = FastAPI(title="iOS Tool App API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CalculatorRequest(BaseModel):
    expression: str

class WeatherRequest(BaseModel):
    city: str

class TodoItem(BaseModel):
    id: int | None = None
    title: str
    completed: bool = False

todo_items = []

@app.get("/")
def root():
    """返回API状态信息"""
    return {"status": "ok", "message": "iOS Tool App API is running"}

@app.get("/health")
def health_check():
    """健康检查接口"""
    return {"status": "healthy"}

@app.post("/api/calculate")
def calculate(request: CalculatorRequest):
    """计算器接口，计算数学表达式"""
    try:
        result = eval(request.expression)
        return {"success": True, "result": result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/weather/{city}")
def get_weather(city: str):
    """获取天气信息（模拟数据）"""
    weather_data = {
        "Beijing": {"temperature": 28, "condition": "Sunny", "humidity": 45},
        "Shanghai": {"temperature": 30, "condition": "Cloudy", "humidity": 65},
        "Guangzhou": {"temperature": 32, "condition": "Rainy", "humidity": 80},
        "Shenzhen": {"temperature": 31, "condition": "Thunderstorm", "humidity": 75},
    }
    data = weather_data.get(city, {"temperature": 25, "condition": "Unknown", "humidity": 50})
    return {"success": True, "city": city, **data}

@app.get("/api/todos")
def get_todos():
    """获取所有待办事项"""
    return {"success": True, "data": todo_items}

@app.post("/api/todos")
def create_todo(item: TodoItem):
    """创建待办事项"""
    new_item = item.model_dump()
    new_item["id"] = len(todo_items) + 1
    new_item["created_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
    todo_items.append(new_item)
    return {"success": True, "data": new_item}

@app.put("/api/todos/{item_id}")
def update_todo(item_id: int, item: TodoItem):
    """更新待办事项"""
    for idx, todo in enumerate(todo_items):
        if todo["id"] == item_id:
            todo_items[idx]["title"] = item.title
            todo_items[idx]["completed"] = item.completed
            return {"success": True, "data": todo_items[idx]}
    raise HTTPException(status_code=404, detail="Todo item not found")

@app.delete("/api/todos/{item_id}")
def delete_todo(item_id: int):
    """删除待办事项"""
    global todo_items
    original_length = len(todo_items)
    todo_items = [item for item in todo_items if item["id"] != item_id]
    if len(todo_items) < original_length:
        return {"success": True, "message": "Todo item deleted"}
    raise HTTPException(status_code=404, detail="Todo item not found")

@app.get("/api/time")
def get_current_time():
    """获取当前时间"""
    return {
        "success": True,
        "time": time.strftime("%Y-%m-%d %H:%M:%S"),
        "timestamp": int(time.time())
    }

@app.get("/api/quote")
def get_random_quote():
    """获取随机励志名言"""
    quotes = [
        {"quote": "The only way to do great work is to love what you do.", "author": "Steve Jobs"},
        {"quote": "Innovation distinguishes between a leader and a follower.", "author": "Steve Jobs"},
        {"quote": "Stay hungry, stay foolish.", "author": "Steve Jobs"},
        {"quote": "Life is what happens when you're busy making other plans.", "author": "John Lennon"},
        {"quote": "The future belongs to those who believe in the beauty of their dreams.", "author": "Eleanor Roosevelt"},
    ]
    import random
    return {"success": True, "data": quotes[random.randint(0, len(quotes) - 1)]}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=os.getenv("API_HOST", "0.0.0.0"),
        port=int(os.getenv("API_PORT", 8000)),
        reload=True
    )