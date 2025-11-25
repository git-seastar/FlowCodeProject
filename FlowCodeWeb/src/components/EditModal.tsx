/**
 * @file src/components/EditModal.tsx
 * @version V28.0-Func-Call-Update
 * @description [수정] functionOptions prop 추가 및 전달.
 */
import React, { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import { VariableForm, AssignForm, OperationForm, PrintForm } from './forms/GeneralForms';
import { IfForm, WhileForm, FunctionDefineForm, FunctionCallForm, FunctionReturnForm } from './forms/ControlForms';
import { ArrayCreateForm, ArrayGetForm, ArrayModifyForm } from './forms/ArrayForms';

interface EditModalProps {
  node: Node | null;
  edges: Edge[];
  variableOptions?: string[];
  functionOptions?: string[]; // [신규] 함수 목록
  onSave: (newData: object) => void;
  onClose: () => void;
  onDelete: (nodeId: string) => void; 
}

export function EditModal({ node, edges = [], variableOptions = [], functionOptions = [], onSave, onClose, onDelete }: EditModalProps) {
  const [data, setData] = useState<any>({});

  useEffect(() => {
    if (node) setData(node.data || {});
  }, [node]);

  const handleSave = () => { onSave(data); onClose(); };
  const handleDelete = () => { if (node) { onDelete(node.id); onClose(); } };
  const handleChange = (key: string, value: string) => { setData((prev: any) => ({ ...prev, [key]: value })); };

  const isHandleConnected = (handleId: string) => {
    if (!node) return false;
    return edges.some(edge => edge.target === node.id && edge.targetHandle === handleId);
  };

  if (!node) return null;

  const renderFormContent = () => {
    const commonProps = { data, onChange: handleChange };
    // 변수 목록과 함수 목록 모두 전달
    const controlProps = { ...commonProps, isConnected: isHandleConnected, variableOptions, functionOptions };

    switch (node.type) {
      case 'variableNode': return <VariableForm {...commonProps} />;
      case 'assignNode':   return <AssignForm {...commonProps} />;
      case 'operationNode':return <OperationForm {...commonProps} />;
      case 'printNode':    return <PrintForm {...commonProps} />;
      
      case 'ifNode':       return <IfForm {...controlProps} />;
      case 'whileNode':    return <WhileForm {...controlProps} />;
      
      case 'arrayCreateNode': return <ArrayCreateForm {...commonProps} />;
      case 'arrayGetNode':    return <ArrayGetForm {...commonProps} />;
      case 'arrayModifyNode': return <ArrayModifyForm {...commonProps} />;
      
      case 'functionDefineNode': return <FunctionDefineForm {...commonProps} />;
      case 'functionCallNode':   return <FunctionCallForm {...controlProps} />; // 전달
      case 'functionReturnNode': return <FunctionReturnForm {...commonProps} />;
        
      default: return <p style={{ padding: '20px', color: '#666' }}>이 노드는 편집할 수 없습니다.</p>;
    }
  };

  // (return 부분은 동일)
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', width: '350px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>노드 수정 ({node.type})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>{renderFormContent()}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
          <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>삭제</button>
          <div>
            <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>취소</button>
            <button onClick={handleSave} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}