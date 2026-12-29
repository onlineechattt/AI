import {mkdir,writeFile} from 'node:fs/promises';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {buildTag,buildKeys,buildPhone} from './models.mjs';

if (!globalThis.FileReader) {
  globalThis.FileReader=class {
    readAsArrayBuffer(blob){blob.arrayBuffer().then((buffer)=>{this.result=buffer;this.onloadend?.();});}
    readAsDataURL(blob){blob.arrayBuffer().then((buffer)=>{this.result='data:'+blob.type+';base64,'+Buffer.from(buffer).toString('base64');this.onloadend?.();});}
  };
}
const exporter=new GLTFExporter();
await mkdir(new URL("../../models/",import.meta.url),{recursive:true});
const assembled=buildTag().tag;
const exploded=buildTag();
exploded.parts.forEach((part,index)=>{part.position.y=(index-2)*.71;});
for(const [name, model] of Object.entries({airtag:assembled, 'airtag-exploded':exploded.tag, phone:buildPhone(), keys:buildKeys()})){
  const binary=await exporter.parseAsync(model,{binary:true,onlyVisible:false});
  await writeFile(new URL('../../models/'+name+'.glb',import.meta.url),new Uint8Array(binary));
}
