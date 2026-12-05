import {NodeIO} from '/tmp/node_modules/@gltf-transform/core/dist/index.js';
import {ALL_EXTENSIONS} from '/tmp/node_modules/@gltf-transform/extensions/dist/index.js';
import {MeshoptDecoder,MeshoptEncoder} from '/tmp/node_modules/meshoptimizer/index.js';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const doc=await io.read(process.argv[2]);
for(const t of doc.getRoot().listTextures()) t.dispose();
await io.write(process.argv[3],doc);
