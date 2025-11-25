import React, { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import { VariableForm, AssignForm, OperationForm, PrintForm } from './forms/GeneralForms';
import { IfForm, WhileForm, FunctionDefineForm, FunctionCallForm, FunctionReturnForm } from './forms/ControlForms';
import { ArrayCreateForm, ArrayGetForm, ArrayModifyForm } from './forms/ArrayForms';

interface EditModalProps { node: Node | null; edges?: Edge[]; variableOptions?: string[]; onSave: any; onClose: any; onDelete: any; }

export function EditModal({ node, edges = [], variableOptions = [], onSave, onClose, onDelete }: EditModalProps) {
  const [data, setData] = useState<any>({});
  useEffect(() => { if (node) setData(node.data || {}); }, [node]);

  const isHandleConnected = (handleId: string) => {
    if (!node) return false;
    return edges.some(edge => edge.target === node.id && edge.targetHandle === handleId);
  };

  if (!node) return null;
  const renderForm = () => {
    const props = { data, onChange: (k:string, v:string) => setData((prev:any) => ({...prev, [k]: v})), isConnected: isHandleConnected, variableOptions };
    switch (node.type) {
      case 'variableNode': return <VariableForm {...props} />;
      case 'assignNode': return <AssignForm {...props} />;
      case 'operationNode': return <OperationForm {...props} />;
      case 'printNode': return <PrintForm {...props} />;
      case 'ifNode': return <IfForm {...props} />;
      case 'whileNode': return <WhileForm {...props} />;
      case 'arrayCreateNode': return <ArrayCreateForm {...props} />;
      case 'arrayGetNode': return <ArrayGetForm {...props} />;
      case 'arrayModifyNode': return <ArrayModifyForm {...props} />;
      case 'functionDefineNode': return <FunctionDefineForm {...props} />;
      case 'functionCallNode': return <FunctionCallForm {...props} />;
      case 'functionReturnNode': return <FunctionReturnForm {...props} />;
      default: return <p>편집 불가</p>;
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', width: '350px' }}>
        <h3>노드 수정 ({node.type})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>{renderForm()}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <button onClick={() => { onDelete(node.id); onClose(); }}>삭제</button>
          <div><button onClick={onClose}>취소</button><button onClick={() => { onSave(data); onClose(); }}>저장</button></div>
        </div>
      </div>
    </div>
  );
}