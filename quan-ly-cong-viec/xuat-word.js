// Xuất lịch tuần ra Word (.docx), thể thức theo Nghị định 30/2020/NĐ-CP, bố cục theo mẫu của Phòng VH-XH
(function(){
const esc=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const R=(t,o={})=>'<w:r><w:rPr>'+(o.b?'<w:b/>':'')+(o.i?'<w:i/>':'')+'<w:sz w:val="'+(o.sz||14)*2+'"/></w:rPr><w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>';
const P=(runs,o={})=>'<w:p><w:pPr>'+(o.keep?'<w:keepNext/>':'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after||0)+'" w:line="240" w:lineRule="auto"/><w:jc w:val="'+(o.jc||"center")+'"/></w:pPr>'+runs+'</w:p>';
// Đường kẻ ngang dưới tên cơ quan, tiêu ngữ, trích yếu; căn giữa trong bề rộng w (twips)
const LINE=(w,len)=>{const ind=Math.round((w-len)/2);return '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="0" w:color="000000"/></w:pBdr><w:spacing w:before="0" w:after="0" w:line="120" w:lineRule="exact"/><w:ind w:left="'+ind+'" w:right="'+ind+'"/><w:rPr><w:sz w:val="4"/></w:rPr></w:pPr></w:p>'};
const TC=(w,body,o={})=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.merge?'<w:vMerge'+(o.merge==="start"?' w:val="restart"':'')+'/>':'')+'<w:vAlign w:val="'+(o.v||"top")+'"/></w:tcPr>'+body+'</w:tc>';
const TBL=(cols,rows,border)=>{
  const b=['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="'+(border?'single':'nil')+'" w:sz="4" w:space="0" w:color="000000"/>').join("");
  return '<w:tbl><w:tblPr><w:tblW w:w="'+cols.reduce((a,c)=>a+c,0)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+b+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="85" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cols.map(c=>'<w:gridCol w:w="'+c+'"/>').join("")+'</w:tblGrid>'+rows+'</w:tbl>';
};
const TR=(cells,o={})=>'<w:tr><w:trPr><w:cantSplit/>'+(o.head?'<w:tblHeader/>':'')+'</w:trPr>'+cells+'</w:tr>';

const THU=["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"];
const ORDER={"Sáng":0,"Cả ngày":1,"Chiều":2,"Tối":3};
const pad=n=>String(n).padStart(2,"0");
const gio=s=>{const m=/^\s*(\d{1,2})\s*(?:h|g|giờ|:)\s*(\d{2})?\s*$/i.exec(s||"");return m?pad(m[1])+" giờ "+(m[2]||"00"):(s||"").trim()};
const ngayDu=d=>"ngày "+pad(d.getUTCDate())+" tháng "+pad(d.getUTCMonth()+1)+" năm "+d.getUTCFullYear();
const ngayNgan=d=>pad(d.getUTCDate())+"/"+pad(d.getUTCMonth()+1)+"/"+d.getUTCFullYear();

// o: {mon: Date (thứ Hai, UTC), items, members, week, today}
function xml(o){
  const trai=5670, phai=8617, W=trai+phai; // khổ A4 ngang, lề trái 30, phải 15, trên dưới 20 mm
  const head=TBL([trai,phai],
    TR(TC(trai,P(R("UBND XÃ LA LAY",{sz:13}))+P(R("PHÒNG VĂN HÓA - XÃ HỘI",{sz:13,b:1}))+LINE(trai,1500))+
       TC(phai,P(R("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",{sz:13,b:1}))+P(R("Độc lập - Tự do - Hạnh phúc",{b:1}))+LINE(phai,3450)))+
    TR(TC(trai,P(R("Số:       /LLV-VHXH",{sz:13}),{before:120}))+
       TC(phai,P(R("La Lay, ngày       tháng       năm "+o.today.getFullYear(),{i:1}),{before:120}))));
  const title=P(R("LỊCH LÀM VIỆC",{b:1}),{before:200,keep:1})+
    P(R("Tuần thứ "+(o.week||"……")+", năm "+o.mon.getUTCFullYear(),{b:1}),{keep:1})+
    P(R("(Từ "+ngayDu(o.mon)+" đến "+ngayDu(new Date(o.mon.getTime()+(hetTuan(o)-1)*864e5))+")",{i:1}),{keep:1})+
    LINE(W,2600)+P("",{keep:1});

  const cols=[1701,6011,1701,2381,2493];
  const th=t=>P(R(t,{sz:13,b:1}));
  let rows=TR(["Thứ, ngày","Nội dung công việc","Thời gian","Địa điểm","Người thực hiện"].map((t,i)=>TC(cols[i],th(t),{v:"center"})).join(""),{head:1});
  for(let i=0;i<hetTuan(o);i++){
    const d=new Date(o.mon.getTime()+i*864e5), key=d.toISOString().slice(0,10);
    // Gộp những người cùng việc, cùng thời gian, địa điểm vào một dòng
    const nhom=new Map();
    o.items.filter(x=>x.ngay===key).sort((a,b)=>(ORDER[a.buoi]-ORDER[b.buoi])||gio(a.gio).localeCompare(gio(b.gio))||a.tv-b.tv).forEach(x=>{
      const k=JSON.stringify([x.buoi,gio(x.gio),x.noidung.trim(),(x.diadiem||"").trim()]);
      if(!nhom.has(k))nhom.set(k,{x,ten:[]});
      const t=nhom.get(k).ten;if(!t.includes(o.members[x.tv]))t.push(o.members[x.tv]);
    });
    const list=nhom.size?[...nhom.values()]:[null];
    list.forEach((g,j)=>{
      const left=t=>P(R(t,{sz:13}),{jc:"left"}), mid=t=>P(R(t,{sz:13}));
      rows+=TR(
        TC(cols[0],j?P(""):P(R(THU[i],{sz:13,b:1}))+P(R(ngayNgan(d),{sz:13,i:1})),{merge:list.length>1?(j?"cont":"start"):null,v:"center"})+
        TC(cols[1],g?g.x.noidung.trim().split(/\n+/).map(s=>P(R(s,{sz:13}),{jc:"both"})).join(""):P(""))+
        TC(cols[2],g?mid(g.x.buoi)+(g.x.gio?mid(gio(g.x.gio)):""):P(""))+
        TC(cols[3],g?left((g.x.diadiem||"").trim()):P(""))+
        TC(cols[4],g?g.ten.map(left).join(""):P("")));
    });
  }

  const cuoi=rows.lastIndexOf("<w:tr>");
  rows=rows.slice(0,cuoi)+rows.slice(cuoi).replace(/<w:pPr>(?!<w:keepNext\/>)/g,"<w:pPr><w:keepNext/>");
  const nn=t=>P(R(t,{sz:11}),{jc:"left",keep:1});
  const sign=TBL([7143,7144],TR(
    TC(7143,P(R("Nơi nhận:",{sz:12,b:1,i:1}),{jc:"left",keep:1})+nn("- CT, PCT UBND xã;")+nn("- LĐ, CV Phòng VHXH;")+nn("- Lưu: VT."))+
    TC(7144,P(R("TRƯỞNG PHÒNG",{b:1}),{keep:1})+P("",{keep:1}).repeat(4)+P(R("Hoàng Văn Luận",{b:1})))));

  const sect='<w:sectPr><w:headerReference w:type="default" r:id="h1"/><w:headerReference w:type="first" r:id="h0"/><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/><w:titlePg/></w:sectPr>';
  return head+title+TBL(cols,rows,true)+P("",{keep:1})+sign+'<w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:rPr><w:sz w:val="4"/></w:rPr></w:pPr></w:p>'+sect;
}
// Mặc định thứ Hai đến thứ Sáu; thêm thứ Bảy, Chủ nhật khi có người đăng ký
function hetTuan(o){
  let n=5;
  for(let i=5;i<7;i++){const k=new Date(o.mon.getTime()+i*864e5).toISOString().slice(0,10);if(o.items.some(x=>x.ngay===k))n=i+1}
  return n;
}

// Đóng gói zip (không nén) để tạo tệp .docx ngay trên trình duyệt, không cần thư viện ngoài
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return (~c)>>>0};
function zip(files){
  const enc=new TextEncoder(),parts=[],dir=[];let off=0;
  const num=(v,n)=>Array.from({length:n},(_,i)=>(v>>>(8*i))&255);
  for(const [name,text] of files){
    const nm=enc.encode(name),data=enc.encode(text),meta=[...num(20,2),...num(0x800,2),...num(0,2),...num(0,2),...num(0x21,2),...num(crc(data),4),...num(data.length,4),...num(data.length,4),...num(nm.length,2),...num(0,2)];
    parts.push(new Uint8Array([...num(0x04034b50,4),...meta]),nm,data);
    dir.push(new Uint8Array([...num(0x02014b50,4),...num(20,2),...meta,...num(0,2),...num(0,2),...num(0,2),...num(0,4),...num(off,4)]),nm);
    off+=30+nm.length+data.length;
  }
  const size=dir.reduce((a,p)=>a+p.length,0);
  const end=new Uint8Array([...num(0x06054b50,4),0,0,0,0,...num(files.length,2),...num(files.length,2),...num(size,4),...num(off,4),0,0]);
  return [...parts,...dir,end];
}

const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const CT="application/vnd.openxmlformats-officedocument.wordprocessingml.";
const REL="http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
function parts(o){
  return zip([
    ["[Content_Types].xml",X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+CT+'document.main+xml"/><Override PartName="/word/styles.xml" ContentType="'+CT+'styles+xml"/><Override PartName="/word/h0.xml" ContentType="'+CT+'header+xml"/><Override PartName="/word/h1.xml" ContentType="'+CT+'header+xml"/></Types>'],
    ["_rels/.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="d" Type="'+REL+'officeDocument" Target="word/document.xml"/></Relationships>'],
    ["word/_rels/document.xml.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="s" Type="'+REL+'styles" Target="styles.xml"/><Relationship Id="h0" Type="'+REL+'header" Target="h0.xml"/><Relationship Id="h1" Type="'+REL+'header" Target="h1.xml"/></Relationships>'],
    ["word/styles.xml",X+'<w:styles '+NS+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>'],
    ["word/h0.xml",X+'<w:hdr '+NS+'><w:p/></w:hdr>'],
    ["word/h1.xml",X+'<w:hdr '+NS+'><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:t>2</w:t></w:r></w:fldSimple></w:p></w:hdr>'],
    ["word/document.xml",X+'<w:document '+NS+'><w:body>'+xml(o)+'</w:body></w:document>']
  ]);
}
window.lichWord=o=>new Blob(parts(o),{type:CT+"document"});
})();
