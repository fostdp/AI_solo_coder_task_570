## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端 (React + Vite)"
        A["React 组件"]
        B["Canvas 渲染引擎"]
        C["Web Audio API"]
        D["React Router"]
    end
    
    subgraph "后端 (Node.js + Express)"
        E["Express Server"]
        F["星座数据 API"]
        G["音频文件服务"]
    end
    
    subgraph "数据层"
        H["星座JSON数据"]
        I["音频资源文件"]
    end
    
    A --> B
    A --> C
    A --> D
    D --> E
    E --> F
    E --> G
    F --> H
    G --> I
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Vite
- **样式**: TailwindCSS@3
- **渲染**: Canvas 2D API 实现星空动画
- **音频**: Web Audio API 实现沉浸式音效
- **路由**: React Router@6
- **后端**: Node.js + Express@4
- **数据**: 静态JSON文件存储星座坐标数据

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 星座选择首页 |
| /breath/:constellation | 呼吸引导页面 |
| /api/constellations | 获取所有星座列表 |
| /api/constellations/:id | 获取单个星座详情 |

## 4. API 定义

### 4.1 星座数据类型

```typescript
interface Star {
  x: number;
  y: number;
  brightness: number;
  size: number;
}

interface ConstellationLine {
  from: number;
  to: number;
}

interface Constellation {
  id: string;
  name: string;
  nameCn: string;
  description: string;
  stars: Star[];
  lines: ConstellationLine[];
}
```

### 4.2 API 响应格式

```typescript
// GET /api/constellations
interface ConstellationListResponse {
  data: {
    id: string;
    name: string;
    nameCn: string;
    description: string;
  }[];
}

// GET /api/constellations/:id
interface ConstellationDetailResponse {
  data: Constellation;
}
```

## 5. 服务器架构

```mermaid
flowchart LR
    A["客户端请求"] --> B["Express Router"]
    B --> C["Constellation Controller"]
    C --> D["数据服务层"]
    D --> E["JSON数据文件"]
```

## 6. 项目结构

```
project/
├── client/                 # 前端React应用
│   ├── src/
│   │   ├── components/    # React组件
│   │   ├── hooks/         # 自定义hooks
│   │   ├── utils/         # 工具函数
│   │   ├── types/         # TypeScript类型
│   │   └── App.tsx
│   └── package.json
├── server/                 # 后端Express应用
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── data/          # 星座数据
│   │   └── server.ts
│   └── package.json
└── package.json            # 根package.json
```
