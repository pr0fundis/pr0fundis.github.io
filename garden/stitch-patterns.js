// Each plate, tracing and stitched surface use the coordinates of one specimen.
const stitchPatterns = (() => {
  const cell=10;
  const specs={
    iris:{w:495,h:958,heartX:.51,heartY:.315,leaves:.55,heartW:.23,heartH:.075,needle:.48,bits:'AAAA/gEAAADA/Q8AAADA//8AAAAA//8HAACA/f8fAADA//8/AADA////AACA////AwAA/v///w8A/P///38A8P////8B4P////8PgP////8/AP7/////APz/////A/D/////H8D/////fwD2/////wDw/////wPA/////wcA/////w8A+P///x8A4P///38AgP////8AAP7///8AAPz///8HAPz///8/APD/////AfD/////D8D/////P8D/+////wD/x////Af+H///5x/4f///v3/g//3///0D//H//+cf/Of//7//+I/////+9z/////7/3/8///////7///////v//////c//////89//P///z/88////z/wz////38AP/7//zwAAvD//yMAGAD+/w8AwAD4/z8AAAfg//8AADyA/x8ABuAA/H8ADoAH8P8BHgA+wP8HPAD4Af8PeADAD/wD+AEAf/AH8AMA/MMf4A8A8B8+wB8AgP/4gH8AAP7HA/8AAPAfD/4BAMD/PPgHAAD+4/APAADwn+M/AADAf45/AAAA/jv/AAAA+O/8AwAAwP/zDwAAAP/vHwAAAPi/fwAAAOD//gAAAAD//wMAAAD4/wcAAADg/x8AAAAA/z8AAAAA/P8AAAAA8P8BAAAAgP8HAAAAAP4PAAAAAPA/AAAAAMB/AAAAAAD/AQAAAAD4AwAAAADgDwAAAACAHwAAAAAAfAAAAAAA8AEAAAAAwAMAAAAAAA4AAAAAADgAAAAAAOAAAAAAAIADAAAAAAAOAAAAAAA4AAAA'},
    poppy:{w:517,h:953,heartX:.50,heartY:.244,leaves:.416,heartW:.175,heartH:.073,needle:.43,bits:'AAAA8AcAAAAAwP8DAAAAAP7/AAAAgP//DwAAAPz//wcAAPj///8BAPj///9/AOD/////D4D//////wH8/////x/g//////8B//////8P+P//////wP//////P/z//////8f//////3/+///////3//////9/////////7/////////7//////+//////////////////////////////////9///////f/////////P//////x/////////w//////8D//////8f4P//////Af7/////D8D//////wD8/////w/A/////z8A4P////8BAPz/3wEAAMD//xwAAAD8/88BAAAA/z88AAAA4P/B8QAAAGAA3D8AAAAA4P0DAAAAAO57AAACAPAHHwBgAAB38AMAHgC4g38A4APAO/gPAP4A3MP/APBvwB38DwD/HtzB/wHg/+Ee/B8A/P/uwP8BwP/vB/gfAP7/f4D/AcD/7wPgDwD4/z4A/gCA/+8BgAMA//8OAAAA8P//AAAAAP7/B4AdAID//wD/BwB4/4f9/wAA8H/c/x8AAP/z/R8AANC/3/8BAADg+f8HAAAAnv//AAAAwPn/HwAAAN7/NwAAAMD9/wAAAADO/z8AAADg//8DAAAA/v//AAAA4P//DwAAAP7//wAAAMD+Rw8AAAD+f8AAAADAvwUIAAAA/AMAAAAAwA8AAAAAAPgAAAAAAIAHAAAAAABwAAAAAAAADwAAAAAA8AAAAAAAAA8AAAAAAOABAAAAAAAeAAAAAADgAAAAAAAADAAAAAAAwAAAAAAAAAwAAAAAAOAAAAAAAAAGAAAA'},
    magnolia:{w:530,h:938,heartX:.56,heartY:.237,leaves:.445,heartW:.12,heartH:.077,needle:.49,bits:'AAAAcAAAAAAAgD8AAAAAAPwfAAAAAOD/BwAAAAD8/wEAAADA/38AAAAA/P8fAAD+g///Bwfg//v///wP/v///9//wf//////H/j//////wP//////3/g//////8f/P//////g///////f/D//////w/+///////B//////8/+P//////B////////8D//////x/4//////8B/v////8/wP//////A/D/////fwD8/////weA/////38A8P////8HAPz/////B/z//////8P////////8//////+f///////////v/////////////z////////+D//////8/4P/7////B/D//v///wDAv//+/x8AAP/z//8DAMB///9/AADw//9/AAAHvv9jAAD+x/M/AADg/3P+AwAA///vPwAA8P///wM4AP///x+AB/D/f+8B/AD//+8fwB/g///9AfgD/v8fPoB/wP//gwf4D/j/P+AA/wH//wOc8B/g/z+AP/4D/P8D4Md/gP8/AHz4B+D/AYAPfwD8Aw7w8AeAD8AfDn8AcADw5/kPAAYA/v0fAMAAwL//AAAAAPj/DwAAAAD/HwAAAADg/wEAAAAA+B8AAAAAAP4BAAAAAIA/AAAAAADgAwAAAAAAfAAAAAAAwA8AAAAAAPgAAAAAAAAeAAAAAADAAwAAAAAA8AAAAAAAAB4AAAAAAIADAAAAAADwAAAAAAAAPgAAAAAAgAcAAAAAAPAAAAAAAAAeAAAAAACAAwAAAAAA8AAAAAAAAB4AAAAAAIADAAAAAABwAAAAAAAAHgAAAAAAwAMAAAAAAHAAAAA='}
  };
  function build(key,spec){
    const art=new Image(),tracing=new Image();
    const artUrl='garden/'+key+'.webp', tracingUrl='garden/'+key+'-drawing.webp';
    function load(){
      if(art.hasAttribute('src'))return;
      art.src=artUrl;tracing.src=tracingUrl;
    }
    const width=Math.min(364,630*spec.w/spec.h);
    const frame={x:(740-width)/2,y:60,width,height:width*spec.h/spec.w};
    const across=Math.ceil(spec.w/cell),down=Math.ceil(spec.h/cell);
    // Each bit marks a small patch of silk in the matching plate image.
    const silhouette=atob(spec.bits);
    const cells=[];
    for(let row=0;row<down;row++){
      for(let col=0;col<across;col++){
        const index=row*across+col;
        if(!(silhouette.charCodeAt(index>>3)&(1<<(index%8))))continue;
        const x=col*cell,y=row*cell;
        const u=(x+cell/2)/spec.w-spec.heartX;
        const v=(y+cell/2)/spec.h-spec.heartY;
        const angle=Math.atan2(v*1.8,u);
        const lower=(y+cell/2)/spec.h>spec.leaves;
        const heart=Math.hypot(u/spec.heartW,v/spec.heartH)<1;
        const phase=lower?0:heart?7:1+Math.min(5,Math.floor((angle+Math.PI)/Math.PI*3));
        // Follow adjacent rows back and forth so the needle stays on one run of thread.
        const sweep=(row%2?col:across-col)/(across+1);
        const order=(lower?-row:row)+sweep;
        cells.push({x,y,w:Math.min(cell,spec.w-x),h:Math.min(cell,spec.h-y),phase,order});
      }
    }
    cells.sort((a,b)=>a.phase-b.phase||a.order-b.order);
    return {
      art,tracing,load,artUrl,tracingUrl,frame,cells,imageWidth:spec.w,imageHeight:spec.h,needle:spec.needle,
      scale:frame.width/spec.w,finish:cells.findIndex(piece=>piece.phase===7)
    };
  }
  return Object.fromEntries(Object.entries(specs).map(([key,spec])=>[key,build(key,spec)]));
})();
