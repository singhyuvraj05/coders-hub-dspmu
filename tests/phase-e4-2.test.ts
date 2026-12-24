import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

test('E4.2 replaces production D3.3 Gateway with True 3D Gateway with zero duplicates in src/', () => {
  assert.equal(
    existsSync(
      new URL(
        '../src/components/visualizations/gateway/GatewayLayeredAssembly.tsx',
        import.meta.url
      )
    ),
    false
  );
  assert.equal(
    existsSync(
      new URL(
        '../src/components/visualizations/gateway/GatewayInteriorParticles.tsx',
        import.meta.url
      )
    ),
    false
  );
  assert.equal(
    existsSync(
      new URL('../src/components/visualizations/gateway/gatewayMotion.ts', import.meta.url)
    ),
    false
  );

  // Dev prototype remains archived cleanly under assets-src/
  assert.equal(
    existsSync(
      new URL(
        '../assets-src/gateway/e41-prototype/legacy-d33/GatewayLayeredAssembly.tsx',
        import.meta.url
      )
    ),
    true
  );

  const stageSrc = readFileSync(
    new URL('../src/components/visualizations/DigitalGatewayStage.tsx', import.meta.url),
    'utf8'
  );
  const canvasSrc = readFileSync(
    new URL('../src/components/visualizations/DigitalGatewayCanvas.tsx', import.meta.url),
    'utf8'
  );
  const monumentSrc = readFileSync(
    new URL('../src/components/visualizations/gateway/GatewayMonument.tsx', import.meta.url),
    'utf8'
  );

  assert.ok(stageSrc.includes('instantHandoff'));
  assert.ok(stageSrc.includes("closest('section')"));
  assert.ok(stageSrc.includes('externalPointerRef={heroPointerRef}'));
  assert.ok(canvasSrc.includes('<SharedCanvasFrame'));
  assert.ok(canvasSrc.includes('toneMapping={THREE.NoToneMapping}'));
  assert.ok(canvasSrc.includes('maxDpr={1.5}'));
  assert.ok(canvasSrc.includes('manualReady'));
  assert.ok(canvasSrc.includes('<GatewayMonument'));

  // Zero prototype telemetry/controls leaked into production monument
  assert.equal(monumentSrc.includes('onTelemetry'), false);
  assert.equal(monumentSrc.includes('proto-'), false);
});

test('E4.2 optical refinements attenuate interior mist, deepen tunnel falloff, and preserve GPU disposal', () => {
  const monumentSrc = readFileSync(
    new URL('../src/components/visualizations/gateway/GatewayMonument.tsx', import.meta.url),
    'utf8'
  );
  const shaderSrc = readFileSync(
    new URL('../src/components/visualizations/gateway/gatewayShaders.ts', import.meta.url),
    'utf8'
  );

  // Mist strengths tightened well below 0.22/0.26 into deep dark obsidian cavern envelope
  assert.ok(monumentSrc.includes("createMistMaterial(new THREE.Color('#04211a'), 0.08"));
  assert.ok(monumentSrc.includes("createMistMaterial(new THREE.Color('#02120e'), 0.07"));

  // Steep exponential inward light attenuation & subordinate dark steel bulkhead
  assert.ok(shaderSrc.includes('exp(-depthT * 3.65)'));
  assert.ok(shaderSrc.includes('createTunnelBulkheadMaterial'));
  assert.ok(shaderSrc.includes('tiltBalance'));

  // GPU cleanup disposes textures, geometries, and materials
  assert.ok(monumentSrc.includes('Object.values(textures).forEach((t) => t.dispose())'));
  assert.ok(monumentSrc.includes('geometries.ringA.dispose()'));
  assert.ok(monumentSrc.includes('Object.values(mats).forEach((m) => m.dispose())'));
});

test('E4.2 SharedCanvasFrame and SpatialStageShell remain backwards-compatible for Shield and Trophy', () => {
  const sharedCanvas = readFileSync(
    new URL('../src/components/visualizations/shared/SharedCanvasFrame.tsx', import.meta.url),
    'utf8'
  );
  const stageShell = readFileSync(
    new URL('../src/components/visualizations/shared/SpatialStageShell.tsx', import.meta.url),
    'utf8'
  );

  assert.ok(sharedCanvas.includes('toneMapping = THREE.ACESFilmicToneMapping'));
  assert.ok(sharedCanvas.includes('powerPreference = \'high-performance\''));
  assert.ok(sharedCanvas.includes('manualReady = false'));
  assert.ok(stageShell.includes('externalPointerRef?: MutableRefObject<SpatialPointerOffset>'));
});

test('E4.2.1 Gateway GLSL shaders contain zero reversed-edge smoothstep expressions', () => {
  const shaderSrc = readFileSync(
    new URL('../src/components/visualizations/gateway/gatewayShaders.ts', import.meta.url),
    'utf8'
  );
  const re = /smoothstep\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,/g;
  const reversed: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(shaderSrc)) !== null) {
    const edge0 = Number(match[1]);
    const edge1 = Number(match[2]);
    if (edge0 >= edge1) {
      reversed.push(match[0]);
    }
  }
  assert.deepEqual(
    reversed,
    [],
    `Found reversed GLSL smoothstep edge(s): ${reversed.join(', ')}`
  );
});
