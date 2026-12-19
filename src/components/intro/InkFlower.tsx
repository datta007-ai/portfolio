import React, { useEffect, useRef, useState } from 'react';
import { INK_FLOWER_FRAGMENT_SHADER, INK_FLOWER_VERTEX_SHADER } from './shaders';

interface InkFlowerProps {
  src: string;
  origin: [number, number];
  bloomActive: boolean;
  fadeOutProgress: number; // 0 = full visibility, 1 = faded out
  reducedMotion: boolean;
  registerTicker: (fn: (dt: number) => void) => () => void;
  className?: string;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const InkFlower: React.FC<InkFlowerProps> = ({
  src,
  origin,
  bloomActive,
  fadeOutProgress,
  reducedMotion,
  registerTicker,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });

  const stateRef = useRef({
    progress: 0,
    bloomActive,
    fadeOut: 1 - fadeOutProgress,
    lastFadeOut: -1,
    inView: true,
    dirtyMaskFrames: 0,
    needsDraw: true,
  });

  stateRef.current.bloomActive = bloomActive;
  const nextFade = Math.max(0, 1 - fadeOutProgress);
  if (stateRef.current.fadeOut !== nextFade) {
    stateRef.current.fadeOut = nextFade;
    stateRef.current.needsDraw = true;
  }

  useEffect(() => {
    if (reducedMotion || webglFailed) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      stencil: false,
    });

    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererInfo = String(
      (debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || ''
    );
    if (/SwiftShader|llvmpipe|Software Rasterizer|Microsoft Basic Render/i.test(rendererInfo)) {
      setWebglFailed(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, INK_FLOWER_VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, INK_FLOWER_FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglFailed(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglFailed(true);
      return;
    }

    gl.useProgram(program);

    // Fullscreen quad
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTextureLoc = gl.getUniformLocation(program, 'uTexture');
    const uBrushMaskLoc = gl.getUniformLocation(program, 'uBrushMask');
    const uTexelSizeLoc = gl.getUniformLocation(program, 'uTexelSize');
    const uOriginLoc = gl.getUniformLocation(program, 'uOrigin');
    const uProgressLoc = gl.getUniformLocation(program, 'uProgress');
    const uFadeOutLoc = gl.getUniformLocation(program, 'uFadeOut');

    // Offscreen Canvas 2D fading pointer mask (160x180 compact mask)
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = 160;
    maskCanvas.height = 180;
    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    }

    const mainTex = gl.createTexture();
    const maskTex = gl.createTexture();
    let imageReady = false;

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);

    // Upload 1x1 transparent seed for mainTex until PNG finishes loading
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, mainTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);

    gl.uniform1i(uTextureLoc, 0);
    gl.uniform1i(uBrushMaskLoc, 1);
    gl.uniform2f(uTexelSizeLoc, 1 / 560, 1 / 640);
    gl.uniform2f(uOriginLoc, origin[0], origin[1]);

    const img = new Image();
    let disposed = false;
    img.src = src;
    img.onload = () => {
      if (disposed) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, mainTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(uTexelSizeLoc, 1 / img.width, 1 / img.height);
      stateRef.current.needsDraw = true;
      imageReady = true;
    };
    img.onerror = () => {
      if (disposed) return;
      setWebglFailed(true);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(2, Math.round(rect.width * dpr));
      canvas.height = Math.max(2, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver((entries) => {
      stateRef.current.inView = entries.some((e) => e.isIntersecting);
    });
    io.observe(container);

    // Paint pointer trail cleanly even when hovering slightly across the intro canvas
    const handlePointerMove = (e: PointerEvent) => {
      if (!maskCtx || document.hidden) return;
      const rect = container.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const mx = nx * maskCanvas.width;
      const my = ny * maskCanvas.height;

      const grad = maskCtx.createRadialGradient(mx, my, 1, mx, my, 24);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
      maskCtx.fillStyle = grad;
      maskCtx.beginPath();
      maskCtx.arc(mx, my, 24, 0, Math.PI * 2);
      maskCtx.fill();
      stateRef.current.dirtyMaskFrames = 110;
      stateRef.current.needsDraw = true;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let bloomAccum = 0;

    const unregister = registerTicker((dtSec) => {
      if (!imageReady || !stateRef.current.inView || document.hidden) return;

      const st = stateRef.current;
      let shouldRedraw = st.needsDraw || st.fadeOut !== st.lastFadeOut;

      // Advance radial colour bloom (~4s over 0 -> 1) throttled cleanly to ~28fps
      if (st.bloomActive && st.progress < 1) {
        st.progress = Math.min(1, st.progress + dtSec / 4.0);
        bloomAccum += dtSec;
        if (bloomAccum >= 0.035 || st.progress >= 1) {
          bloomAccum = 0;
          shouldRedraw = true;
        }
      }

      // Gently fade painted trail brush strokes only while active mask frames remain
      if (maskCtx && st.dirtyMaskFrames > 0) {
        st.dirtyMaskFrames -= 1;
        maskCtx.fillStyle = 'rgba(0, 0, 0, 0.025)';
        maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, maskTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
        shouldRedraw = true;
      }

      if (!shouldRedraw) return;

      st.needsDraw = false;
      st.lastFadeOut = st.fadeOut;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uProgressLoc, st.progress);
      gl.uniform1f(uFadeOutLoc, st.fadeOut);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    });

    return () => {
      disposed = true;
      unregister();
      window.removeEventListener('pointermove', handlePointerMove);
      ro.disconnect();
      io.disconnect();
      gl.deleteTexture(mainTex);
      gl.deleteTexture(maskTex);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, origin, reducedMotion, webglFailed, registerTicker]);

  if (webglFailed || reducedMotion) {
    return (
      <div
        ref={containerRef}
        className={`pointer-events-none select-none transition-opacity duration-700 ${className}`}
        style={{ opacity: Math.max(0, 1 - fadeOutProgress) }}
      >
        <img
          src={src}
          width={560}
          height={640}
          alt=""
          draggable={false}
          fetchPriority={src.includes('left') ? 'high' : undefined}
          decoding="async"
          className="h-full w-full object-contain opacity-90"
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`pointer-events-none select-none ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
};
