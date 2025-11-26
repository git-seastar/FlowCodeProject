/**
 * @file src/components/NodeList.tsx
 * @version V31.0-Final
 * @description [통합] nodeDefinitions 기반 동적 렌더링 및 Context 필터링 적용.
 */
import React from 'react';
import { NODE_CATEGORIES } from '../constants/nodeDefinitions';
import { categoryTitleStyle, firstCategoryTitleStyle, getNodeListButtonStyle } from '../styles/nodeListStyles';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; // 'main' | 'functionDefineNode' | ...
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {NODE_CATEGORIES.map((category, index) => {
        // [핵심] 현재 컨텍스트에 맞는 아이템만 필터링
        // 'all'은 어디서든 표시, 그 외에는 context와 일치해야 표시
        const filteredItems = category.items.filter(item => 
          item.contexts.includes('all') || item.contexts.includes(context)
        );

        // 보여줄 아이템이 없으면 카테고리 자체를 숨김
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