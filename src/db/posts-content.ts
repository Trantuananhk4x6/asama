/**
 * Nội dung 4 bài cẩm nang đã viết lại.
 * Chỉ dùng kiến thức chung về mũ bảo hiểm và thông tin nhà sản xuất đã công bố trên web
 * (nhựa ABS nguyên sinh, xốp EPS, tem CR, xưởng Long Bình, nhận in theo yêu cầu).
 * Không có số liệu khảo sát/thử nghiệm riêng.
 */
export type PostContent = {
  oldSlug: string;
  slug: string;
  title: string;
  isPillar: boolean;
  category: string;
  tldr: string;
  content: string;
  coverImage: string;
  faqs: { q: string; a: string }[];
  metaTitle: string;
  metaDescription: string;
};

const AUTHOR = {
  authorName: "Đội ngũ Mũ Bảo Hiểm Đồng Nai",
  authorJobTitle: "Tư vấn mũ bảo hiểm",
  authorCredential: "Xưởng sản xuất tại Vinhomes Grand Park, phường Long Bình, TP.HCM",
};
export { AUTHOR };

export const NEW_POSTS: PostContent[] = [
  {
    oldSlug: "cam-nang-mu-bao-hiem",
    slug: "cam-nang-mu-bao-hiem",
    title: "Cẩm nang chọn mũ bảo hiểm: kiểu mũ, size, tem CR và cách dùng đúng",
    isPillar: true,
    category: "Cẩm nang",
    tldr: "Một chiếc mũ tốt cần đủ ba thứ: vỏ cứng, lớp xốp hấp thụ va đập dày chắc và quai cài đúng cách. Chọn đúng kiểu mũ cho thói quen đi lại, đo đúng size, kiểm tra tem CR rồi mới mua.",
    coverImage: "/images/banners/quality.jpg",
    metaTitle: "Cẩm nang chọn mũ bảo hiểm: kiểu mũ, size, tem CR",
    metaDescription: "Hướng dẫn chọn mũ bảo hiểm cho người đi xe máy: phân biệt các kiểu mũ, đo size, kiểm tra tem CR và dùng mũ đúng cách. Viết bởi xưởng sản xuất Mũ Bảo Hiểm Đồng Nai.",
    content: `## Một chiếc mũ bảo hiểm gồm những gì
Mũ bảo hiểm tốt có ba bộ phận cùng làm việc. Thiếu hoặc kém một bộ phận, cả chiếc mũ mất tác dụng.
- **Vỏ ngoài:** chịu va đập trực tiếp và phân tán lực ra diện rộng. Vỏ làm từ nhựa ABS nguyên sinh cứng, bề mặt đều, ít ọp ẹp khi ấn hai bên.
- **Lớp xốp EPS bên trong:** đây là phần hấp thụ lực va đập để bảo vệ hộp sọ. Xốp phải dày, chắc, không bở và không có chỗ lõm.
- **Quai và khóa cài:** giữ mũ ở đúng vị trí khi xảy ra va chạm. Quai đứt hoặc khóa lỏng thì mũ có thể văng khỏi đầu.

## Chọn kiểu mũ theo cách bạn đi
Không có kiểu mũ tốt nhất cho mọi người, chỉ có kiểu phù hợp với quãng đường và thói quen.
- **Nửa đầu (1/2 đầu):** nhẹ, thoáng, gọn. Hợp đi phố, quãng ngắn. Che phần đỉnh đầu và trán, hở tai và hàm.
- **3/4 đầu:** che thêm hai bên tai và gáy, thường có kính chắn gió. Hợp đi làm hằng ngày và quãng vừa.
- **Fullface:** ôm kín đầu và cằm, bảo vệ toàn diện nhất. Hợp đi đường dài và tốc độ cao.
- **Mũ kính âm:** có kính ẩn trong vỏ, kéo xuống khi cần che nắng, gió, bụi.
- **Mũ trẻ em:** vòng đầu nhỏ và trọng lượng nhẹ hơn. Không nên cho trẻ đội mũ người lớn.

Xem từng nhóm tại [mũ nửa đầu](/mu-bao-hiem/nua-dau), [mũ 3/4 đầu](/mu-bao-hiem/ba-phan-tu), [mũ fullface](/mu-bao-hiem/fullface), [mũ kính âm](/mu-bao-hiem/kinh-am) và [mũ trẻ em](/mu-bao-hiem/tre-em).

## Chọn đúng size
Mũ rộng thì lắc khi va chạm, mũ chật thì đau đầu và dễ bỏ không đội. Cách đo size, bảng size tham khảo và bài kiểm tra vừa đầu có trong bài [cách chọn size mũ bảo hiểm](/blog/cach-chon-size-mu-bao-hiem).

## Kiểm tra tem CR trước khi mua
Mũ dành cho người đi mô tô, xe máy phải đạt quy chuẩn kỹ thuật quốc gia QCVN 2:2021/BKHCN và có dấu hợp quy CR. Đây là dấu hiệu đầu tiên để loại bỏ mũ thời trang không bảo vệ được đầu. Các bước kiểm tra nằm trong bài [cách kiểm tra tem CR](/blog/cach-kiem-tra-tem-cr-that-gia).

## Đội và dùng mũ đúng cách
- Cài quai mỗi lần đi, kể cả quãng ngắn. Chừa vừa khoảng hai ngón tay dưới cằm.
- Mũ phải ôm sát, không xoay khi lắc đầu nhẹ.
- Không tự khoan, dán, cắt vỏ mũ. Làm vậy phá cấu trúc của vỏ và xốp.
- Mũ từng chịu va đập mạnh nên thay mới, dù bên ngoài nhìn vẫn còn nguyên.

## Bảo quản
Tránh để mũ nơi nắng gắt lâu, như trong cốp xe giữa trưa. Vệ sinh vỏ bằng nước xà phòng loãng và khăn mềm, không dùng xăng hay dung môi mạnh vì có thể làm hỏng lớp nhựa và xốp. Chi tiết xem [cách bảo quản mũ bảo hiểm](/blog/cach-bao-quan-mu-bao-hiem).

## Doanh nghiệp cần đặt mũ số lượng
Xưởng đối tác nhận in theo yêu cầu cho doanh nghiệp, trường học và đội nhóm. Cách đặt xem tại [mục nhận in theo yêu cầu](/#in-theo-yeu-cau).`,
    faqs: [
      { q: "Bao lâu nên thay mũ bảo hiểm một lần?", a: "Khuyến nghị phổ biến là thay sau khoảng 3–5 năm sử dụng, vì lớp xốp bên trong lão hóa dần theo thời gian, mồ hôi và nhiệt. Nếu mũ từng chịu va đập mạnh thì nên thay ngay." },
      { q: "Mũ fullface có tốt hơn mũ nửa đầu không?", a: "Về mức che phủ thì có: fullface bảo vệ cả cằm và hàm. Nhưng mũ tốt nhất là mũ bạn chịu đội mỗi lần đi, nên hãy chọn theo quãng đường và độ thoải mái." },
      { q: "Mũ không có tem CR có sao không?", a: "Mũ dành cho người đi xe máy cần đạt quy chuẩn và có dấu hợp quy CR. Mũ không có dấu này không được bảo đảm về khả năng bảo vệ và có thể bị xử lý theo quy định giao thông hiện hành." },
    ],
  },
  {
    oldSlug: "cach-chon-size-mu-bao-hiem",
    slug: "cach-chon-size-mu-bao-hiem",
    title: "Cách chọn size mũ bảo hiểm theo vòng đầu",
    isPillar: false,
    category: "Hướng dẫn",
    tldr: "Đo chu vi đầu ở vị trí cách chân mày khoảng 2cm, rồi đối chiếu bảng size. Đội thử và lắc đầu nhẹ: mũ vừa là mũ ôm sát, không xoay, không đau thái dương.",
    coverImage: "/images/helmet-a152.jpg",
    metaTitle: "Cách chọn size mũ bảo hiểm theo vòng đầu",
    metaDescription: "Hướng dẫn đo vòng đầu và chọn size mũ bảo hiểm: bảng size tham khảo, cách thử mũ tại nhà và xử lý khi vòng đầu nằm giữa hai size.",
    content: `## Bước 1: Đo vòng đầu
Dùng thước dây mềm, như thước may. Nếu không có, dùng sợi dây rồi đo lại bằng thước thẳng.
1. Quấn thước quanh đầu, đặt cách chân mày khoảng 2cm.
2. Đi ngang qua phía trên tai và qua điểm nhô cao nhất phía sau gáy.
3. Giữ thước thẳng, không siết quá chặt.
4. Đo 2 lần và lấy số lớn hơn.

## Bước 2: Đối chiếu bảng size
Bảng dưới đây là mức tham khảo. Mỗi kiểu mũ có thể chênh một chút nên bạn nên đội thử hoặc gọi xưởng xác nhận.
- **XS (48–50 cm):** trẻ nhỏ, xem [mũ trẻ em](/mu-bao-hiem/tre-em)
- **S (51–53 cm):** trẻ lớn hoặc người đầu nhỏ
- **M (55–56 cm):** nhiều chị em và nam vóc dáng nhỏ
- **L (57–58 cm):** size phổ biến của người lớn
- **XL (59–60 cm):** vòng đầu lớn hoặc tóc dày

## Bước 3: Đội thử
Cài quai và kiểm tra ba điều:
1. **Lắc đầu nhẹ sang hai bên:** mũ phải đi cùng đầu, không xoay lệch.
2. **Ấn nhẹ ở trán:** da trán di chuyển cùng mũ, không có khe trống lớn.
3. **Đội 10 phút:** không đau thái dương, không có điểm nhức ở trán.

## Vòng đầu nằm giữa hai size
Nếu số đo rơi đúng ranh giới, ví dụ 57cm, hãy thử cả hai size. Thường chọn size lớn hơn nếu mũ nhỏ làm bạn thấy ép, nhưng nếu mũ lớn hơn làm mũ lắc thì chọn size nhỏ. Mũ mới thường hơi chặt lúc đầu và sẽ ôm hơn sau vài ngày đội.

## Mũ cho trẻ em
Đo vòng đầu của bé như người lớn và chọn mũ đúng size, đừng mua rộng "để bé lớn dùng tiếp". Mũ rộng không giữ được ở đúng vị trí khi xảy ra va chạm.

## Chưa chắc size?
Gọi xưởng theo số **0782.088.333** hoặc nhắn Zalo, kèm số đo vòng đầu của bạn và kiểu mũ muốn chọn. Xem thêm [cẩm nang chọn mũ bảo hiểm](/blog/cam-nang-mu-bao-hiem).`,
    faqs: [
      { q: "Vòng đầu 57cm nên chọn size M hay L?", a: "57cm là ngưỡng đầu của size L theo bảng tham khảo. Bạn nên đội thử: nếu mũ L hơi rộng, thử size M; nếu M làm đau thái dương, chọn L." },
      { q: "Mũ mới hơi chặt có sao không?", a: "Lớp lót mũ sẽ ôm hơn sau vài ngày đội. Nhưng nếu đau nhức hoặc ép mạnh ở một điểm thì mũ đang quá nhỏ, nên đổi size." },
      { q: "Mua online thì chọn size thế nào?", a: "Đo vòng đầu theo hướng dẫn rồi đối chiếu bảng size, hoặc gửi số đo cho xưởng qua Zalo để được tư vấn." },
    ],
  },
  {
    oldSlug: "cach-kiem-tra-tem-cr-that-gia",
    slug: "cach-kiem-tra-tem-cr-that-gia",
    title: "Cách kiểm tra tem CR và nhận biết mũ bảo hiểm không đạt chuẩn",
    isPillar: false,
    category: "An toàn & chứng nhận",
    tldr: "Mũ dành cho người đi xe máy phải có dấu hợp quy CR và thông tin nhà sản xuất rõ ràng. Hãy xem tem, cầm thử vỏ và xốp, rồi hỏi nơi bán về chứng nhận hợp quy trước khi mua.",
    coverImage: "/images/helmet-34.jpg",
    metaTitle: "Cách kiểm tra tem CR và nhận biết mũ bảo hiểm không đạt chuẩn",
    metaDescription: "Hướng dẫn kiểm tra tem hợp quy CR, vỏ, xốp EPS và quai khi mua mũ bảo hiểm để tránh mua phải mũ thời trang không bảo vệ được đầu.",
    content: `## Tem CR là gì
CR là dấu hợp quy. Với mũ bảo hiểm cho người đi mô tô, xe máy, sản phẩm phải đạt quy chuẩn kỹ thuật quốc gia QCVN 2:2021/BKHCN và gắn dấu hợp quy này. Tem là cách nhanh nhất để người mua nhận ra mũ đã qua đánh giá hợp quy hay chưa.

## Bước 1: Xem tem và thông tin trên mũ
- Dấu CR in rõ, mép sắc nét, không nhòe, không lệch.
- Có thông tin nhà sản xuất hoặc nhập khẩu và thông tin kiểu mũ.
- Tem dán chắc, không bong ở mép chỉ sau một lần cào nhẹ.
- Nên đối chiếu thêm giấy chứng nhận hợp quy của lô hàng khi mua số lượng lớn.

## Bước 2: Cầm vỏ mũ
- Ấn nhẹ hai bên thành mũ: vỏ tốt có độ cứng đều, không ọp ẹp.
- Bề mặt sơn đều, mép vỏ gọn, không có ba via hay vết nứt.
- Mũ quá nhẹ bất thường so với các mũ cùng kiểu là dấu hiệu cần cẩn thận.

## Bước 3: Nhìn lớp xốp và quai
- **Xốp EPS:** nhìn vào bên trong, xốp phải dày và liền khối, ấn vào thấy chắc. Xốp mỏng hoặc bở thì không hấp thụ được va đập.
- **Quai:** vải quai bền, đường may chắc, khóa cài vào ra dứt khoát.
- **Lớp lót:** may gọn, không bung chỉ.

## Dấu hiệu nên cân nhắc lại
- Giá thấp bất thường so với các mũ cùng chất liệu.
- Không có tem hoặc tem in mờ, thiếu thông tin.
- Nơi bán không trả lời được về nguồn gốc và chứng nhận.

## Mua ở đâu cho yên tâm
Ưu tiên nơi bán công khai thông tin nhà sản xuất, cho xem tem và cho đổi size. Mũ được sản xuất tại xưởng Vinhomes Grand Park, Long Bình và dán tem hợp quy CR. Bạn có thể xem tại [danh mục mũ bảo hiểm](/mu-bao-hiem) hoặc ghé xưởng để cầm mẫu thực tế.

Xem thêm [cẩm nang chọn mũ bảo hiểm](/blog/cam-nang-mu-bao-hiem).`,
    faqs: [
      { q: "Mũ không có tem CR có bị xử phạt không?", a: "Người đi xe máy cần đội mũ đạt quy chuẩn và cài quai đúng cách. Mũ không đạt quy chuẩn có thể bị xử lý theo quy định giao thông hiện hành. Bạn nên kiểm tra văn bản mới nhất khi cần mức phạt cụ thể." },
      { q: "Tem CR có thể bị làm giả không?", a: "Tem có thể bị làm giả, nên đừng chỉ nhìn tem. Hãy kiểm tra thêm vỏ, xốp, quai và hỏi nơi bán về chứng nhận hợp quy." },
      { q: "Mũ thời trang có đội được không?", a: "Mũ thời trang không có chứng nhận không được bảo đảm khả năng chịu va đập. Với xe máy, bạn nên dùng mũ đạt chuẩn có tem CR." },
    ],
  },
  {
    oldSlug: "kiem-nghiem-do-ben-500-gio-mu-asama",
    slug: "cach-bao-quan-mu-bao-hiem",
    title: "Cách bảo quản mũ bảo hiểm để dùng bền và an toàn",
    isPillar: false,
    category: "Sử dụng & bảo quản",
    tldr: "Tránh nắng gắt, tránh hóa chất mạnh và tránh va đập khi cất. Vệ sinh bằng nước xà phòng loãng, phơi nơi thoáng, và thay mũ sau va chạm mạnh hoặc khi xốp đã cũ.",
    coverImage: "/images/helmet-fullface.jpg",
    metaTitle: "Cách bảo quản mũ bảo hiểm để dùng bền và an toàn",
    metaDescription: "Hướng dẫn vệ sinh, cất giữ và biết khi nào cần thay mũ bảo hiểm để mũ giữ được khả năng bảo vệ lâu dài.",
    content: `## Vì sao cần bảo quản đúng
Mũ bảo hiểm có vỏ nhựa và lớp xốp bên trong. Nhiệt, hóa chất và va đập có thể làm các lớp này xuống cấp mà bạn khó nhìn thấy bằng mắt thường.

## Vệ sinh mũ
1. Tháo phần có thể tháo (miếng lót, kính) nếu mũ cho phép.
2. Lau vỏ bằng khăn mềm và nước xà phòng loãng.
3. Lau lớp lót bằng khăn ẩm, vắt kỹ. Không ngâm cả mũ vào nước.
4. Phơi nơi thoáng gió, tránh nắng gắt.

Không dùng xăng, cồn mạnh, dung môi hay chất tẩy mạnh vì có thể làm hỏng vỏ nhựa, lớp sơn và xốp.

## Cất giữ
- Không để mũ trong cốp xe hoặc trên yên xe dưới nắng lâu.
- Treo hoặc đặt mũ nơi khô ráo, thoáng, tránh để vật nặng đè lên.
- Không treo mũ bằng quai lên móc nhỏ nhiều ngày vì quai dễ giãn.
- Với mũ có kính, tránh để kính chạm vật cứng để không xước.

## Bảo vệ kính
Kính nên lau bằng khăn mềm và nước sạch. Không dùng giấy khô hoặc vải thô để chà vì dễ xước. Kính xước nhiều làm giảm tầm nhìn, nhất là khi đi buổi tối, nên thay khi cần.

## Khi nào nên thay mũ
- Mũ từng chịu va đập mạnh, kể cả khi bên ngoài nhìn vẫn nguyên.
- Vỏ nứt, sơn bong rộp, xốp bở hoặc lõm.
- Quai sờn, khóa cài lỏng hoặc hỏng.
- Dùng đã nhiều năm. Khuyến nghị phổ biến là khoảng 3–5 năm vì xốp lão hóa theo thời gian.

## Một số điều không nên làm
- Không tự dán nhiều decal dày hoặc sơn lại bằng sơn lạ. Dung môi trong sơn có thể làm hỏng nhựa.
- Không khoan lỗ gắn phụ kiện lên vỏ.
- Không dùng mũ cũ của người khác chưa rõ lịch sử.

Nếu bạn cần mũ mới, xem [danh mục mũ bảo hiểm](/mu-bao-hiem), hoặc đọc [cẩm nang chọn mũ bảo hiểm](/blog/cam-nang-mu-bao-hiem).`,
    faqs: [
      { q: "Mũ nhựa ABS để trong cốp xe có sao không?", a: "Nên tránh. Dù nhựa ABS chịu nhiệt khá tốt, cốp xe dưới nắng gắt có thể rất nóng, ảnh hưởng đến lớp xốp, keo và quai về lâu dài." },
      { q: "Có giặt mũ bằng máy giặt được không?", a: "Không nên. Hãy tháo phần lót nếu có thể và vệ sinh bằng tay với nước xà phòng loãng." },
      { q: "Mũ rơi xuống đất có cần thay không?", a: "Rơi nhẹ từ độ cao thấp thường chưa sao, nhưng cần kiểm tra vỏ và xốp. Nếu thấy nứt, móp hoặc từng va chạm mạnh khi đang đội thì nên thay mũ mới." },
    ],
  },
];
