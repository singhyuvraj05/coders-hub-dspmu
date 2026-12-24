import {
  Component,
  Suspense,
  useCallback,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { useMotionPreference } from '@/motion/motionContext';
import { cn } from '@/utils/cn';
import {
  useSpatialPointer,
  type SpatialPointerOffset,
} from './useSpatialPointer';
import {
  isWebGLAvailable,
  useSceneActivity,
} from './webglCapabilities';

interface CanvasErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface SpatialCanvasSlotProps {
  isActive: boolean;
  pointerRef: MutableRefObject<SpatialPointerOffset>;
  onReady: () => void;
  onContextLost: () => void;
}

interface SpatialStageShellProps {
  ariaLabel: string;
  aspectClass?: string;
  className?: string;
  canvasClassName?: string;
  /** Uses an instant opacity handoff when the fallback poster is pixel-matched to WebGL Frame 0. */
  instantHandoff?: boolean;
  /** Optional hero-scoped pointer ref managed externally (e.g. full hero section tracking). */
  externalPointerRef?: MutableRefObject<SpatialPointerOffset>;
  fallback: ReactNode;
  overlaySlot?: (is3DActive: boolean) => ReactNode;
  renderCanvas: (props: SpatialCanvasSlotProps) => ReactNode;
}

export function SpatialStageShell({
  ariaLabel,
  aspectClass = 'aspect-[4/3]',
  className,
  canvasClassName,
  instantHandoff = false,
  externalPointerRef,
  fallback,
  overlaySlot,
  renderCanvas,
}: SpatialStageShellProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { prefersStaticFallback, canAnimate } = useMotionPreference();
  const isSceneVisible = useSceneActivity(stageRef);
  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const { pointerRef: internalPointerRef, handlePointerMove, handlePointerLeave } =
    useSpatialPointer();
  const pointerRef = externalPointerRef ?? internalPointerRef;

  const [canvasFailed, setCanvasFailed] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  // OS reduced motion switches to static fallback; manual pause keeps WebGL mounted
  // and halts continuous frames (frameloop="demand") to avoid flashes or remounts.
  const shouldRender3D =
    webglSupported && !prefersStaticFallback && !canvasFailed;
  const is3DActive = shouldRender3D && canvasReady;
  const isAnimationActive = isSceneVisible && canAnimate;

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const handleFailure = useCallback(() => {
    setCanvasFailed(true);
    setCanvasReady(false);
  }, []);

  return (
    <div
      ref={stageRef}
      onPointerMove={
        !externalPointerRef && shouldRender3D && canAnimate
          ? handlePointerMove
          : undefined
      }
      onPointerLeave={
        !externalPointerRef && shouldRender3D ? handlePointerLeave : undefined
      }
      className={cn(
        'relative w-full flex items-center justify-center touch-pan-y select-none',
        aspectClass,
        className
      )}
    >
      {/* Optional decorative HUD/reticle overlay */}
      {overlaySlot ? overlaySlot(is3DActive) : null}

      {/* Immediate Static Fallback Layer */}
      <div
        aria-hidden={is3DActive ? true : undefined}
        className={cn(
          'relative w-full h-full flex items-center justify-center',
          instantHandoff
            ? is3DActive
              ? 'opacity-0 pointer-events-none'
              : 'opacity-100'
            : cn(
                'transition-opacity duration-500',
                is3DActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
              )
        )}
      >
        {fallback}
      </div>

      {/* Lazy-Loaded 3D Experience Layer */}
      {shouldRender3D ? (
        <div
          role={canvasReady ? 'img' : undefined}
          aria-label={canvasReady ? ariaLabel : undefined}
          aria-hidden={canvasReady ? undefined : true}
          className={cn(
            'spatial-canvas-host absolute inset-0 z-10 overflow-hidden',
            !instantHandoff && 'transition-opacity duration-500',
            canvasClassName,
            canvasReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
        >
          <CanvasErrorBoundary onError={handleFailure}>
            <Suspense fallback={null}>
              {renderCanvas({
                isActive: isAnimationActive,
                pointerRef,
                onReady: handleReady,
                onContextLost: handleFailure,
              })}
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      ) : null}
    </div>
  );
}
