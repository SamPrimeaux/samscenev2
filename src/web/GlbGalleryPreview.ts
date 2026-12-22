import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Render source geometry, never fabricated thumbnails. One temporary renderer is
// shared across the gallery; repeat views use a cached image for each GLB URL.
const cache=new Map<string,string>();

export async function renderGlbGalleryPreviews(root:HTMLElement):Promise<void> {
  const images=Array.from(root.querySelectorAll<HTMLImageElement>('img[data-model-preview]'));
  if(!images.length)return;
  let renderer:THREE.WebGLRenderer|undefined;
  const loader=new GLTFLoader();
  try {
    for(const img of images) {
      const url=img.dataset.modelPreview;
      if(!url||!img.isConnected)continue;
      const known=cache.get(url);
      if(known){img.src=known;img.hidden=false;continue;}
      try {
        renderer??=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
        renderer.setPixelRatio(1);
        renderer.setSize(320,208,false);
        renderer.outputColorSpace=THREE.SRGBColorSpace;
        const gltf=await loader.loadAsync(url);
        if(!img.isConnected)continue;
        const scene=new THREE.Scene();
        scene.background=new THREE.Color('#30343b');
        scene.add(new THREE.HemisphereLight(0xffffff,0x546579,2.3));
        const key=new THREE.DirectionalLight(0xffffff,3.0);
        key.position.set(3,7,5);scene.add(key);
        const object=gltf.scene;
        const bounds=new THREE.Box3().setFromObject(object);
        const center=bounds.getCenter(new THREE.Vector3());
        const dimensions=bounds.getSize(new THREE.Vector3());
        const extent=Math.max(.15,dimensions.x,dimensions.y,dimensions.z);
        object.position.sub(center);
        scene.add(object);
        const camera=new THREE.PerspectiveCamera(37,320/208,.01,1000);
        const distance=extent*1.8;
        camera.position.set(distance*.9,distance*.6,distance*1.2);
        camera.lookAt(0,0,0);
        camera.near=Math.max(.001,distance/1000);
        camera.far=Math.max(100,distance*12);
        camera.updateProjectionMatrix();
        renderer.render(scene,camera);
        const preview=renderer.domElement.toDataURL('image/png');
        cache.set(url,preview);
        img.src=preview;img.hidden=false;
      } catch(error) {
        console.info('3D model preview unavailable; the original GLB remains available.',url,error);
      }
    }
  } finally {renderer?.dispose();}
}
