/* Tài khoản người học: đăng nhập Google, đăng ký, lưu kết quả, thống kê. Nạp trước mã chính của trang. */
(()=>{
const C=window.CAU_HINH_TK||{},SDK='https://www.gstatic.com/firebasejs/13.5.1/';
const THON=['Ty Nê','A Bung','La Lay','A Rong','A Ngo','Ngoài xã'],DT=['Cán bộ, công chức, viên chức','Giáo viên','Học sinh','Người dân'],PB='2026-12';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ngay=s=>s?new Date(s).toLocaleDateString('vi-VN'):'';
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const inApp=/FBAN|FBAV|Zalo|Instagram|Line\/|; wv\)/i.test(navigator.userAgent);
const XT=!C.thu&&!C.mo&&/[?&]xem-truoc\b/.test(location.search);
let B=null,api={},ve=()=>{},msg='',edit=false;

/* ---- Kho dữ liệu thật: Firebase ---- */
const fire=async()=>{
  const[A,U,F]=await Promise.all(['app','auth','firestore'].map(x=>import(SDK+`firebase-${x}.js`)));
  const app=A.initializeApp(C.firebase),au=U.getAuth(app),db=F.getFirestore(app),ref=u=>F.doc(db,'nguoi_hoc',u);
  au.languageCode='vi';
  const gg=()=>{const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p};
  return{
    watch:f=>U.onAuthStateChanged(au,u=>f(u&&{uid:u.uid,email:u.email,ten:u.displayName||''})),
    login:()=>U.signInWithPopup(au,gg()),logout:()=>U.signOut(au),
    read:async u=>{const d=await F.getDoc(ref(u));return d.exists()?d.data():null},
    write:(u,p)=>F.setDoc(ref(u),p,{mergeFields:Object.keys(p)}),
    score:(u,k,v)=>F.setDoc(ref(u),{ketQua:{[k]:v}},{merge:true}),
    remove:async u=>{await U.reauthenticateWithPopup(au.currentUser,gg());await F.deleteDoc(ref(u));await U.deleteUser(au.currentUser)},
    /* quy tắc Firestore chỉ cho quản trị đọc danh sách, nên đọc được nghĩa là quản trị */
    laQT:()=>F.getDocs(F.query(F.collection(db,'nguoi_hoc'),F.limit(1))).then(()=>true,()=>false),
    all:async()=>(await F.getDocs(F.collection(db,'nguoi_hoc'))).docs.map(d=>d.data())}};

/* ---- Kho dữ liệu giả cho bản chạy thử ---- */
const gia=()=>{
  const K='lalay-thu',MAU=[{uid:'moi',email:'nguoihoc.moi@vi-du.vn',ten:'Người học mới (mẫu)'},{uid:'cu',email:'hocvien.cu@vi-du.vn',ten:'Học viên cũ (mẫu)'},{uid:'qt',email:'quantri@vi-du.vn',ten:'Quản trị (mẫu)'}];
  let db=ls.get(K),cb;const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4321),luu=()=>ls.set(K,db);
  if(!db){db={u:null,d:{}};const keys=api.keys();
    for(let i=1;i<=36;i++){const n=Math.floor(r()*r()*72),kq={};keys.slice(0,n).forEach(k=>kq[k]={diem:50+10*Math.floor(r()*6),luc:new Date(Date.UTC(2026,11,1+Math.floor(r()*26))).toISOString()});
      db.d['m'+i]={ten:'Người học mẫu '+String(i).padStart(2,'0'),email:`mau${i}@vi-du.vn`,thon:THON[Math.floor(r()*6)],doiTuong:DT[Math.floor(r()*4)],nhomTuoi:r()<.2?'duoi16':'tu16',ketQua:kq,taoLuc:'2026-12-01T00:00:00Z'}}
    db.d.cu={ten:'Học viên cũ (mẫu)',email:MAU[1].email,thon:'A Rong',doiTuong:'Người dân',nhomTuoi:'tu16',sdt:'',donVi:'',taoLuc:'2026-12-20T02:00:00Z',dongY:{phienBan:PB,luc:'2026-12-20T02:00:00Z',lienHe:false},ketQua:{'b1-1':{diem:100,luc:'2026-12-20T03:00:00Z'},'b1-2':{diem:60,luc:'2026-12-21T03:00:00Z'}}};
    db.d.qt={...db.d.cu,ten:'Quản trị (mẫu)',email:MAU[2].email,doiTuong:DT[0],ketQua:{}};luu()}
  const phat=()=>cb(MAU.find(x=>x.uid==db.u)||null);
  return{watch:f=>{cb=f;setTimeout(phat)},
    login:()=>new Promise((ok,no)=>{const d=document.createElement('dialog');d.className='thu';d.innerHTML=`<h2>Chọn tài khoản mẫu</h2><p>Bản chạy thử. Trên trang thật, chỗ này là cửa sổ đăng nhập của Google.</p>${MAU.map(m=>`<button class="btn l" value="${m.uid}">${m.ten}<small>${m.email}</small></button>`).join('')}<button class="lk" value="">Đóng</button>`;
      document.body.append(d);d.onclick=e=>{const b=e.target.closest('button');if(b)d.close(b.value)};d.onclose=()=>{const v=d.returnValue;d.remove();if(!v)return no({code:'auth/popup-closed-by-user'});db.u=v;luu();phat();ok()};d.showModal()}),
    logout:async()=>{db.u=null;luu();phat()},read:async u=>db.d[u]||null,
    write:async(u,p)=>{db.d[u]={...db.d[u],...p};luu()},score:async(u,k,v)=>{const d=db.d[u];d.ketQua={...d.ketQua,[k]:v};luu()},
    laQT:async()=>db.u=='qt',
    remove:async u=>{delete db.d[u];db.u=null;luu();phat()},all:async()=>Object.values(db.d)}};

const TK=window.TK={
  on:!!(C.thu||C.firebase&&(C.mo||XT)),laQT:false,chan:false,san:false,user:null,hs:null,loi:false,
  get ok(){return!TK.on||!!(TK.user&&TK.hs)},get qt(){return!!TK.user&&TK.laQT},
  khoa:k=>TK.on?`${k}-${TK.user?TK.user.uid:'khach'}`:k,
  /* api: keys(), chuong(), dat, nap() nạp trạng thái theo người dùng, S() trạng thái, luu(), ve() vẽ lại */
  async mo(a){api=a;ve=a.ve;if(!TK.on)return;
    if(XT)document.querySelectorAll('a[href="./"]').forEach(x=>x.href='./?xem-truoc'); /* giữ chế độ xem trước khi bấm menu */
    try{B=C.thu?gia():await fire()}catch(e){TK.loi=true;TK.san=true;ve();return}
    B.watch(async u=>{TK.user=u;TK.hs=null;TK.loi=false;TK.laQT=false;TK.chan=false;edit=false;
      if(u)try{[TK.hs,TK.laQT]=await Promise.all([B.read(u.uid),B.laQT()]);TK.chan=XT&&!TK.laQT;if(TK.hs&&!TK.hs.dongY)TK.hs=null}catch(e){TK.loi=true}
      api.nap();if(TK.hs)hop();TK.san=true;ve()})},
  /* gọi khi nộp bài */
  async ghi(k,diem){if(!TK.on||!TK.hs)return;const v={diem,luc:new Date().toISOString()},cu=(TK.hs.ketQua||{})[k];if(cu&&cu.diem>=diem)return;
    const u=TK.user.uid,ch=ls.get('lalay-cho-'+u)||{};ch[k]=v;ls.set('lalay-cho-'+u,ch);await day()},
  cong(n){ /* khung thay cho đề kiểm tra khi chưa đăng nhập */
    if(!TK.san)return khung('<p>Đang kiểm tra đăng nhập…</p>');
    if(TK.loi)return khung('<h2>Chưa kết nối được tài khoản</h2><p>Kiểm tra mạng rồi tải lại trang. Phần bài đọc phía trên vẫn xem bình thường.</p><button class="btn" data-tk="tai">Tải lại trang</button>');
    if(!TK.user)return khung(`<h2>Đăng nhập để làm bài kiểm tra</h2><p>Bài này có ${n} câu, chấm điểm ngay và lưu kết quả vào tài khoản của bạn. Lần đầu đăng nhập, bạn điền thêm một phiếu ngắn.</p>${nut()}`);
    if(TK.chan)return khung(`<h2>Chưa mở đăng ký</h2><p>Tính năng này đang được chạy thử nội bộ.</p><div class="act"><button class="btn l" data-tk="ra">Đăng xuất</button></div>`);
    return phieu()},
  dau(){ /* góc phải thanh phụ */
    if(!TK.on||!TK.san||TK.loi)return'';return TK.user?`${TK.qt?'<a class="tkq" href="#thong-ke">Thống kê</a>':''}<a href="#tai-khoan">${esc((TK.hs||TK.user).ten||'Tài khoản')}</a>`:'<a href="#tai-khoan">Đăng nhập</a>'},
  trang(k){if(!TK.on)return null;
    if(k=='thong-bao')return tb();
    if(k=='tai-khoan')return`<div class="w tk"><h1>Tài khoản học tập</h1>${!TK.ok||edit?TK.san&&TK.user&&!TK.loi&&!TK.chan?phieu():TK.cong2():hoso()}</div>`;
    if(k=='thong-ke'){if(!TK.san)return'<div class="w tk"><p>Đang tải…</p></div>';if(!TK.qt)return'<div class="w tk"><h1>Thống kê</h1><p>Trang này chỉ dành cho người quản trị.</p></div>';tke();return'<div class="w tk" id="tke"><h1>Thống kê học tập</h1><p>Đang tải số liệu…</p></div>'}
    return null},
  cong2(){return!TK.san||TK.loi||TK.chan?TK.cong(0):khung(`<h2>Đăng nhập</h2><p>Dùng tài khoản Google để làm bài kiểm tra và giữ kết quả khi đổi máy. Đọc bài thì không cần đăng nhập.</p>${nut()}`)}
};
const khung=h=>`<section class="tkb" id="kiem-tra">${h}</section>`;
const loi=()=>`<p class="tkl" role="alert">${esc(msg)}</p>`;
const nut=()=>(inApp?'<p class="tkw"><b>Bạn đang mở trang trong Zalo, Facebook hoặc ứng dụng khác.</b> Google không cho đăng nhập ở đây. Bấm dấu ba chấm ở góc màn hình, chọn mở bằng trình duyệt (Chrome hoặc Safari) rồi đăng nhập.</p>':'')+`<div class="act"><button class="btn" data-tk="vao">Đăng nhập bằng Google</button></div>${loi()}<p class="src">Không có Gmail? Gọi ${esc(C.lienHe)} để được hướng dẫn. Trang này không hỏi và không giữ mật khẩu Google của bạn.</p>`;
const ch=(o,v)=>'<option value="">Chọn</option>'+o.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join('');
const phieu=()=>{const h=TK.hs||{ten:C.thu?'':TK.user.ten};return khung(`<h2>${TK.hs?'Sửa thông tin':'Điền phiếu đăng ký'}</h2><p>Đang dùng tài khoản ${esc(TK.user.email)}. <button class="lk" data-tk="ra">Đổi tài khoản</button></p>
<form id="tkf" novalidate><label>Họ và tên<input name="ten" maxlength="80" autocomplete="name" value="${esc(h.ten)}"></label>
<div class="hai"><label>Thôn<select name="thon">${ch(THON,h.thon)}</select></label><label>Bạn là<select name="doiTuong">${ch(DT,h.doiTuong)}</select></label></div>
<fieldset><legend>Tuổi</legend><label class="t"><input type="radio" name="nhomTuoi" value="tu16" ${h.nhomTuoi=='tu16'?'checked':''}>Từ 16 tuổi trở lên</label><label class="t"><input type="radio" name="nhomTuoi" value="duoi16" ${h.nhomTuoi=='duoi16'?'checked':''}>Dưới 16 tuổi</label></fieldset>
<div id="ph" ${h.nhomTuoi=='duoi16'?'':'hidden'}><label>Họ tên cha, mẹ hoặc người giám hộ<input name="phuHuynh" maxlength="80" value="${esc(h.phuHuynh)}"></label><label class="t"><input type="checkbox" name="dyPH" ${h.phuHuynh?'checked':''}><span>Tôi là cha, mẹ hoặc người giám hộ, đã đọc thông báo và đồng ý cho em đăng ký.</span></label></div>
<div class="hai"><label>Trường, lớp hoặc đơn vị <i>(không bắt buộc)</i><input name="donVi" maxlength="100" value="${esc(h.donVi)}"></label><label>Số điện thoại <i>(không bắt buộc)</i><input name="sdt" inputmode="tel" maxlength="15" autocomplete="tel" value="${esc(h.sdt)}"></label></div>
<label class="t"><input type="checkbox" name="dy" ${TK.hs?'checked':''}><span>Tôi đồng ý cho lưu thông tin trên và kết quả kiểm tra để quản lý, thống kê việc học.</span></label><details><summary>Đọc thông báo xử lý dữ liệu trước khi đồng ý</summary>${tbn()}</details>
<label class="t" id="lh" ${h.sdt?'':'hidden'}><input type="checkbox" name="dyLH" ${h.dongY&&h.dongY.lienHe?'checked':''}><span>Tôi đồng ý cho gọi, nhắn vào số điện thoại này để hỗ trợ học tập.</span></label>
${loi()}<div class="act"><button class="btn">${TK.hs?'Lưu thay đổi':'Hoàn tất đăng ký'}</button>${TK.hs?'<button type="button" class="btn l" data-tk="thoi">Thôi</button>':''}</div></form>`)};
const hoso=()=>{const h=TK.hs,kq=h.ketQua||{},K=api.keys(),n=K.filter(k=>kq[k]&&kq[k].diem>=api.dat).length,cho=Object.keys(ls.get('lalay-cho-'+TK.user.uid)||{}).length;
  return`<dl><dt>Họ và tên</dt><dd>${esc(h.ten)}</dd><dt>Tài khoản Google</dt><dd>${esc(TK.user.email)}</dd><dt>Thôn</dt><dd>${esc(h.thon)}</dd><dt>Đối tượng</dt><dd>${esc(h.doiTuong)}</dd>${h.donVi?`<dt>Đơn vị</dt><dd>${esc(h.donVi)}</dd>`:''}${h.sdt?`<dt>Điện thoại</dt><dd>${esc(h.sdt)}</dd>`:''}${h.phuHuynh?`<dt>Người giám hộ</dt><dd>${esc(h.phuHuynh)}</dd>`:''}<dt>Đã đạt</dt><dd>${n}/${K.length} bài kiểm tra</dd></dl>
${cho?`<p class="tkw">Có ${cho} kết quả chưa gửi lên được. Trang sẽ tự gửi lại khi có mạng.</p>`:''}${loi()}<div class="act"><a class="btn" href="#trang-chu">Học tiếp</a>${TK.qt?'<a class="btn" href="#thong-ke">Xem thống kê</a>':''}<button class="btn l" data-tk="sua">Sửa thông tin</button><button class="btn l" data-tk="ra">Đăng xuất</button></div>
<h2>Rút lại đồng ý</h2><p>Bạn có thể xóa tài khoản bất cứ lúc nào. Thông tin đăng ký và toàn bộ kết quả sẽ bị xóa, không lấy lại được.</p><p id="xoa"><button class="lk do2" data-tk="xoa">Xóa tài khoản và dữ liệu</button></p>`};
const tb=()=>`<div class="w tk"><h1>Thông báo xử lý dữ liệu cá nhân</h1>${tbn()}</div>`;
const tbn=()=>`<p class="tkw">Dự thảo, chờ người có thẩm quyền duyệt.</p>
<h2>Thu thập những gì</h2><ul><li>Bắt buộc: họ và tên, thôn, đối tượng, nhóm tuổi, địa chỉ email của tài khoản Google, điểm và thời điểm làm bài kiểm tra. Người dưới 16 tuổi có thêm họ tên cha, mẹ hoặc người giám hộ.</li><li>Không bắt buộc: trường, lớp hoặc đơn vị; số điện thoại.</li><li>Không thu số căn cước, ngày sinh, địa chỉ chi tiết, ảnh, mật khẩu Google.</li></ul>
<h2>Dùng để làm gì</h2><ul><li>Tạo tài khoản, lưu kết quả, quản lý và thống kê việc học.</li><li>Gọi, nhắn hỗ trợ học tập, chỉ khi bạn đồng ý riêng.</li></ul>
<h2>Ai quản lý, lưu ở đâu</h2><p>Bên quản lý: ${esc(C.donViQuanLy)}. Dữ liệu lưu trên dịch vụ Firebase của Google, máy chủ đặt ngoài Việt Nam. Chỉ bạn và người quản trị được giao xem được.</p>
<h2>Lưu bao lâu</h2><p>Đến khi bạn xóa tài khoản hoặc chương trình kết thúc. [Chờ xác nhận thời hạn cụ thể]</p>
<h2>Quyền của bạn</h2><p>Bạn được biết, xem, sửa, xóa dữ liệu của mình và rút lại đồng ý. Việc sửa và xóa làm ngay ở trang <a href="#tai-khoan">Tài khoản</a>. Người đại diện theo pháp luật thực hiện các quyền này thay cho trẻ em. Cần giúp, gọi ${esc(C.lienHe)}.</p>`;
/* gộp điểm trên tài khoản vào trạng thái của trang */
const hop=()=>{const S=api.S(),kq=TK.hs.ketQua||{};for(const k in kq){S[k]=S[k]||{};S[k].best=Math.max(S[k].best||0,kq[k].diem)}api.luu();day()};
const day=async()=>{const u=TK.user&&TK.user.uid,ck='lalay-cho-'+u,c=ls.get(ck);if(!u||!TK.hs||!c)return;
  for(const k of Object.keys(c)){try{await B.score(u,k,c[k])}catch(e){return}
    if(!TK.user||TK.user.uid!=u)return;TK.hs.ketQua={...TK.hs.ketQua,[k]:c[k]};const m=ls.get(ck)||{};if(m[k]&&m[k].luc==c[k].luc){delete m[k];Object.keys(m).length?ls.set(ck,m):ls.del(ck)}}};
addEventListener('online',()=>{day()});
/* thống kê */
let ds=[];
const tke=async()=>{try{ds=await B.all()}catch(e){const x=document.getElementById('tke');if(x)x.innerHTML='<h1>Thống kê học tập</h1><p>Chưa tải được số liệu. Kiểm tra mạng hoặc quyền quản trị.</p>';return}
  const x=document.getElementById('tke');if(!x)return;const dat=d=>Object.values(d.ketQua||{}).filter(v=>v.diem>=api.dat).length,hd=d=>Object.keys(d.ketQua||{}).length>0,N=api.keys().length;
  const nhom=(f,o)=>o.map(t=>{const g=ds.filter(d=>d[f]==t),h=g.filter(hd);return`<tr><td>${t}</td><td>${g.length}</td><td>${h.length}</td><td>${g.length?(g.reduce((s,d)=>s+dat(d),0)/g.length).toFixed(1).replace('.',','):'–'}</td></tr>`}).join('');
  const bang=(t,h,b)=>`<h2>${t}</h2><div class="cuon"><table><thead><tr>${h.map(a=>`<th>${a}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table></div>`,cot=['Người đăng ký','Đã làm bài','Số bài đạt bình quân'];
  x.innerHTML=`<h1>Thống kê học tập</h1><p><b>${ds.length}</b> người đăng ký, <b>${ds.filter(hd).length}</b> người đã làm ít nhất một bài kiểm tra.</p>${bang('Theo thôn',['Thôn',...cot],nhom('thon',THON))}${bang('Theo đối tượng',['Đối tượng',...cot],nhom('doiTuong',DT))}
  ${bang('Kiểm tra cuối chương',['Chương','Đã làm','Đạt'],api.chuong().map(c=>{const v=ds.map(d=>(d.ketQua||{})['k'+c.n]).filter(Boolean);return`<tr><td>${c.n}. ${esc(c.t)}</td><td>${v.length}</td><td>${v.filter(a=>a.diem>=api.dat).length}</td></tr>`}).join(''))}
  ${bang('Danh sách người học',['Họ và tên','Thôn','Đối tượng','Bài đạt','Làm bài gần nhất'],[...ds].sort((a,b)=>dat(b)-dat(a)).map(d=>`<tr><td>${esc(d.ten)}</td><td>${esc(d.thon)}</td><td>${esc(d.doiTuong)}</td><td>${dat(d)}/${N}</td><td>${ngay(Object.values(d.ketQua||{}).map(v=>v.luc).sort().pop())||'Chưa làm'}</td></tr>`).join(''))}
  <div class="act">${C.thu?'Trên trang thật, chỗ này có nút tải danh sách về Excel (tệp CSV).':'<button class="btn" data-tk="csv">Tải danh sách (CSV)</button>'}</div><p class="src">Danh sách có dữ liệu cá nhân, chỉ dùng cho công việc được giao và không chuyển tiếp ra ngoài.</p>`};
const csv=()=>{const o=v=>{v=String(v??'');if(/^[=+\-@\t]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'},r=[['Họ và tên','Email','Thôn','Đối tượng','Đơn vị','Bài đạt','Bài đã làm']].concat(ds.map(d=>{const v=Object.values(d.ketQua||{});return[d.ten,d.email,d.thon,d.doiTuong,d.donVi,v.filter(a=>a.diem>=api.dat).length,v.length]}));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+r.map(x=>x.map(o).join(',')).join('\r\n')],{type:'text/csv'}));a.download='danh-sach-nguoi-hoc.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
/* vẽ lại nhưng giữ chỗ đang đọc */
const veLai=()=>{const y=scrollY;ve();scrollTo(0,y)};
const LOI={'auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/popup-blocked':'Trình duyệt đang chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi bấm lại.','auth/network-request-failed':'Chưa kết nối được mạng. Thử lại sau.'};
const bao=(e,m)=>{msg=e.code in LOI?LOI[e.code]:m;document.querySelectorAll('.tkl').forEach(x=>x.textContent=msg)};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-tk]');if(!b)return;const v=b.dataset.tk;msg='';
  if(v=='tai')location.reload();
  else if(v=='vao'){b.disabled=true;try{await B.login()}catch(x){bao(x,'Đăng nhập chưa được. Thử lại hoặc gọi '+C.lienHe+'.')}b.disabled=false}
  else if(v=='ra')B.logout().catch(()=>{});
  else if(v=='sua'){edit=true;veLai()}else if(v=='thoi'){edit=false;veLai()}else if(v=='csv')csv();
  else if(v=='xoa')document.getElementById('xoa').innerHTML='Xóa hẳn tài khoản này? <button class="btn do3" data-tk="xoa2">Xóa vĩnh viễn</button> <button class="btn l" data-tk="thoi">Thôi</button>';
  else if(v=='xoa2'){const u=TK.user.uid;b.disabled=true;try{await B.remove(u);ls.del('lalay-cho-'+u);ls.del(api.khoaGoc+'-'+u)}catch(x){b.disabled=false;bao(x,'Chưa xóa được. Kiểm tra mạng rồi thử lại.')}}});
document.addEventListener('change',e=>{if(!e.target.closest('#tkf'))return;if(e.target.name=='nhomTuoi')document.getElementById('ph').hidden=e.target.value!='duoi16'});
document.addEventListener('input',e=>{if(e.target.name=='sdt'&&e.target.closest('#tkf'))document.getElementById('lh').hidden=!e.target.value.trim()});
document.addEventListener('submit',async e=>{if(e.target.id!='tkf')return;e.preventDefault();const f=e.target,g=n=>(f.elements[n].value||'').trim(),em=g('nhomTuoi')=='duoi16',sdt=g('sdt').replace(/[\s.-]/g,'');
  const l=[[!g('ten'),'ten','Điền họ và tên.'],[!g('thon'),'thon','Chọn thôn.'],[!g('doiTuong'),'doiTuong','Chọn mục "Bạn là".'],[!g('nhomTuoi'),'nhomTuoi','Chọn nhóm tuổi.'],[em&&!g('phuHuynh'),'phuHuynh','Điền họ tên cha, mẹ hoặc người giám hộ.'],[em&&!f.dyPH.checked,'dyPH','Cần cha, mẹ hoặc người giám hộ đánh dấu đồng ý.'],[sdt&&!/^(0|\+84)\d{9}$/.test(sdt),'sdt','Số điện thoại chưa đúng. Sửa lại hoặc để trống.'],[!f.dy.checked,'dy','Đánh dấu đồng ý để tạo tài khoản. Nếu không đồng ý, bạn vẫn đọc bài bình thường.']].find(x=>x[0]);
  if(l){bao({},l[2]);const t=f.elements[l[1]];(t.length&&!t.options?t[0]:t).focus();return}
  const nay=new Date().toISOString(),p={ten:g('ten'),email:TK.user.email,thon:g('thon'),doiTuong:g('doiTuong'),nhomTuoi:g('nhomTuoi'),phuHuynh:em?g('phuHuynh'):'',donVi:g('donVi'),sdt,dongY:{phienBan:PB,luc:nay,lienHe:!!sdt&&f.dyLH.checked}};
  if(!TK.hs){p.taoLuc=nay;p.ketQua={}}const b=f.querySelector('.btn');b.disabled=true;
  try{await B.write(TK.user.uid,p);TK.hs={...TK.hs,...p};edit=false;msg='';veLai();const q=document.getElementById('kiem-tra');q&&q.scrollIntoView({block:'start'})}catch(x){b.disabled=false;bao(x,'Chưa lưu được. Kiểm tra mạng rồi bấm lại.')}});
})();
