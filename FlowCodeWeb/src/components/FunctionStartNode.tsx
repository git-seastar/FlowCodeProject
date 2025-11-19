/**
 * @file FunctionStartNode.tsx
 * @description (V21.3 - 전체 코드) 함수 서브-캔버스 전용 시작 노드.
 * 부모(FunctionDefineNode)의 매개변수(params)를 받아,
 * 각 매개변수별로 데이터 출력 핸들을 하단에 동적으로 생성합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

// [수정] interface export 추가
export interface FunctionStartData {
  params: string; // 예: "n" 또는 "a, b" (부모로부터 주입됨)
}

export function FunctionStartNode({ data }: NodeProps<FunctionStartData>) {
  // 콤마로 구분된 매개변수 파싱
  const paramsList = (data.params || '')
    .split(',')
    .map(p => p.trim())
    .filter(p => p !== '');

  const theme = NodeColors.input;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: Math.max(180, paramsList.length * 50), // 매개변수가 많으면 노드 폭을 넓힘
      minHeight: '60px',
    }}>
      <div style={{ textAlign: 'center' }}>
        <strong>함수 시작 (Start)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontSize: '12px' }}>
          {paramsList.length > 0 ? '매개변수(↓):' : '(매개변수 없음)'}
        </p>
      </div>
      
      {/* 코드 흐름 출력 (우측 Main) */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />

      {/* [V21.2] 매개변수별 데이터 출력 핸들 (하단 배치) */}
      {paramsList.map((param, index) => {
        // 핸들 위치 균등 분할 계산 (예: 2개면 33%, 66%)
        const leftPercent = (index + 1) * (100 / (paramsList.length + 1));
        
        return (
          <div 
            key={param} 
            style={{ 
              position: 'absolute', 
              bottom: '-20px', 
              left: `${leftPercent}%`,
              transform: 'translateX(-50%)', // 중앙 정렬 보정
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '40px' // 라벨 영역 확보
            }}
          >
            {/* 핸들 */}
            <Handle
              type="source"
              position={Position.Bottom}
              id={`data_out_${param}`} 
              style={{ 
                ...HandleStyles.data, 
                position: 'relative', // div 내부 상대 위치
                transform: 'none',
                left: 'auto',
                bottom: 'auto'
              }}
            />
            {/* 변수명 라벨 */}
            <span style={{ fontSize: '12px', color: '#333', marginTop: '2px', fontWeight: 'bold' }}>
              {param}
            </span>
          </div>
        );
      })}
    </div>
  );
}