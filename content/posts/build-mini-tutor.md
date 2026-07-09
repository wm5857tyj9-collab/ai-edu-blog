# 从 0 到 1：搭一个最小可用的 AI 学习助手

理论说了这么多，动手做一个才踏实。本文用最少依赖，搭一个能**问答 + 推荐学习资源**的迷你助手原型。

## 整体结构

```
mini-tutor/
├── app.py          # 后端接口
├── prompts.py      # 提示词模板
└── data/
    └── resources.json  # 学习资源库
```

## 1. 提示词模板

好的系统提示词，决定了助手的"人格"与边界：

```python
# prompts.py
TUTOR_SYSTEM = """你是一位严谨的学科辅导助手。
规则：
1. 不会的内容坦诚说"不清楚"，绝不编造。
2. 优先启发思考，而非直接给最终答案。
3. 若问题涉及安全或价值观，温和引导到合适方向。
4. 回答用中文，必要时配示例。"""
```

## 2. 后端接口

```python
# app.py
from fastapi import FastAPI
from pydantic import BaseModel
from openai import OpenAI
from prompts import TUTOR_SYSTEM

app = FastAPI()
client = OpenAI()

class ChatReq(BaseModel):
    message: str

@app.post("/chat")
def chat(req: ChatReq):
    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": TUTOR_SYSTEM},
            {"role": "user", "content": req.message},
        ],
    )
    return {"reply": resp.choices[0].message.content}
```

## 3. 资源推荐（基于标签匹配）

```python
import json

def recommend(tags, top_k=3):
    with open("data/resources.json", encoding="utf-8") as f:
        pool = json.load(f)
    scored = sorted(
        pool,
        key=lambda r: len(set(r["tags"]) & set(tags)),
        reverse=True,
    )
    return scored[:top_k]
```

## 4. 把它跑起来

```bash
pip install fastapi openai uvicorn
uvicorn app:app --reload
```

打开 `http://127.0.0.1:8000/docs` 即可在交互式文档里测试。

## 下一步可以加什么

- 🔐 学生账号与学习记录持久化
- 📈 根据历史推荐个性化路径
- 🧑‍🏫 教师后台查看班级整体薄弱点

> 原型的价值不在于完美，而在于让你**真正理解**每一层在做什么。先跑起来，再迭代。
