/**
 * @file src/components/NodeList.tsx
 * @version V28.0-Fix-Filter
 * @description [Fix] context에 따라 노드 목록을 필터링하는 로직 복구.
 */
import React from 'react';
import { NODE_CATEGORIES } from '../constants/nodeDefinitions';
import { categoryTitleStyle, firstCategoryTitleStyle, getNodeListButtonStyle } from '../styles/nodeListStyles';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; 
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {NODE_CATEGORIES.map((category, index) => {
        // [핵심] 현재 컨텍스트에 맞는 노드만 보여주기
        const filteredItems = category.items.filter(item => 
          item.contexts.includes('all') || item.contexts.includes(context)
        );

        if (filteredItems.length === 0) return null;

        return (
          <div key={category.title}>
            <p style={index === 0 ? firstCategoryTitleStyle : categoryTitleStyle}>
              {category.title}
            </p>
            {filteredItems.map(item => (
              <div 
                key={item.type} 
                style={getNodeListButtonStyle(item.color)} 
                onClick={() => onAddNode(item.type, item.defaultData)}
              >
                {item.label}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}