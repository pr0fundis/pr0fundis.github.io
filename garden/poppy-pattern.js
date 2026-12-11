// The plate, its tracing and the stitches share the same image coordinates.
const poppyPattern = (() => {
  const cloth=new Image(), tracing=new Image();
  cloth.src='garden/poppy.webp';
  tracing.src='garden/poppy-drawing.webp';

  const imageWidth=517, imageHeight=953, cell=10;
  const frame={x:199,y:60,width:342,height:342*imageHeight/imageWidth};
  const across=Math.ceil(imageWidth/cell), down=Math.ceil(imageHeight/cell);
  // One bit per cell marks the parts of the original art that contain thread.
  const silhouette=atob('AAAA8AcAAAAAwP8DAAAAAP7/AAAAgP//DwAAAPz//wcAAPj///8BAPj///9/AOD/////D4D//////wH8/////x/g//////8B//////8P+P//////wP//////P/z//////8f//////3/+///////3//////9/////////7/////////7//////+//////////////////////////////////9///////f/////////P//////x/////////w//////8D//////8f4P//////Af7/////D8D//////wD8/////w/A/////z8A4P////8BAPz/3wEAAMD//xwAAAD8/88BAAAA/z88AAAA4P/B8QAAAGAA3D8AAAAA4P0DAAAAAO57AAACAPAHHwBgAAB38AMAHgC4g38A4APAO/gPAP4A3MP/APBvwB38DwD/HtzB/wHg/+Ee/B8A/P/uwP8BwP/vB/gfAP7/f4D/AcD/7wPgDwD4/z4A/gCA/+8BgAMA//8OAAAA8P//AAAAAP7/B4AdAID//wD/BwB4/4f9/wAA8H/c/x8AAP/z/R8AANC/3/8BAADg+f8HAAAAnv//AAAAwPn/HwAAAN7/NwAAAMD9/wAAAADO/z8AAADg//8DAAAA/v//AAAA4P//DwAAAP7//wAAAMD+Rw8AAAD+f8AAAADAvwUIAAAA/AMAAAAAwA8AAAAAAPgAAAAAAIAHAAAAAABwAAAAAAAADwAAAAAA8AAAAAAAAA8AAAAAAOABAAAAAAAeAAAAAADgAAAAAAAADAAAAAAAwAAAAAAAAAwAAAAAAOAAAAAAAAAGAAAA');
  const cells=[];
  for(let row=0;row<down;row++){
    for(let col=0;col<across;col++){
      const index=row*across+col;
      if(!(silhouette.charCodeAt(index>>3)&(1<<(index%8))))continue;
      const x=col*cell,y=row*cell;
      const u=(x+cell/2)/imageWidth-.50,v=(y+cell/2)/imageHeight-.244;
      const angle=Math.atan2(v*1.8,u);
      const lower=v>.172;
      const heart=Math.hypot(u/.175,v/.073)<1;
      // Fill the stem and leaves upwards, then work around the shape of each petal.
      const phase=lower?0:heart?7:1+Math.min(5,Math.floor((angle+Math.PI)/Math.PI*3));
      const order=lower?-row+col*.09:Math.hypot(u,v*1.9)*100+col*.065;
      cells.push({
        x,y,w:Math.min(cell,imageWidth-x),h:Math.min(cell,imageHeight-y),phase,order
      });
    }
  }
  cells.sort((a,b)=>a.phase-b.phase||a.order-b.order);
  return {
    cloth,tracing,frame,cells,
    scale:frame.width/imageWidth,
    finish:cells.findIndex(piece=>piece.phase===7)
  };
})();
