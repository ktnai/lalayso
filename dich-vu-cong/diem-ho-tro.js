/* Trang "Điểm hỗ trợ tại thôn" – thay hàm points() của index.html. Thông tin từng thôn sửa trong thon.js */
(function(){
if(window.THON_INFO)CFG.thon.forEach((t,i)=>{if(THON_INFO[i])Object.assign(t,THON_INFO[i])});
const st=document.createElement("style");
st.textContent=".dh-sum{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}.dh-sum span{background:var(--soft);color:var(--brand);font-weight:700;font-size:14.5px;padding:5px 12px;border-radius:99px}"+
".dh-card h3{margin:0 0 4px}.dh-card dl{margin:10px 0;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:15.5px;text-align:left}.dh-card dt{color:var(--muted)}.dh-card dd{margin:0}"+
".dh-two{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(290px,1fr))}.dh-two ul,.dh-two ol{margin:8px 0 0;padding-left:20px}.dh-two li{margin:5px 0}"+
".dh-tt{width:100%;border-collapse:collapse;font-size:15.5px}.dh-tt td{padding:9px 6px;border-top:1px solid var(--line);vertical-align:top}.dh-tt td:last-child{white-space:nowrap;text-align:right}";
document.head.appendChild(st);
window.points=function(){
 const lvTag=t=>t.mucDo?'<span class="badge '+(/toàn trình/.test(t.mucDo)?"ok":"gray")+'">'+esc(t.mucDo)+'</span>':'<span class="pending" style="font-size:14px">Chờ rà soát</span>';
 const common=TTHC.filter(t=>t.uuTien);
 app.innerHTML=`<div class="wrap"><div class="crumb"><a href="#trang-chu">Trang chủ</a> › Điểm hỗ trợ tại thôn</div>
 <h1 class="ptitle">05 điểm hỗ trợ tại thôn</h1>
 <p>Mỗi nhà văn hóa thôn có mã QR dẫn vào công cụ này và đầu mối Tổ công nghệ số cộng đồng giúp bà con chưa có điện thoại thông minh hoặc chưa quen thao tác đăng ký, làm thủ tục hành chính.</p>
 <div class="dh-sum"><span>05 thôn</span><span>Có Internet tại nhà văn hóa thôn</span><span>Không thu hồ sơ, không thu phí</span></div>
 <div class="grid">${CFG.thon.map((t,i)=>`<div class="card thon dh-card"><h3>${esc(t.ten)}</h3>
  <dl><dt>Địa điểm</dt><dd>${esc(t.diaDiem||"Nhà văn hóa thôn")}</dd>
  <dt>Đầu mối</dt><dd>${t.dauMoi?`<b>${esc(t.dauMoi)}</b>`:'<span class="pending">chờ cập nhật</span>'}</dd>
  <dt>Điện thoại</dt><dd>${t.sdt?`<a href="tel:${esc(t.sdt)}">${esc(t.sdt)}</a>`:'<span class="pending">chờ cập nhật</span>'}${t.zalo?` · Zalo ${esc(t.zalo)}`:""}</dd>
  <dt>Lịch hỗ trợ</dt><dd>${t.lich?esc(t.lich):'<span class="pending">chờ cập nhật</span>'}</dd></dl>
  <div class="qr" id="qr${i+1}"></div>
  <div class="actions" style="justify-content:center"><a class="btn sm" href="?thon=${i+1}#dang-ky">Đăng ký được hướng dẫn</a><button class="btn sm alt noprint" data-p="${i+1}">🖨️ In tờ mã QR</button></div></div>`).join("")}</div>
 <div class="dh-two">
  <div class="card"><h2 style="margin-top:0">Điểm hỗ trợ giúp được gì</h2><ul>
   <li>Tra cứu thủ tục, xem hồ sơ cần chuẩn bị ngay trên công cụ này.</li>
   <li>Hướng dẫn thao tác nộp hồ sơ trực tuyến trên Cổng Dịch vụ công quốc gia.</li>
   <li>Hướng dẫn theo dõi hồ sơ và nhận kết quả.</li>
   <li>Ghi phiếu đăng ký để cán bộ xã liên hệ hướng dẫn lại.</li></ul>
   <p class="pending" style="font-style:normal;margin:10px 0 0">Điểm hỗ trợ chỉ hướng dẫn, không tiếp nhận hay giải quyết hồ sơ thay cơ quan có thẩm quyền.</p></div>
  <div class="card"><h2 style="margin-top:0">Làm thế nào để được hỗ trợ</h2><ol>
   <li>Quét mã QR tại nhà văn hóa thôn hoặc đến gặp đầu mối của thôn.</li>
   <li>Nói việc cần làm (khai sinh, kết hôn, trợ cấp…); đầu mối chỉ thủ tục và giấy tờ cần có.</li>
   <li>Bà con tự thao tác trên điện thoại hoặc máy tính, người hỗ trợ ngồi cạnh hướng dẫn.</li>
   <li>Hồ sơ được nộp tại dichvucong.gov.vn hoặc Trung tâm Phục vụ hành chính công xã.</li></ol></div></div>
 <div class="note red">🔒 Bà con tự nhập mật khẩu và mã OTP trên điện thoại của mình. Người hỗ trợ không được hỏi, ghi lại hay giữ mật khẩu, mã OTP.</div>
 <div class="card"><h2 style="margin-top:0">Việc bà con thường nhờ hỗ trợ</h2>
  <table class="dh-tt">${common.map(t=>`<tr><td><a href="#thu-tuc/${t.id}">${esc(t.ten)}</a></td><td>${lvTag(t)}</td></tr>`).join("")}</table>
  <p style="font-size:14.5px;margin:10px 0 0" class="pending">Mức độ dịch vụ công lấy tham khảo từ Cổng Dịch vụ công quốc gia, chưa phải xác nhận của Trung tâm Phục vụ hành chính công xã. <a href="#thu-tuc">Xem toàn bộ ${TTHC.length} thủ tục</a>.</p></div>
 <div class="note blue">Chưa có đầu mối ở thôn, hoặc cần hỗ trợ ngay? Bà con đến <b>${esc(CFG.ttpvhcc)}</b> tại trụ sở UBND xã. ${contactLine()}</div>
 <div class="note blue noprint">Cán bộ in tờ mã QR (khổ A4), dán tại nhà văn hóa thôn và vị trí sinh hoạt cộng đồng. Mỗi mã QR gắn với một thôn để người dân thấy đúng đầu mối hỗ trợ của thôn mình.</div>
 <div class="poster" id="poster"></div></div>`;
 CFG.thon.forEach((t,i)=>qr($("#qr"+(i+1)),BASE+"?thon="+(i+1),150));
 app.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>poster(+b.dataset.p))};
if((decodeURIComponent(location.hash.slice(1))||"").split("?")[0]==="diem-ho-tro")route();
})();
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".list a>.badge:not(.ok){display:none}"}));
