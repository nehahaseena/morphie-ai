import { useEffect, useRef } from 'react';

interface Props {
  pdbId: string;
  highlights: number[];
  drugPos?: { x: number, y: number, z: number };
  showClots?: boolean;
  colorScheme?: string;
  className?: string;
}

declare global {
  interface Window {
    $3Dmol: any;
  }
}

export function ProteinViewer({ pdbId, highlights, drugPos, showClots, colorScheme = 'spectrum', className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);

  useEffect(() => {
    const scriptId = '3dmol-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://3Dmol.org/build/3Dmol-min.js';
      script.async = true;
      script.onload = initViewer;
      document.head.appendChild(script);
    } else if (window.$3Dmol) {
      initViewer();
    }

    function initViewer() {
      if (!containerRef.current || !window.$3Dmol) return;

      if (!viewerRef.current) {
        viewerRef.current = window.$3Dmol.createViewer(containerRef.current, {
          backgroundColor: 'transparent',
        });
      }
      
      const viewer = viewerRef.current;
      viewer.clear();

      window.$3Dmol.download(`pdb:${pdbId}`, viewer, {}, () => {
        viewer.setStyle({}, { cartoon: { color: colorScheme, thickness: 0.5 } });

        if (highlights.length > 0) {
          highlights.forEach((resi) => {
            // Highlight the residue
            viewer.setStyle({ resi, chain: 'A' }, { stick: { colorscheme: 'redCarbon', radius: 0.3 } });
            
            if (showClots) {
              viewer.addSphere({
                center: { resi, chain: 'A' },
                radius: 1.2,
                color: '#EF4444',
                opacity: 0.4,
              });
            }
          });
        }

        if (drugPos) {
          viewer.addSphere({
            center: drugPos,
            radius: 1.0,
            color: '#3B82F6',
            opacity: 0.8,
          });
          // Add some "docking" sticks
          viewer.addStyle({ sphere: { color: '#3B82F6', radius: 0.5 } });
        }

        viewer.zoomTo();
        if (showClots) viewer.spin(true);
        viewer.render();
      });
    }

    return () => {
      if (viewerRef.current) {
        viewerRef.current.clear();
      }
    };
  }, [pdbId, highlights, showClots, colorScheme]);

  return (
    <div className={className}>
      <div 
        ref={containerRef} 
        style={{ width: '100%', height: '100%', position: 'relative' }} 
      />
    </div>
  );
}
