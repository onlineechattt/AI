"""Reproject a local set of Copernicus tiles into a 58 km square. OSRM route input."""
from pathlib import Path
import numpy as np,json,sys,rasterio as rio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_bounds
from scipy.ndimage import gaussian_filter,zoom
from PIL import Image,ImageDraw
src,output=map(Path,sys.argv[1:3])
x0,y0=map(float,sys.argv[3:5])
km=np.array([111.32*np.cos(np.radians(y0)),110.68])
d=29/km
def merge(paths,size,b):
 a=np.zeros((b,size,size),np.float32)
 for path in paths:
  with rio.open(path) as f:
   reproject(rio.band(f, list(range(1,b+1))),a,src_nodata=0,dst_transform=from_bounds(x0-d[0],y0-d[1],x0+d[0],y0+d[1],size,size),dst_crs='EPSG:4326',init_dest_nodata=False,resampling=Resampling.bilinear)
 return a.transpose(1,2,0).squeeze()
e=merge(sorted(src.glob('*_*.tif')),700,1)/1000
s=merge(sorted(src.glob('??.tif')),3500,3)
print(e.min(),e.max(),np.percentile(s,[2,25,50,75,98],axis=(0,1)),(s[:,:,0]==0).mean())
# Two scales of sky occlusion, sunlight from left, long evening shadows
e=gaussian_filter(e,.55)
sun=np.zeros_like(e)
for i in range(1,42):
 shade=np.roll(e,(int(i*.52),i),(0,1))-e-i*.025
 sun=np.maximum(shade,sun)
az=1-np.clip(gaussian_filter(sun,1)*6,0,.62)
gy,gx=np.gradient(e*2.4,58/700)
light=(.73*gx+.37*gy+.62)/np.sqrt(1+gx**2+gy**2)
oc=np.clip(.92+1.4*(e-gaussian_filter(e,7))+.6*(e-gaussian_filter(e,22)),.55,1.12)
l=np.clip(oc*(.64+np.maximum(light,0)*.89*az),.47,1.54)
def large(l):return zoom(l,5,order=1)
# film tint, restore forest detail
s=np.clip(s- np.array([1,6,3],np.float32),2,245)
s=(s/110)**.86 *np.array([116,105,93],np.float32)
s+=(s-gaussian_filter(s,(2,2,0)))*.36
s=s*large(l)[:,:,None]+[19,19,19]
s[np.max(s,axis=2)<23]=[66,87,54]
Image.fromarray(s.clip(0,255).astype(np.uint8)).save(output/'land.jpg',quality=92)
Image.fromarray((e*1000).clip(0,9000).round().astype('uint16')).save(output/'height.png')
route=json.load(open(src/'route.json'))['routes'][0]['geometry']['coordinates']
pts=(np.array(route)-[x0,y0])*km*[1,-1]
np.save(output/'road.npy',pts.astype('f4'),allow_pickle=False)
