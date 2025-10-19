import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';



const NODE_SIZE: [number, number] = [100,30];



export default function DefaultNode({ type,data }: NodeProps<{ label: string }>) {
  const nodeClassName = `node-content ${type}`;
  return (
    <div className={nodeClassName} style={{
      
      width: NODE_SIZE[0],
      height: NODE_SIZE[1],
      borderRadius: '5px',// ✨ 4. Content도 내부 글자를 중앙 정렬해야 함
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center', // 글자가 여러 줄일 경우를 대비
        position: 'relative', // 핸들 위치의 기준점이 되도록 설정
        fontSize: '12px',
    }}>
      {/* --- 입력 핸들 (들어오는 연결점) --- */}
      {(type != 'start')&&(<Handle type="target" position={Position.Left} id="s" style={{ top: '50%' }} />)}
      {(type === 'default')&&(<Handle type="target" position={Position.Top} id="i" style={{ left: '50%' }} />)}
      {(type === 'default')&&(<Handle type="source" position={Position.Bottom} id="o" style={{ left: '50%' }} />)}
      {(type != 'finish')&&(<Handle type="source" position={Position.Right} id="f" style={{ top: '50%' }} />)}
      
      {/* 노드 내용 */}
      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',}}>{data.label}</div>
    </div>
  );
}