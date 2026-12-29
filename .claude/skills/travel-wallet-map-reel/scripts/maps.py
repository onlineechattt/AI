from pathlib import Path
import numpy as np,rasterio as rio,shapefile,json,zipfile
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_bounds
from scipy.ndimage import gaussian_filter,maximum_filter
from PIL import Image,ImageDraw,ImageOps
root=Path(__file__).resolve().parents[1]/'assets'
def tile(name,x,y,span,stops):
 d=root/name;d.mkdir(exist_ok=True)
 km=np.array([111.32*np.cos(np.radians(y)),110.68]);v=span*.5/km
 def fetch(f,n,b):
    with rio.open(name+'/'+f+'.tif') as src:
        buf=np.zeros((b,n,n),np.float32)
        reproject(rio.band(src,list(range(1,b+1))),buf,dst_transform=from_bounds(x-v[0],y-v[1],x+v[0],y+v[1],n,n),dst_crs='EPSG:4326',resampling=Resampling.bilinear)
        return buf.transpose(1,2,0).squeeze()
 sat=fetch('sat0',2600,3);dem=fetch('dem',420,1)
 if name=='sg':
    b=fetch('sat1',2600,3)
    cloud=gaussian_filter(maximum_filter(sat.min(2)>158,36).astype('f'),5)
    sat=sat+(b-sat)*cloud[:,:,None]
 h=gaussian_filter(dem,1.12)
 Image.fromarray(h.clip(0,8000).astype('uint16')).save(d/'height.png')
 a=sat.clip(0,255)
 sea=gaussian_filter((np.logical_and(a[:,:,2]>a[:,:,0]*1.07,a[:,:,1]>a[:,:,0]*1.08)|(np.max(a,axis=2)<26)).astype('f'),1.85)
 b=(np.array([.18,.54,.63],np.float32)*(a.mean(2)[:,:,None]+117))+[0,1,11]
 s=np.clip(a*1.18+9+(a-gaussian_filter(a,(1.7,1.7,0)))*.5,0,255)
 s=s*(1-sea[:,:,None])+b*sea[:,:,None]
 img=Image.fromarray(s.clip(0,255).astype('uint8'));img.save(d/'land.jpg',quality=89)
 img.thumbnail((612,612));img.save(name+'/area.jpg')
 pts=(np.array(stops)-[x,y])*km*[1,-1]
 np.save(d/'road.npy',pts.astype('f4'))
 print(name,pts)
if __name__=='__main__':
 tile('sg',103.91,1.31,31,[(103.989,1.357),(103.954,1.335),(103.946,1.327),(103.912,1.32),(103.872,1.307),(103.8545,1.2868),(103.8548,1.283),(103.859,1.282),(103.861,1.2835),(103.864,1.2816),(103.846,1.284),(103.8447,1.2803)])
 tile('bali',115.141,-8.777,25,[(115.166,-8.747),(115.174,-8.743),(115.174,-8.731),(115.169,-8.722),(115.176,-8.726),(115.18,-8.745),(115.176,-8.765),(115.167,-8.776),(115.163,-8.797),(115.15,-8.81),(115.121,-8.821),(115.087,-8.829)])
 world=Image.open(zipfile.ZipFile('earth.zip').open('NE1_50M_SR_W/NE1_50M_SR_W.tif'))
 w,h=world.size
 world=world.crop((int(w*263/360),int(h*61/180),int(w*313/360),int(h*111/180)))
 aa=np.array(world,dtype=float)[:,:,:3]
 water=aa[:,:,2]>aa[:,:,0]
 aa[water]*=[.13,.53,.63];aa[~water]*=[.75,.92,.67]
 Image.fromarray(aa.astype('u1')).save(root/'world.jpg',quality=92)
 db=shapefile.Reader('world.zip')
 for f in db.iterShapeRecords():
    if f.record['ADMIN'] not in ['Thailand','Indonesia','Singapore']:continue
    poly=f.shape.__geo_interface__;lines=poly['coordinates'] if poly['type']=='MultiPolygon' else [poly['coordinates']]
    pts=[[(round(p[0],4),round(p[1],4)) for p in l[0]] for l in lines]
    (root/(f.record['ADMIN']+'.json')).write_text(json.dumps(pts,separators=(',',':')))
