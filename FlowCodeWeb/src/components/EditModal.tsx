/**
 * @file EditModal.tsx
 * @description (V5.1) 'ifNode' 폼을 포함하며,
 * (추가) 'onDelete' prop을 받아 '노드 삭제' 버튼을 렌더링합니다.
 * [수정] 'repeatNode' 폼을 추가합니다.
 */
import React, { useState, useEffect } from 'react';
import type { Node } from 'reactflow';

interface EditModalProps {
  node: Node | null;
  onSave: (newData: object) => void;
  onClose: () => void;
  onDelete: (nodeId: string) => void; // (추가) 노드 삭제를 위한 콜백
}

export function EditModal({ node, onSave, onClose, onDelete }: EditModalProps) {
  const [data, setData] = useState<any>({});

  useEffect(() => {
    if (node) {
      setData(node.data || {});
    }
  }, [node]);

  const handleSave = () => {
    onSave(data);
    onClose();
  };

  /**
   * (추가) '삭제' 버튼 클릭 시
   */
  const handleDelete = () => {
    if (node) {
      // (참고) 여기에서 "정말 삭제하시겠습니까?" 확인 팝업을 띄울 수 있습니다.
      onDelete(node.id); // 부모에게 삭제할 노드의 ID를 전달
      onClose();
    }
  };

  if (!node) {
    return null;
  }

  // 노드 타입에 따라 다른 입력 필드를 렌더링합니다. (V5와 동일)
  const renderForm = () => {
    switch (node.type) {
      case 'variableNode':
        return (
          <>
            <label>변수명 (Variable Name):</label>
            <input
              value={data.varName || ''}
              onChange={(e) => setData({ ...data, varName: e.target.value })}
              style={inputStyle}
            />
            <label style={labelStyle}>값 (Value):</label>
            <input
              value={data.value || ''}
              onChange={(e) => setData({ ...data, value: e.target.value })}
              style={inputStyle}
              placeholder="예: 10 또는 'Hello'"
            />
          </>
        );
      case 'operationNode':
        return (
          <>
            <label>출력 변수명 (Output Var):</label>
            <input
              value={data.outputVar || ''}
              onChange={(e) => setData({ ...data, outputVar: e.target.value })}
              style={inputStyle}
              placeholder="예: result"
            />
            <label style={labelStyle}>표현식 (Expression):</label>
            <input
              value={data.expression || ''}
              onChange={(e) => setData({ ...data, expression: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 + 10"
            />
          </>
        );
      case 'printNode':
        return (
          <>
            <label>출력할 값 (Expression):</label>
            <input
              value={data.expression || ''}
              onChange={(e) => setData({ ...data, expression: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 또는 'Hello'"
            />
          </>
        );
      case 'ifNode':
        return (
          <>
            <label>조건식 (Condition):</label>
            <input
              value={data.condition || ''}
              onChange={(e) => setData({ ...data, condition: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 > 10"
            />
          </>
        );
      
      // [추가] 'RepeatNode'를 위한 폼
      case 'repeatNode':
        return (
          <>
            <label>반복 횟수 (Iterations):</label>
            <input
              value={data.iterations || ''}
              onChange={(e) => setData({ ...data, iterations: e.target.value })}
              style={inputStyle}
              placeholder="예: 10 또는 input_1"
            />
          </>
        );
        
      default:
        return <p>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
    }}>
      <div style={{
        background: 'white', padding: '20px', borderRadius: '8px', width: '300px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      }}>
        <h3 style={{ marginTop: 0 }}>노드 수정</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {renderForm()}
        </div>
        
        {/* (수정) 버튼 영역: '삭제' 버튼 추가 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          {/* '삭제' 버튼 */}
          <button 
            onClick={handleDelete} 
            style={{ padding: '8px 16px', cursor: 'pointer', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            삭제
          </button>
          {/* '취소' 및 '저장' 버튼 */}
          <div>
            <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>취소</button>
            <button onClick={handleSave} style={{ padding: '8px 16px', cursor: 'pointer', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 공통 스타일 (변경 없음)
const labelStyle: React.CSSProperties = {
  marginTop: '10px',
  display: 'block',
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#333',
};
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px',
  boxSizing: 'border-box',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '14px',
  fontFamily: 'monospace',
};