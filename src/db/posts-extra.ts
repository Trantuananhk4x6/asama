/**
 * Bài viết riêng cho website Đồng Nai (chủ đề địa phương, câu hỏi tìm kiếm thường gặp).
 * Nội dung chỉ dùng kiến thức chung về mũ bảo hiểm; không có số liệu khảo sát hay dự án chưa có nguồn.
 */
import type { PostContent } from "./posts-content";

export const EXTRA_POSTS: Omit<PostContent, "oldSlug">[] = [
  {
    slug: "mua-mu-bao-hiem-o-dong-nai",
    title: "Mua mũ bảo hiểm ở Đồng Nai: 6 điều cần kiểm tra trước khi chọn",
    isPillar: false,
    category: "Mua hàng",
    tldr: "Trước khi mua mũ bảo hiểm tại Đồng Nai, hãy kiểm tra tem CR, đo vòng đầu, xem vỏ và xốp bên trong, thử quai cài, chọn kiểu mũ hợp quãng đường và hỏi rõ thời gian giao.",
    coverImage: "/images/banners/road.jpg",
    metaTitle: "Mua mũ bảo hiểm ở Đồng Nai: 6 điều cần xem",
    metaDescription: "Hướng dẫn mua mũ bảo hiểm tại Đồng Nai: kiểm tra tem CR, chọn size, kiểu mũ hợp quãng đường và những điều nên hỏi người bán trước khi đặt.",
    content: `## 1. Tem hợp quy CR
Mũ dành cho người đi xe máy cần có dấu hợp quy CR theo quy chuẩn QCVN 2:2021/BKHCN. Hãy xem tem trước khi trả tiền. Cách phân biệt nằm trong bài [kiểm tra tem CR thật](/blog/cach-kiem-tra-tem-cr-that-gia).

## 2. Đo vòng đầu trước khi chọn
Mũ rộng thì xoay khi va chạm, mũ chật thì khó chịu và dễ bị bỏ không đội. Bạn đo vòng đầu theo [hướng dẫn chọn size](/blog/cach-chon-size-mu-bao-hiem), rồi đội thử hoặc nhờ xưởng tư vấn.

## 3. Xem vỏ và lớp xốp
Vỏ nhựa ABS nguyên sinh cứng, bề mặt đều. Lớp xốp EPS bên trong phải dày, chắc, không bở hay có chỗ lõm. Đây là lớp hấp thụ lực khi va chạm.

## 4. Thử quai và khóa cài
Quai chắc, khóa cài êm và giữ chặt. Cài quai chừa vừa khoảng hai ngón tay dưới cằm.

## 5. Chọn kiểu mũ theo quãng đường
Đi phố gần thì mũ nửa đầu gọn nhẹ. Đi làm hằng ngày hoặc đường dài hơn, nhất là trên Quốc lộ 51, Quốc lộ 1, Quốc lộ 20, nên cân nhắc mũ 3/4 hoặc fullface. Xem thêm [cẩm nang chọn mũ](/blog/cam-nang-mu-bao-hiem).

## 6. Hỏi rõ thời gian và phí giao
Bạn ở Biên Hòa, Long Thành, Nhơn Trạch, Trảng Bom hay nơi khác, hãy hỏi thời gian và phí giao trước khi đặt. Xem trang [khu vực giao tại Đồng Nai](/khu-vuc) hoặc nhắn Zalo cho xưởng để được xác nhận.`,
    faqs: [
      { q: "Mua mũ bảo hiểm ở Đồng Nai cần chú ý gì nhất?", a: "Tem hợp quy CR và size vừa vòng đầu. Hai điều này quyết định mũ có đúng chuẩn và có đội được lâu hay không." },
      { q: "Mua online có đội thử được không?", a: "Bạn đo vòng đầu trước rồi chọn size theo bảng. Khi nhận hàng, đội thử và kiểm tra tem. Cần tư vấn thêm, bạn nhắn Zalo cho xưởng." },
    ],
  },
  {
    slug: "mu-bao-hiem-cho-cong-nhan-khu-cong-nghiep",
    title: "Mũ bảo hiểm cho công nhân khu công nghiệp: chọn thế nào cho đúng",
    isPillar: false,
    category: "Doanh nghiệp",
    tldr: "Mũ cho công nhân đi làm bằng xe máy cần nhẹ, thoáng, đúng chuẩn CR và dễ đồng bộ màu. Doanh nghiệp nên chốt kiểu mũ, size và kiểu in trước khi đặt số lượng.",
    coverImage: "/images/banners/logo-print.jpg",
    metaTitle: "Mũ bảo hiểm cho công nhân khu công nghiệp: cách chọn",
    metaDescription: "Doanh nghiệp tại Đồng Nai đặt mũ bảo hiểm cho công nhân: chọn kiểu mũ, size, kiểu in và các bước đặt số lượng với xưởng.",
    content: `## Vì sao nên chọn mũ đồng bộ
Mũ cùng màu, cùng kiểu giúp dễ nhận diện nhân viên, và bảo đảm mọi người đều đội mũ đạt chuẩn thay vì mũ không rõ nguồn gốc.

## Chọn kiểu mũ
- **Nửa đầu:** nhẹ, thoáng, hợp quãng đi làm ngắn.
- **3/4 đầu:** che tai và gáy, hợp người đi xa hoặc đi đường nhiều nắng, mưa.
- **Kính âm:** có kính ẩn trong vỏ, tiện che nắng và bụi.

## Chọn size cho cả đội
Nhân viên có vòng đầu khác nhau. Hãy cho nhân viên tự đo theo [hướng dẫn chọn size](/blog/cach-chon-size-mu-bao-hiem) rồi tổng hợp số lượng từng size, thay vì đặt một size cho tất cả.

## Các bước đặt với xưởng
1. Gửi kiểu mũ mong muốn, màu và số lượng qua [form liên hệ](/lien-he) hoặc Zalo.
2. Gửi logo hoặc nội dung cần in.
3. Xưởng tư vấn, báo giá và thời gian làm cụ thể cho đơn.
4. Duyệt mẫu rồi chốt đơn.

Khu công nghiệp ở [Biên Hòa](/khu-vuc/bien-hoa), [Long Thành](/khu-vuc/long-thanh), [Nhơn Trạch](/khu-vuc/nhon-trach) và [Trảng Bom](/khu-vuc/trang-bom) đều được xưởng giao tận nơi.`,
    faqs: [
      { q: "Công ty đặt mũ cho nhân viên cần chuẩn bị gì?", a: "Kiểu mũ, màu, số lượng từng size và logo cần in. Gửi cho xưởng qua Zalo hoặc form, xưởng sẽ tư vấn và báo giá." },
      { q: "Có thể in tên công ty lên mũ không?", a: "Có. Xưởng nhận in theo yêu cầu cho doanh nghiệp. Bạn gửi logo, xưởng tư vấn cách in phù hợp." },
    ],
  },
  {
    slug: "mu-bao-hiem-cho-be-di-hoc",
    title: "Mũ bảo hiểm cho bé đi học: chọn size và kiểu mũ an toàn",
    isPillar: false,
    category: "Trẻ em",
    tldr: "Mũ cho bé phải đúng vòng đầu của bé, nhẹ và cài quai chắc. Không nên cho trẻ đội mũ người lớn hoặc mũ quá rộng với ý định để bé dùng lâu.",
    coverImage: "/images/banners/kids.jpg",
    metaTitle: "Mũ bảo hiểm cho bé đi học: chọn size và kiểu mũ",
    metaDescription: "Cách chọn mũ bảo hiểm cho bé đi học: đo vòng đầu, chọn mũ trẻ em đúng size, kiểm tra quai cài và lưu ý khi dùng.",
    content: `## Vì sao không dùng mũ người lớn cho bé
Mũ người lớn lớn hơn vòng đầu của bé, dễ xoay và lệch khi va chạm, lại nặng hơn khiến bé mỏi cổ. Hãy chọn [mũ trẻ em](/mu-bao-hiem/tre-em) đúng size.

## Đo vòng đầu của bé
Dùng thước dây mềm, quấn quanh đầu cách chân mày khoảng 2cm, qua phía trên tai và phía sau gáy. Đo hai lần và lấy số lớn hơn. Chi tiết trong bài [chọn size mũ bảo hiểm](/blog/cach-chon-size-mu-bao-hiem).

## Kiểm tra khi bé đội thử
- Lắc đầu nhẹ: mũ không xoay lệch.
- Cài quai, chừa vừa khoảng hai ngón tay dưới cằm.
- Bé không kêu đau thái dương hay trán.

## Lưu ý khi dùng
- Cài quai mỗi lần đi, kể cả quãng gần.
- Thay mũ khi bé lớn lên, không chọn mũ rộng để dùng lâu.
- Mũ từng va đập mạnh nên thay mới.

Trường học hoặc nhóm phụ huynh muốn đặt số lượng có thể gửi yêu cầu qua [form liên hệ](/lien-he) để xưởng tư vấn.`,
    faqs: [
      { q: "Bé mấy tuổi thì đội mũ bảo hiểm?", a: "Khi bé ngồi sau xe máy thì cần đội mũ phù hợp vòng đầu. Hãy chọn theo số đo vòng đầu của bé, không chỉ theo tuổi." },
      { q: "Mua mũ rộng một chút cho bé dùng lâu được không?", a: "Không nên. Mũ rộng sẽ xoay khi va chạm và không bảo vệ đúng. Hãy chọn đúng size và thay khi bé lớn." },
    ],
  },
  {
    slug: "dat-mu-bao-hiem-in-theo-yeu-cau-cho-doanh-nghiep",
    title: "Đặt mũ bảo hiểm in theo yêu cầu cho doanh nghiệp: quy trình từ A đến Z",
    isPillar: false,
    category: "Doanh nghiệp",
    tldr: "Để đặt mũ in theo yêu cầu, bạn chuẩn bị kiểu mũ, màu, logo và số lượng từng size, gửi cho xưởng, duyệt mẫu rồi chốt đơn. Thời gian và giá do xưởng báo theo từng đơn.",
    coverImage: "/images/banners/gift.jpg",
    metaTitle: "Đặt mũ bảo hiểm in theo yêu cầu cho doanh nghiệp",
    metaDescription: "Quy trình đặt mũ bảo hiểm in theo yêu cầu cho doanh nghiệp, trường học, đội nhóm trên toàn quốc: chuẩn bị gì, các bước làm việc với xưởng.",
    content: `## Bạn cần chuẩn bị gì
- **Kiểu mũ:** nửa đầu, 3/4, kính âm, fullface hoặc mũ trẻ em.
- **Màu mũ:** màu theo nhận diện thương hiệu hoặc màu có sẵn.
- **Logo:** file rõ nét; nếu chưa có, mô tả hoặc gửi ảnh để xưởng tư vấn.
- **Số lượng:** chia theo từng size.

## Các bước làm việc với xưởng
1. Gửi thông tin qua [form liên hệ](/lien-he) hoặc nhắn Zalo.
2. Xưởng tư vấn kiểu mũ, cách in và phản hồi cụ thể.
3. Xưởng báo giá và thời gian làm cho đơn của bạn.
4. Duyệt mẫu, sau đó chốt đơn.
5. Nhận hàng, kiểm tra tem CR và số lượng.

## Lưu ý để đơn suôn sẻ
Chốt kiểu mũ và màu trước khi làm. Gửi logo đúng định dạng để in sắc nét. Kiểm tra tem CR khi nhận, xem [cách kiểm tra tem CR thật](/blog/cach-kiem-tra-tem-cr-that-gia).

Xưởng giao mũ toàn quốc. Doanh nghiệp tại Đồng Nai xem thêm [trang khu vực](/khu-vuc).`,
    faqs: [
      { q: "Đơn in theo yêu cầu cần bao nhiêu chiếc?", a: "Điều kiện cụ thể tùy đơn, xưởng sẽ báo khi tư vấn. Bạn gửi nhu cầu qua form hoặc Zalo." },
      { q: "Bao lâu thì nhận được mũ?", a: "Thời gian phụ thuộc số lượng và yêu cầu in. Xưởng sẽ báo thời gian cụ thể cho từng đơn." },
    ],
  },
  {
    slug: "mu-bao-hiem-di-duong-dai-quoc-lo",
    title: "Đi đường dài trên quốc lộ nên chọn mũ nửa đầu, 3/4 hay fullface",
    isPillar: false,
    category: "Hướng dẫn",
    tldr: "Đường dài và tốc độ cao nên ưu tiên mũ che nhiều hơn như 3/4 hoặc fullface. Mũ nửa đầu gọn nhẹ hợp đi phố gần. Dù chọn kiểu nào, mũ phải có tem CR và đúng size.",
    coverImage: "/images/banners/fullface.jpg",
    metaTitle: "Đi đường dài nên chọn mũ nửa đầu, 3/4 hay fullface",
    metaDescription: "So sánh mũ nửa đầu, 3/4 và fullface cho người hay đi đường dài, quốc lộ: mức che phủ, độ thoáng, khi nào nên chọn kiểu nào.",
    content: `## Ba kiểu mũ, ba mức che phủ
- **Nửa đầu:** che đỉnh đầu và trán, hở tai và hàm. Nhẹ và thoáng.
- **3/4 đầu:** che thêm hai bên tai và gáy, thường có kính chắn gió.
- **Fullface:** ôm kín đầu và cằm, che nhiều nhất.

## Chọn theo quãng đường
Đi phố gần, tốc độ thấp: nửa đầu là đủ cho nhiều người. Đi làm xa mỗi ngày hoặc thường chạy quốc lộ như Quốc lộ 51, Quốc lộ 1, Quốc lộ 20: cân nhắc 3/4 hoặc fullface vì che nhiều hơn và hạn chế gió, bụi.

## Đừng quên các yếu tố nền
Dù chọn kiểu nào, hãy kiểm tra [tem CR](/blog/cach-kiem-tra-tem-cr-that-gia) và [chọn đúng size](/blog/cach-chon-size-mu-bao-hiem). Mũ đắt mà không vừa đầu vẫn không bảo vệ tốt.

Xem các mẫu tại [mũ 3/4 đầu](/mu-bao-hiem/ba-phan-tu) và [mũ fullface](/mu-bao-hiem/fullface).`,
    faqs: [
      { q: "Đi Quốc lộ 51 có nên dùng mũ nửa đầu không?", a: "Nên cân nhắc mũ 3/4 hoặc fullface cho đường dài và tốc độ cao vì che nhiều hơn. Mũ nửa đầu hợp quãng ngắn trong phố." },
      { q: "Mũ fullface có nóng không?", a: "Fullface kín hơn nên có thể nóng hơn mũ nửa đầu. Hãy chọn mẫu có khe thông gió, và quan trọng nhất là chọn mũ bạn chịu đội mỗi lần đi." },
    ],
  },
];
