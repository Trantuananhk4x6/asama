/**
 * Trang khu vực Đồng Nai. Không có số liệu, dự án hay cam kết giao hàng chưa có nguồn.
 * Địa chỉ nhận hàng là xưởng sản xuất Mũ Bảo Hiểm Đồng Nai (địa chỉ thật); khu vực phục vụ là Đồng Nai.
 */
export const HOTLINE = "0782.088.333";
const CITY = "Đồng Nai";
const ADDRESS = "Giao từ xưởng (Vinhomes Grand Park, Long Bình, TP.HCM) đến tận nơi tại Đồng Nai";
const DELIVERY = "Thời gian và phí giao được xác nhận khi đặt hàng. Gọi hoặc nhắn Zalo để chốt.";

type Row = { slug: string; where: string; areas: string; angle: string; faqExtra: { q: string; a: string } };

export const ROWS: Row[] = [
  {
    slug: "bien-hoa", where: "Biên Hòa",
    areas: "Hố Nai, Tam Hiệp, Long Bình, Trảng Dài, KCN Biên Hòa 1, KCN Biên Hòa 2, KCN Amata",
    angle: "Biên Hòa là nơi đông người đi làm bằng xe máy giữa các khu dân cư và khu công nghiệp. Mũ đội hằng ngày cần nhẹ, thoáng và đúng size để đội được lâu.",
    faqExtra: { q: "Công ty ở Biên Hòa đặt mũ cho công nhân thì làm thế nào?", a: "Bạn gửi số lượng, kiểu mũ mong muốn và màu qua Zalo hoặc form liên hệ. Xưởng tư vấn kiểu mũ phù hợp và báo giá, thời gian sản xuất theo đơn." },
  },
  {
    slug: "long-thanh", where: "Long Thành",
    areas: "Thị trấn Long Thành, KCN Long Thành, khu vực quanh Quốc lộ 51 và đường đi sân bay",
    angle: "Khu vực Long Thành có nhiều tuyến Quốc lộ 51 và đường nối, xe chạy nhanh hơn trong phố. Người hay đi quãng dài nên cân nhắc mũ 3/4 hoặc fullface thay vì nửa đầu.",
    faqExtra: { q: "Đi đường dài Quốc lộ 51 nên chọn mũ loại nào?", a: "Mũ fullface hoặc 3/4 che nhiều hơn mũ nửa đầu. Bài chọn mũ trong cẩm nang giải thích khác biệt từng kiểu; bạn cũng có thể hỏi xưởng qua Zalo." },
  },
  {
    slug: "nhon-trach", where: "Nhơn Trạch",
    areas: "Các KCN Nhơn Trạch, khu dân cư quanh Phú Hội, Long Tân và Hiệp Phước",
    angle: "Nhơn Trạch có nhiều khu công nghiệp và công nhân đi làm bằng xe máy mỗi ngày. Mũ đồng bộ cho nhân viên giúp dễ nhận diện và đảm bảo mọi người đều đội mũ đạt chuẩn.",
    faqExtra: { q: "Có thể in tên công ty lên mũ cho nhân viên không?", a: "Có. Xưởng nhận in theo yêu cầu cho doanh nghiệp. Bạn gửi logo, màu và số lượng, xưởng tư vấn cách in phù hợp và báo thời gian làm." },
  },
  {
    slug: "trang-bom", where: "Trảng Bom",
    areas: "Thị trấn Trảng Bom, KCN Giang Điền, KCN Sông Mây, khu vực Quốc lộ 1 và Quốc lộ 20",
    angle: "Trảng Bom nằm trên trục Quốc lộ 1 và Quốc lộ 20, nhiều xe tải lớn. Mũ chắc chắn, quai cài đúng cách và đúng size quan trọng hơn kiểu dáng.",
    faqExtra: { q: "Làm sao biết mũ có tem CR thật?", a: "Xem hướng dẫn trong bài kiểm tra tem CR trên cẩm nang, hoặc gửi ảnh tem cho xưởng để được hướng dẫn." },
  },
  {
    slug: "long-khanh", where: "Long Khánh",
    areas: "Các phường và xã thuộc TP. Long Khánh và vùng lân cận",
    angle: "Gia đình ở Long Khánh thường cần mũ cho nhiều người trong nhà, kể cả trẻ em đi học. Mũ trẻ em cần đúng vòng đầu, không nên cho trẻ đội mũ người lớn.",
    faqExtra: { q: "Mua mũ cho bé thì chọn size thế nào?", a: "Đo vòng đầu của bé theo hướng dẫn trong bài chọn size, rồi chọn mũ trẻ em tương ứng. Cần tư vấn thêm thì nhắn Zalo cho xưởng." },
  },
  {
    slug: "vinh-cuu", where: "Vĩnh Cửu",
    areas: "Thị trấn Vĩnh An và các xã thuộc Vĩnh Cửu",
    angle: "Khu vực Vĩnh Cửu có nhiều tuyến đường tỉnh và đường liên xã. Người đi thường xuyên nên chọn mũ chắc, quai cài tốt và đúng size để mũ không xoay khi chạy.",
    faqExtra: { q: "Mua mũ có cần ra tận xưởng không?", a: "Không bắt buộc. Bạn đặt qua website, Zalo hoặc điện thoại, xưởng xác nhận và giao đến nơi. Ai muốn xem mẫu thật có thể hẹn trước với xưởng." },
  },
  {
    slug: "thong-nhat", where: "Thống Nhất",
    areas: "Các xã thuộc Thống Nhất, khu vực Quốc lộ 20 và Gia Kiệm",
    angle: "Nhiều hộ gia đình, quán xá và đơn vị nhỏ ở Thống Nhất cần mua mũ với số lượng vừa phải. Xưởng nhận cả đơn lẻ lẫn đơn nhiều chiếc.",
    faqExtra: { q: "Mua ít chiếc có được không?", a: "Được. Bạn có thể mua lẻ qua website hoặc nhắn Zalo cho xưởng. Đơn in theo yêu cầu thì xưởng sẽ báo điều kiện cụ thể khi tư vấn." },
  },
  {
    slug: "xuan-loc", where: "Xuân Lộc",
    areas: "Thị trấn Gia Ray và các xã thuộc Xuân Lộc",
    angle: "Ở Xuân Lộc, nhiều người đi xe máy giữa nhà, vườn và chợ, nắng gắt quanh năm. Mũ có kính âm giúp che nắng và bụi khi đi đường.",
    faqExtra: { q: "Mũ kính âm có hợp đi nắng không?", a: "Kính âm kéo xuống giúp che nắng và bụi. Bạn xem các mẫu kính âm trên website hoặc hỏi xưởng để chọn mẫu hợp ý." },
  },
];

export function localPageFields(r: Row) {
  const tldr = `Mua mũ bảo hiểm tại ${r.where}, ${CITY}: mũ nhựa ABS nguyên sinh, tem CR chuẩn QCVN 2:2021, do xưởng sản xuất và giao đến tận nơi. Gọi ${HOTLINE} hoặc nhắn Zalo để được tư vấn kiểu mũ, size và thời gian giao.`;
  const content = `${r.angle}\n\nMũ trên website do xưởng sản xuất: vỏ nhựa ABS nguyên sinh, lớp xốp EPS bên trong, dán tem hợp quy CR theo quy chuẩn QCVN 2:2021/BKHCN. Khách tại ${r.where} có thể mua lẻ, hoặc đặt số lượng cho doanh nghiệp, trường học, đội nhóm.\n\nBạn chưa biết chọn kiểu nào? Hãy đọc cẩm nang chọn mũ và cách chọn size trên website, rồi nhắn Zalo cho xưởng. Xưởng xác nhận giá, thời gian và phí giao đến ${r.where} trước khi bạn thanh toán.`;
  const faqs = [
    { q: `Tôi ở ${r.where} thì đặt mũ như thế nào?`, a: `Bạn chọn mẫu trên website, hoặc gọi ${HOTLINE} và nhắn Zalo, cho xưởng biết kiểu mũ, size và số lượng. Xưởng xác nhận giá, thời gian giao và phí giao trước khi bạn thanh toán.` },
    { q: "Tôi chưa biết chọn size nào?", a: "Đo vòng đầu theo hướng dẫn trong bài chọn size trên cẩm nang, hoặc gửi số đo cho xưởng để được tư vấn." },
    r.faqExtra,
  ];
  return {
    districtName: r.where, city: CITY,
    headline: `Mua mũ bảo hiểm tại ${r.where}, Đồng Nai`,
    address: ADDRESS, deliveryTime: DELIVERY, serviceAreas: r.areas, localCaseStudy: "",
    tldr, content, faqsJson: JSON.stringify(faqs),
    metaTitle: `Mũ bảo hiểm tại ${r.where}, Đồng Nai`,
    metaDescription: `Mua mũ bảo hiểm tại ${r.where}, Đồng Nai: nhựa ABS nguyên sinh, tem CR chuẩn QCVN 2:2021, nhận in theo yêu cầu cho doanh nghiệp. Gọi ${HOTLINE}.`,
  };
}
