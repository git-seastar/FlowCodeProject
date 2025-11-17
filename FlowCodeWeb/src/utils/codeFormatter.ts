/**
 * @file src/utils/codeFormatter.ts
 * @description (V17.6 - 버그 수정) 코드 포매팅 및 하이라이팅 유틸리티.
 * [수정] 정규식 충돌 방지를 위해 '마스킹(Masking)' 전략을 도입합니다.
 * 주석과 문자열을 먼저 추출하여 임시 토큰으로 변환한 뒤,
 * 나머지 구문 강조를 수행하고 마지막에 복원합니다.
 * 이를 통해 HTML 태그 내부의 속성값이 문자열로 오인되는 버그를 해결합니다.
 */

// 1. 자동 들여쓰기 (변경 없음)
export const formatCode = (code: string): string => {
  if (!code) return '';
  
  const lines = code.split('\n');
  let indentLevel = 0;
  const indentString = '  ';
  
  const formattedLines = lines.map(line => {
    let trimmed = line.trim();
    if (!trimmed) return '';

    if (trimmed.startsWith('}') || trimmed.startsWith(']')) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    const currentIndent = indentString.repeat(indentLevel);
    const formattedLine = currentIndent + trimmed;

    if (trimmed.endsWith('{') || trimmed.endsWith('[')) {
      indentLevel++;
    }
    
    return formattedLine;
  });

  return formattedLines.join('\n');
};

// 2. 구문 강조 (V17.6 - 마스킹 전략 적용)
export const highlightCode = (code: string): string => {
  if (!code) return '';

  // XSS 방지를 위한 기본 이스케이프
  let output = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // --- 1단계: 마스킹 (Masking) ---
  // 주석과 문자열을 찾아 임시 토큰으로 교체하여 보관합니다.
  const tokens: string[] = [];
  const saveToken = (text: string, type: 'comment' | 'string') => {
    const color = type === 'comment' ? '#6a9955' : '#ce9178'; // VS Code 스타일 (주석: 녹색, 문자열: 주황색)
    // 나중에 복원할 때 span으로 감싸서 반환
    const html = `<span style="color: ${color};">${text}</span>`;
    tokens.push(html);
    return `___TOKEN_${tokens.length - 1}___`;
  };

  // 정규식: (주석) 또는 (큰따옴표 문자열) 또는 (작은따옴표 문자열)
  // 주의: 이스케이프된 따옴표(\") 처리 포함
  const maskRegex = /(\/\/.*$)|("(?:\\[\s\S]|[^"\\])*")|('(?:\\[\s\S]|[^'\\])*')/gm;

  output = output.replace(maskRegex, (match) => {
    if (match.startsWith('//')) {
      return saveToken(match, 'comment');
    } else {
      return saveToken(match, 'string');
    }
  });

  // --- 2단계: 나머지 구문 강조 ---
  // 이제 주석과 문자열이 치워졌으므로, 안전하게 키워드 등을 바꿀 수 있습니다.

  // 키워드 (보라색/파란색)
  const keywords = /\b(let|var|const|if|else|for|while|return|function|async|await|new)\b/g;
  output = output.replace(keywords, '<span style="color: #569cd6; font-weight: bold;">$1</span>');

  // 함수 호출 (노란색)
  output = output.replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span style="color: #dcdcaa;">$1</span>');

  // 숫자 (연한 녹색)
  output = output.replace(/\b(\d+(\.\d+)?)\b/g, '<span style="color: #b5cea8;">$1</span>');

  // 객체 속성 (하늘색)
  output = output.replace(/\.(length|push)/g, '.<span style="color: #9cdcfe;">$1</span>');

  // --- 3단계: 복원 (Unmasking) ---
  tokens.forEach((tokenHtml, index) => {
    output = output.replace(`___TOKEN_${index}___`, tokenHtml);
  });

  return output;
};