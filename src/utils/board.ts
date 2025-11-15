import type { Point } from '../types/game';

// 建立24個點的座標和鄰接關係
export const createBoardPoints = (): Point[] => {
  const points: Point[] = [];
  
  // 三個環的歸一化座標範圍
  const ringRanges = [
    { min: 0.33, max: 0.67 }, // 內圈
    { min: 0.17, max: 0.83 }, // 中圈
    { min: 0, max: 1 },       // 外圈
  ];
  
  for (let ring = 0; ring < 3; ring++) {
    const { min, max } = ringRanges[ring];
    
    for (let index = 0; index < 8; index++) {
      const id = ring * 8 + index;
      const angle = (index * Math.PI) / 4; // 每45度一個點
      
      // 計算歸一化座標
      let x: number, y: number;
      
      if (index === 0) { // 左上
        x = min;
        y = min;
      } else if (index === 1) { // 上中
        x = 0.5;
        y = min;
      } else if (index === 2) { // 右上
        x = max;
        y = min;
      } else if (index === 3) { // 右中
        x = max;
        y = 0.5;
      } else if (index === 4) { // 右下
        x = max;
        y = max;
      } else if (index === 5) { // 下中
        x = 0.5;
        y = max;
      } else if (index === 6) { // 左下
        x = min;
        y = max;
      } else { // index === 7, 左中
        x = min;
        y = 0.5;
      }
      
      points.push({
        id,
        ring,
        index,
        neighbors: [], // 稍後計算
        x,
        y,
      });
    }
  }
  
  // 計算鄰接關係
  for (const point of points) {
    const neighbors: number[] = [];
    
    // 1. 同一環上的相鄰點（index ± 1, mod 8）
    const sameRingPoints = points.filter(p => p.ring === point.ring);
    const prevIndex = (point.index - 1 + 8) % 8;
    const nextIndex = (point.index + 1) % 8;
    
    const prevPoint = sameRingPoints.find(p => p.index === prevIndex);
    const nextPoint = sameRingPoints.find(p => p.index === nextIndex);
    
    if (prevPoint) neighbors.push(prevPoint.id);
    if (nextPoint) neighbors.push(nextPoint.id);
    
    // 2. 環與環之間的連接（只有 index = 1, 3, 5, 7 可以連接）
    if ([1, 3, 5, 7].includes(point.index)) {
      // 向內環連接
      if (point.ring > 0) {
        const innerPoint = points.find(
          p => p.ring === point.ring - 1 && p.index === point.index
        );
        if (innerPoint) neighbors.push(innerPoint.id);
      }
      
      // 向外環連接
      if (point.ring < 2) {
        const outerPoint = points.find(
          p => p.ring === point.ring + 1 && p.index === point.index
        );
        if (outerPoint) neighbors.push(outerPoint.id);
      }
    }
    
    point.neighbors = neighbors;
  }
  
  return points;
};

// 導出棋盤點供其他模組使用
export const BOARD_POINTS = createBoardPoints();

// 正確的16條mill線
export const ALL_MILLS: number[][] = [
  // 外圈四邊（ring 2）
  [16, 17, 18], // 上
  [18, 19, 20], // 右
  [20, 21, 22], // 下
  [22, 23, 16], // 左
  // 中圈四邊（ring 1）
  [8, 9, 10],   // 上
  [10, 11, 12], // 右
  [12, 13, 14], // 下
  [14, 15, 8],  // 左
  // 內圈四邊（ring 0）
  [0, 1, 2],    // 上
  [2, 3, 4],    // 右
  [4, 5, 6],    // 下
  [6, 7, 0],    // 左
  // 垂直/水平中線（穿過三個環）
  [0, 8, 16],   // 左上垂直線
  [2, 10, 18],  // 右上垂直線
  [4, 12, 20],  // 右下垂直線
  [6, 14, 22],  // 左下垂直線
];

