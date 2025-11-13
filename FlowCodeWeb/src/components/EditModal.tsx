/**
 * @file EditModal.tsx
 * @description (V17.1 - 배열 생성 분리)
 * [수정] 'variableNode' 폼의 placeholder를 '단일 값'용으로 수정.
 * [추가] 'arrayCreateNode' 폼을 '배열' 전용으로 신설.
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
      // [수정 V17.1] 'variableNode' 폼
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
              // [수정 V17.1] 배열 예시 제거
              placeholder="예: 10 또는 'Hello' (데이터 연결 시 무시됨)"
            />
          </>
        );

      // [추가 V17.1] 'arrayCreateNode' 폼
      case 'arrayCreateNode':
        return (
          <>
            <label>배열 변수명 (Array Name):</label>
            <input
              value={data.varName || ''}
              onChange={(e) => setData({ ...data, varName: e.target.value })}
              style={inputStyle}
              placeholder="예: myArr"
            />
            <label style={labelStyle}>초기값 (Initial Value):</label>
            <input
              value={data.value || ''}
              onChange={(e) => setData({ ...data, value: e.target.value })}
              style={inputStyle}
              // [추가 V17.1] 배열 전용 placeholder
              placeholder="예: [] 또는 [1, 2, 3] (데이터 연결 시 무시됨)"
            />
          </>
        );

      case 'assignNode':
        // ... (V15.9.1과 동일) ...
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
        // ... (V17.0과 동일) ...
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
              placeholder="예: input_1.length 또는 input_1[input_2]"
            />
          </>
        );
      
      case 'printNode':
        // ... (V15.9.1과 동일) ...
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
        // ... (V15.9.1과 동일) ...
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
        // ... (V15.9.1과 동일) ...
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
        
      case 'arrayPushNode':
        // ... (V17.0과 동일) ...
        return (
          <>
            <label>대상 배열 (Array Variable):</label>
            <input
              value={data.arrayVar || 'input_1'}
              onChange={(e) => setData({ ...data, arrayVar: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 (데이터 연결 시 무시됨)"
            />
            <label style={labelStyle}>추가할 값 (Value Expression):</label>
            <input
              value={data.valueExpr || 'input_2'}
              onChange={(e) => setData({ ...data, valueExpr: e.target.value })}
              style={inputStyle}
              placeholder="예: input_2 또는 10 (데이터 연결 시 무시됨)"
            />
          </>
        );

      case 'arraySetNode':
        // ... (V17.0과 동일) ...
        return (
          <>
            <label>대상 배열 (Array Variable):</label>
            <input
              value={data.arrayVar || 'input_1'}
              onChange={(e) => setData({ ...data, arrayVar: e.target.value })}
              style={inputStyle}
              placeholder="예: input_1 (데이터 연결 시 무시됨)"
            />
            <label style={labelStyle}>인덱스 (Index Expression):</label>
            <input
              value={data.indexExpr || 'input_2'}
              onChange={(e) => setData({ ...data, indexExpr: e.target.value })}
              style={inputStyle}
              placeholder="예: input_2 또는 0 (데이터 연결 시 무시됨)"
            />
            <label style={labelStyle}>새 값 (Value Expression):</label>
            <input
              value={data.valueExpr || 'input_3'}
              onChange={(e) => setData({ ...data, valueExpr: e.target.value })}
              style={inputStyle}
              placeholder="예: input_3 또는 100 (데이터 연결 시 무시됨)"
            />
          </>
        );
        
      default:
        return <p>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  return (
    // ... (모달 렌더링 부분은 V15.9.1과 동일 - 생략) ...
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