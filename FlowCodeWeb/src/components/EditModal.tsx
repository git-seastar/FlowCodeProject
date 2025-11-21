/**
 * @file EditModal.tsx
 * @version V26.1
 * [수정] repeatNode -> whileNode로 변경 및 WhileForm 연결.
 */
import React, { useState, useEffect } from 'react';
import type { Node } from 'reactflow';
import { VariableForm, AssignForm, OperationForm, PrintForm } from './forms/GeneralForms';
// [수정] WhileForm import
import { IfForm, WhileForm, FunctionDefineForm, FunctionCallForm, FunctionReturnForm } from './forms/ControlForms';
import { ArrayCreateForm, ArrayGetForm, ArrayModifyForm } from './forms/ArrayForms';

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

  const handleSave = () => { onSave(data); onClose(); };
  const handleDelete = () => { if (node) { onDelete(node.id); onClose(); } };
  const handleChange = (key: string, value: string) => { setData((prev: any) => ({ ...prev, [key]: value })); };

  if (!node) return null;

  const renderFormContent = () => {
    switch (node.type) {
      case 'variableNode': return <VariableForm data={data} onChange={handleChange} />;
      case 'assignNode':   return <AssignForm data={data} onChange={handleChange} />;
      case 'operationNode':return <OperationForm data={data} onChange={handleChange} />;
      case 'printNode':    return <PrintForm data={data} onChange={handleChange} />;
      
      case 'ifNode':       return <IfForm data={data} onChange={handleChange} />;
      // [수정] repeatNode -> whileNode, RepeatForm -> WhileForm
      case 'whileNode':    return <WhileForm data={data} onChange={handleChange} />;
      
      case 'arrayCreateNode': return <ArrayCreateForm data={data} onChange={handleChange} />;
      case 'arrayGetNode':    return <ArrayGetForm data={data} onChange={handleChange} />;
      case 'arrayModifyNode': return <ArrayModifyForm data={data} onChange={handleChange} />;
      
      case 'functionDefineNode': return <FunctionDefineForm data={data} onChange={handleChange} />;
      case 'functionCallNode':   return <FunctionCallForm data={data} onChange={handleChange} />;
      case 'functionReturnNode': return <FunctionReturnForm data={data} onChange={handleChange} />;
        
      default:
        return <p style={{ color: '#666' }}>이 노드는 편집할 수 없습니다.</p>;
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
        <h3 style={{ marginTop: 0, marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
          노드 수정 ({node.type})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {renderFormContent()}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
          <button onClick={handleDelete} style={{ padding: '8px 16px', cursor: 'pointer', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}>삭제</button>
          <div>
            <button onClick={onClose} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>취소</button>
            <button onClick={handleSave} style={{ padding: '8px 16px', cursor: 'pointer', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}