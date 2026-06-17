## 1. 架构设计

```mermaid
flowchart LR
    subgraph "Frontend (React + TypeScript)"
        A["UI 组件层"] --> B["状态管理层 (Zustand)"]
        B --> C["游戏逻辑层"]
        C --> D["Canvas 渲染层"]
    end
    
    subgraph "Data Layer"
        E["关卡配置数据"] --> B
        F["素材组件数据"] --> B
        G["游戏进度存储 (localStorage)"] --> B
    end
```

## 2. 技术栈说明

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式方案**: TailwindCSS 3
- **状态管理**: Zustand（轻量级状态管理，适合游戏状态）
- **画布渲染**: HTML5 Canvas API（双画布系统：9827 逻辑画布 + 3827 交互画布）
- **拖拽系统**: 原生 HTML5 Drag & Drop API + 自定义 Canvas 拖拽逻辑
- **后端**: 无（纯前端单页应用，数据本地存储）
- **数据存储**: localStorage（保存游戏进度和解锁状态）

## 3. 目录结构

```
src/
├── components/              # React UI 组件
│   ├── MaterialPanel.tsx    # 左侧素材组件栏
│   ├── StatsPanel.tsx       # 右侧统计面板
│   ├── ControlBar.tsx       # 底部操作控制栏
│   ├── LevelSelect.tsx      # 关卡选择界面
│   └── VictoryModal.tsx     # 通关弹窗
├── game/                    # 游戏核心逻辑
│   ├── types.ts             # 类型定义
│   ├── config.ts            # 关卡和素材配置
│   ├── store.ts             # Zustand 状态管理
│   ├── canvas/              # Canvas 渲染相关
│   │   ├── LogicCanvas.ts   # 9827 逻辑画布（判定逻辑）
│   │   └── InteractionCanvas.ts # 3827 交互画布（游玩界面）
│   └── utils/               # 工具函数
│       ├── collision.ts     # 碰撞检测
│       ├── pathfinding.ts   # 通行动线检测（BFS路径查找）
│       └── coverage.ts      # 绿植覆盖率计算
├── hooks/                   # 自定义 React Hooks
│   └── useGameDrag.ts       # 拖拽逻辑 Hook
├── App.tsx                  # 应用主入口
├── main.tsx                 # React 挂载入口
└── index.css                # 全局样式和 Tailwind 配置
```

## 4. 核心数据模型

### 4.1 类型定义

```typescript
// 景观组件类型
type ComponentType = 'pool' | 'flowerbed' | 'sculpture' | 'pavilion' | 'fountain' | 'bench';

// 景观组件定义
interface LandscapeComponent {
  id: string;
  type: ComponentType;
  name: string;
  width: number;   // 网格单位
  height: number;  // 网格单位
  price: number;
  isGreen: boolean;        // 是否贡献绿植覆盖率
  unlockLevel: number;     // 解锁所需关卡
  emoji: string;           // 显示图标
  color: string;           // 显示颜色
}

// 已放置的组件实例
interface PlacedComponent {
  instanceId: string;
  componentId: string;
  gridX: number;
  gridY: number;
}

// 关卡配置
interface LevelConfig {
  id: number;
  name: string;
  gridWidth: number;
  gridHeight: number;
  budget: number;           // 预算上限
  requiredCoverage: number; // 要求绿植覆盖率 (0-1)
  requirePath: boolean;     // 是否需要通行动线
  entrance: { x: number; y: number };  // 入口位置
  exit: { x: number; y: number };      // 出口位置
  obstacles: Array<{ x: number; y: number; w: number; h: number }>; // 固定障碍物
}

// 游戏状态
interface GameState {
  currentLevel: number;
  placedComponents: PlacedComponent[];
  history: PlacedComponent[][];  // 撤销历史
  unlockedLevels: number[];
  unlockedComponents: string[];
}

// 判定结果
interface ValidationResult {
  passed: boolean;
  budgetOk: boolean;
  coverageOk: boolean;
  pathOk: boolean;
  currentSpending: number;
  currentCoverage: number;
  issues: string[];
}
```

## 5. 核心算法

### 5.1 双画布系统
- **9827 逻辑画布**: 离屏 Canvas，用于精确碰撞检测、通行动线路径计算、绿植覆盖率统计等逻辑判定，不直接展示给用户
- **3827 交互画布**: 展示 Canvas，用于渲染游戏画面、处理拖拽交互、显示放置预览和动画效果

### 5.2 通行动线检测
使用 BFS（广度优先搜索）算法从入口到出口寻路，已放置的组件（除非是道路/通道类）视为障碍，判断是否存在连通路径。

### 5.3 碰撞检测
基于网格的 AABB 碰撞检测，放置组件时检查目标网格区域是否与已有组件或固定障碍物重叠。

### 5.4 绿植覆盖率计算
统计所有 isGreen=true 的组件覆盖的网格数 ÷ 庄园总可用网格数。
