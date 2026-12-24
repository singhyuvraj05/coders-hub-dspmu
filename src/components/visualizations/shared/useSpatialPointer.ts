import { useCallback, useRef } from 'react';

export interface SpatialPointerOffset {
  x: number;
  y: number;
  isInteracting: boolean;
}

export function useSpatialPointer() {
  const pointerRef = useRef<SpatialPointerOffset>({
    x: 0,
    y: 0,
    isInteracting: false,
  });

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'touch') return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);

      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
      pointerRef.current.isInteracting = true;
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    pointerRef.current.isInteracting = false;
  }, []);

  return {
    pointerRef,
    handlePointerMove,
    handlePointerLeave,
  };
}
