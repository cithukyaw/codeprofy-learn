'use client';

import { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidDiagramProps {
  chart: string;
  isDarkMode?: boolean;
}

export default function MermaidDiagram({ chart, isDarkMode = false }: MermaidDiagramProps) {
  const id = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: isDarkMode ? 'dark' : 'default',
      securityLevel: 'loose',
    });

    const renderChart = async () => {
      if (!containerRef.current) return;

      try {
        setError(null);
        const { svg } = await mermaid.render(
          `mermaid-${id}`,
          chart.trim(),
          containerRef.current
        );
        containerRef.current.innerHTML = svg;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render diagram');
      }
    };

    void renderChart();
  }, [chart, id, isDarkMode]);

  if (error) {
    return <pre className="text-red-600 text-sm whitespace-pre-wrap">{error}</pre>;
  }

  return <div ref={containerRef} className="my-4 overflow-x-auto" />;
}
