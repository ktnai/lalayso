/* Cấu hình đăng nhập của trang Bộ kỹ năng số.
   mo: false -> người học chưa thấy đăng nhập, bài kiểm tra mở tự do. Người quản trị xem trước bằng cách thêm ?xem-truoc vào địa chỉ trang.
   mo: true  -> bật đăng nhập cho mọi người. Chỉ bật khi đã có đơn vị quản lý dữ liệu và người có thẩm quyền đồng ý.
   Đoạn firebase là mã nhận diện dự án, được phép công khai; dữ liệu được bảo vệ bằng quy tắc trên Firebase. */
window.CAU_HINH_TK={
  mo:true,
  firebase:{apiKey:'AIzaSyCcf-QBGjBBL-SHNuvhy-Z2iBHgKgPQzjg',authDomain:'lalay-so.firebaseapp.com',projectId:'lalay-so',storageBucket:'lalay-so.firebasestorage.app',messagingSenderId:'952320435450',appId:'1:952320435450:web:56b1a44a6c533c3013d543'},
  donViQuanLy:'UBND xã La Lay',
  thoiHan:'2 năm kể từ ngày đăng ký',
  lienHe:'0914861915'
};
