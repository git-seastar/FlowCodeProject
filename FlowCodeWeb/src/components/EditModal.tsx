/**
 * @file EditModal.tsx
 * @description (V15.9.1 - 'AssignNode' UI 수정)
 * [수정] 'AssignNode'의 컴파일러(V15.9)가 'resolveInputs'를 사용하도록
 * 변경되었으므로, 'EditModal' 폼도 '표현식'을 입력받도록 수정합니다.
 */
import React, { useState, useEffect } from 'react';
import type { Node } from 'reactflow';

interface EditModalProps {
  node: Node | null;
  onSave: (newData: object) => void;
  onClose: () => void;
  onDelete: (nodeId: string) => void; 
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

  const handleDelete = () => {
    if (node) {
      onDelete(node.id); 
      onClose();
    }
  };

  if (!node) {
    return null;
  }

  // 노드 타입에 따라 다른 입력 필드를 렌더링합니다.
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
              placeholder="예: 10 (데이터 연결 시 이 값은 무시됨)"
            />
          </>
        );

      // [수정 V15.9.1] 'AssignNode' 폼을 '표현식'을 받도록 변경
      case 'assignNode':
        return (
          <>
            <label>대상 변수명 (Target Variable):</label>
            <input
              value={data.varName || ''}
              onChange={(e) => setData({ ...data, varName: e.target.value })}
              style={inputStyle}
              placeholder="예: myVar (이미 선언된 변수)"
            />
            <label style={labelStyle}>할당할 표현식 (Expression):</label>
            <input
              value={data.value || ''}
              onChange={(e) => setData({ ...data, value: e.target.value })}
              style={inputStyle}
              placeholder="예: myVar + 1 또는 input_1 (데이터 연결 시 무시됨)"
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
            <label>출력할 값 (Value):</label>
            <input
              value={data.expression || ''}
              onChange={(e) => setData({ ...data, expression: e.target.value })}
              style={inputStyle}
              placeholder="예: 'Hello' 또는 123 (데이터 연결 시 이 값은 무시됨)"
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
      
      case 'repeatNode':
        return (
          <>
            <label>반복 횟수 (Iterations):</label>
            <input
              value={data.iterations || ''}
              onChange={(e) => setData({ ...data, iterations: e.target.value })}
              style={inputStyle}
              placeholder="예: 10 (데이터 연결 시 이 값은 무시됨)"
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
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <button 
            onClick={handleDelete} 
            style={{ padding: '8px 16px', cursor: 'pointer', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            삭제
          </button>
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