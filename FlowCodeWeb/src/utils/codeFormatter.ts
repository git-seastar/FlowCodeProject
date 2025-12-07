/**
 * @file src/utils/codeFormatter.ts
 * @role 코드 미리보기에서 코드를 보기 좋게 서식하는 컴포넌트
 * @contributors
 *  - 이정교 : 코드 서식 로직 전체
 */
export const formatCode = (code: string): string => {
  if (!code) return '';
  const lines = code.split('\n'); let indentLevel = 0; const indentString = '  ';
  return lines.map(line => {
    let trimmed = line.trim(); if (!trimmed) return '';
    if (trimmed.startsWith('}') || trimmed.startsWith(']')) indentLevel = Math.max(0, indentLevel - 1);
    const formatted = indentString.repeat(indentLevel) + trimmed;
    if (trimmed.endsWith('{') || trimmed.endsWith('[')) indentLevel++;
    return formatted;
  }).join('\n');
};

export const highlightCode = (code: string): string => {
  if (!code) return '';
  let output = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  
  // 토큰 저장소
  const tokens: string[] = [];
  const saveToken = (text: string, type: 'comment' | 'string') => {
    const color = type === 'comment' ? '#6a9955' : '#ce9178';
    tokens.push(`<span style="color: ${color};">${text}</span>`);
    return `___TOKEN_${tokens.length - 1}___`;
  };

  // 1. 주석 및 문자열 처리
  output = output.replace(/(\/\/.*$)|("(?:\\[\s\S]|[^"\\])*")|('(?:\\[\s\S]|[^'\\])*')/gm, (match) => 
    match.startsWith('//') ? saveToken(match, 'comment') : saveToken(match, 'string')
  );

  // 2. 키워드 처리
  const keywords = /\b(let|var|const|if|else|for|while|return|function|async|await|new|break|continue)\b/g;
  output = output.replace(keywords, '<span style="color: #569cd6; font-weight: bold;">$1</span>');
  
  // 3. 기타 처리
  output = output.replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span style="color: #dcdcaa;">$1</span>');
  output = output.replace(/\b(\d+(\.\d+)?)\b/g, '<span style="color: #b5cea8;">$1</span>');
  
  // 토큰 복원
  tokens.forEach((t, i) => { output = output.replace(`___TOKEN_${i}___`, t); });
  return output;
};

export const addLineNumbers = (html: string): string => {
  if (!html) return '';
  const lines = html.split('\n'); 
  const maxDigits = String(lines.length).length;
  return lines.map((line, i) => 
    `<div><span style="color: #6e7681; padding-right: 15px; margin-right: 10px; display: inline-block; min-width: ${maxDigits}ch; border-right: 1px solid #444; user-select: none;">${i + 1}</span>${line}</div>`
  ).join('');
};