import { Bloom, EffectComposer, Outline, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode, KernelSize } from 'postprocessing'

/** Desktop-only post: hover outline glow, a touch of bloom, filmic tone mapping, soft vignette. */
export function Effects() {
  return (
    <EffectComposer multisampling={4} autoClear={false}>
      <Outline blur kernelSize={KernelSize.SMALL} edgeStrength={10} visibleEdgeColor={0xffd49a} hiddenEdgeColor={0xffd49a} xRay={false} />
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.55} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.62} />
    </EffectComposer>
  )
}
