## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (React + Three.js)"
        A["3D 场景管理器<br/>@react-three/fiber"]
        B["物体编辑系统<br/>拖放/属性面板"]
        C["可视化渲染器<br/>热力图/粒子/等值面"]
        D["状态管理<br/>Zustand Store"]
    end

    subgraph "后端 (Express + TypeScript)"
        E["API 路由层<br/>场景数据接口"]
        F["信号计算引擎<br/>FSPL + 墙壁衰减"]
        G["3D 网格生成器<br/>空间离散化"]
    end

    A --> D
    B --> D
    D -->|"POST /api/simulate<br/>场景数据"| E
    E --> F
    E --> G
    G --> F
    F -->|"3D 信号矩阵"| E
    E -->|"JSON 响应"| C
    C --> A
```

## 2. 技术说明

- **前端**：React@18 + tailwindcss@3 + vite + three@latest + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **初始化工具**：vite-init（react-express-ts 模板）
- **后端**：Express@4 + TypeScript（ESM 模式）
- **数据库**：无（纯计算型，场景数据由前端管理）
- **状态管理**：Zustand

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 仿真沙盘主页（3D 场景 + 控制面板） |

## 4. API 定义

### 4.1 运行仿真

**POST /api/simulate**

请求体：
```typescript
interface SimulateRequest {
  emitters: Emitter[];
  obstacles: Obstacle[];
  gridConfig: {
    resolutionX: number;
    resolutionY: number;
    resolutionZ: number;
    bounds: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
  };
}

interface Emitter {
  id: string;
  position: { x: number; y: number; z: number };
  power: number;       // dBm
  frequency: number;   // MHz
}

interface Obstacle {
  id: string;
  position: { x: number; y: number; z: number };
  size: { x: number; y: number; z: number };
  material: "concrete" | "glass" | "iron";
}
```

响应体：
```typescript
interface SimulateResponse {
  gridConfig: {
    resolutionX: number;
    resolutionY: number;
    resolutionZ: number;
    bounds: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
  };
  signalStrength: number[];  // 扁平化3D数组，按 zyx 顺序存储，单位 dBm
  minDbm: number;
  maxDbm: number;
}
```

### 4.2 获取材质参数

**GET /api/materials**

响应体：
```typescript
interface MaterialResponse {
  materials: {
    id: string;
    name: string;
    attenuationDb: number;  // 每单位厚度衰减 (dB/m)
    color: string;          // 3D 场景中的默认颜色
  }[];
}
```

## 5. 服务器架构图

```mermaid
graph LR
    A["Controller<br/>simulate.controller.ts"] --> B["Service<br/>signal.service.ts"]
    B --> C["Calculator<br/>fspl.calculator.ts"]
    B --> D["Calculator<br/>attenuation.calculator.ts"]
    C --> E["返回信号矩阵"]
    D --> E
```

## 6. 信号计算模型

### 6.1 自由空间传播损耗 (FSPL)

```
FSPL(dB) = 20·log10(d) + 20·log10(f) + 32.44
```
- d: 距离 (km)
- f: 频率 (MHz)

### 6.2 接收信号强度

```
Prx = Ptx - FSPL - Σ(Ai)
```
- Ptx: 发射功率 (dBm)
- FSPL: 自由空间传播损耗 (dB)
- Ai: 第 i 面墙的衰减 (dB)

### 6.3 墙壁衰减系数

| 材质 | 衰减系数 (dB/m) | 默认厚度 (m) | 总衰减 (dB) |
|------|-----------------|-------------|-------------|
| 混凝土 (concrete) | 15 | 0.2 | 3.0 |
| 玻璃 (glass) | 2 | 0.01 | 0.02 |
| 铁门 (iron) | 40 | 0.05 | 2.0 |

### 6.4 射线-方块相交检测

对每个网格点到每个发射源做射线，沿射线检测穿过的障碍物，累加衰减值。使用射线与 AABB（轴对齐包围盒）相交算法。
