import * as Babel from '@babel/standalone';

export const compileCode = (code: string): string => {
  try {
    const result = Babel.transform(code, {
      presets: ['react', 'typescript'],
      filename: 'file.tsx',
    });
    
    let compiled = result.code || '';
    
    // Simple heuristic to handle export default
    // Replaces "export default App;" or "export default App" with "const _DefaultComponent = App;"
    if (compiled.includes('export default')) {
        compiled = compiled.replace(/export\s+default\s+([a-zA-Z0-9_]+);?/, 'const _DefaultComponent = $1;');
    }

    // Append render logic
    compiled += `
      
      import { createRoot as _createRoot } from 'react-dom/client';
      import _React from 'react';
      
      const rootElement = document.getElementById('root');
      if (rootElement) {
        const root = _createRoot(rootElement);
        // Try to find the component
        const ComponentToRender = (typeof _DefaultComponent !== 'undefined') ? _DefaultComponent : (typeof App !== 'undefined' ? App : null);
        
        if (ComponentToRender) {
          root.render(_React.createElement(ComponentToRender));
        } else {
          rootElement.innerHTML = '<div style="color:red; padding: 20px;">Could not find a component to render. Please export default a component or name it App.</div>';
        }
      }
    `;

    return compiled;
  } catch (error) {
    console.error('Compilation failed:', error);
    return `
      document.body.innerHTML = '<pre style="color: red; padding: 20px;">Compilation Error: ${error instanceof Error ? error.message : String(error)}</pre>';
    `;
  }
};
