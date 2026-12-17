# Nón Bảo Hiểm Đồng Nai — cấu trúc website, menu, SEO

Website vệ tinh theo khu vực: thu hút người tìm mũ bảo hiểm tại Đồng Nai, rồi đưa họ tới **form / Zalo / điện thoại** của xưởng ASAMA Helmet hoặc nút **đặt hàng** trên website.

## 1. Nguyên tắc
- Một website = một khu vực (ví dụ Đồng Nai). Nhân bản sang khu vực khác bằng cách đổi `SITE_CONFIG`, `src/db/local-pages-content.ts`, `src/db/posts-extra.ts` và tên miền.
- Mỗi trang chỉ phục vụ **một ý định tìm kiếm**, có H1 riêng, title/description riêng, canonical riêng.
- Nội dung phải thật: không bịa số liệu, dự án, khách hàng, đánh giá, địa chỉ. Chưa có thì không viết.
- Mọi liên hệ (hotline, Zalo, form, đơn hàng) chuyển về xưởng ASAMA. Footer và trang `/gioi-thieu` nói rõ ai sản xuất.

## 2. Cấu trúc URL (kim tự tháp, tối đa 3 cấp)
```
/                                     Trang chủ: từ khóa thương hiệu "nón bảo hiểm Đồng Nai"
├─ /mu-bao-hiem                       Danh mục tổng
│  ├─ /mu-bao-hiem/kinh-am            Danh mục: mũ kính âm
│  ├─ /mu-bao-hiem/nua-dau            Danh mục: mũ nửa đầu
│  ├─ /mu-bao-hiem/ba-phan-tu         Danh mục: mũ 3/4
│  ├─ /mu-bao-hiem/fullface           Danh mục: mũ fullface
│  ├─ /mu-bao-hiem/tre-em             Danh mục: mũ trẻ em
│  ├─ /mu-bao-hiem/in-logo            Mũ in theo yêu cầu cho doanh nghiệp
│  ├─ /mu-bao-hiem/phu-kien           Phụ kiện kính
│  └─ /mu-bao-hiem/{danh-muc}/{sp}    Trang sản phẩm (có nút mua, schema Product)
├─ /khu-vuc                           Trang tổng các khu vực
│  └─ /khu-vuc/{bien-hoa|long-thanh|nhon-trach|trang-bom|long-khanh|vinh-cuu|thong-nhat|xuan-loc}
├─ /blog                              Cẩm nang (trụ cột + bài vệ tinh)
│  └─ /blog/{slug}
├─ /lien-he                           Form + Zalo + hotline
├─ /gioi-thieu                        Minh bạch: website này và xưởng ASAMA
├─ /sitemap.xml  /robots.txt  /llms.txt  /llms-full.txt
└─ /admin  (noindex)                  Đăng bài, xem đơn / form
```

## 3. Cấu trúc menu
**Thanh trên:** Nhận in theo yêu cầu cho doanh nghiệp · Giao tận nơi tại Đồng Nai · Hotline
**Menu chính**
| Mục | Kiểu | Trỏ tới |
|---|---|---|
| Mũ bảo hiểm | Mega menu | 6 danh mục kèm ảnh |
| Khu vực Đồng Nai | Dropdown | Biên Hòa, Long Thành, Nhơn Trạch, Trảng Bom, Long Khánh, Xem tất cả |
| Doanh nghiệp | Dropdown | Nhận in theo yêu cầu, Mũ quà tặng, Mũ trường học |
| Cẩm nang | Link | `/blog` |
| Hỗ trợ | Dropdown | Chọn size, Kiểm tra tem CR, Liên hệ, Giới thiệu |
| (nút) | CTA | Hotline, Giỏ hàng, nút nổi "Tư vấn nhanh" |

**Chân trang:** Sản phẩm · Doanh nghiệp · Kiến thức · Khu vực Đồng Nai · Liên hệ. Có khối CTA + form xin tư vấn ở mọi trang.

## 4. Bản đồ từ khóa → trang
| Ý định tìm kiếm | Trang đích | Loại |
|---|---|---|
| nón bảo hiểm đồng nai, mũ bảo hiểm đồng nai | `/` | Thương hiệu + vùng |
| mũ bảo hiểm biên hòa / long thành / nhơn trạch / trảng bom… | `/khu-vuc/{slug}` | Local (mỗi nơi 1 trang) |
| mũ bảo hiểm kính âm / nửa đầu / 3/4 / fullface / trẻ em | `/mu-bao-hiem/{danh-muc}` | Thương mại |
| tên mẫu mũ | `/mu-bao-hiem/{danh-muc}/{sp}` | Sản phẩm |
| mũ bảo hiểm in logo / theo yêu cầu cho công ty | `/mu-bao-hiem/in-logo`, bài "đặt mũ in theo yêu cầu" | Doanh nghiệp (B2B) |
| mua mũ bảo hiểm ở đâu / cần chú ý gì | `/blog/mua-mu-bao-hiem-o-dong-nai` | Thông tin → chuyển đổi |
| mũ cho công nhân khu công nghiệp | `/blog/mu-bao-hiem-cho-cong-nhan-khu-cong-nghiep` | B2B |
| mũ cho bé đi học | `/blog/mu-bao-hiem-cho-be-di-hoc` | Gia đình |
| đi đường dài nên đội mũ nào | `/blog/mu-bao-hiem-di-duong-dai-quoc-lo` | Tư vấn |
| cách chọn size / kiểm tra tem CR | `/blog/cach-chon-size-…`, `/blog/cach-kiem-tra-tem-cr-…` | AEO (trả lời nhanh) |
| liên hệ, số điện thoại | `/lien-he` | Điều hướng |

**Quy tắc liên kết nội bộ:** bài viết → danh mục/sản phẩm + trang khu vực; trang khu vực → bài viết + khu vực lân cận + sản phẩm; danh mục → bài chọn size / tem CR. Mọi trang đều có đường dẫn tới `/lien-he`.

## 5. Checklist chuẩn
**SEO kỹ thuật:** canonical từng trang · title ≤ 60–65 ký tự · description ≤ 155 · một H1/trang · sitemap tự cập nhật · robots chặn `/admin`, `/api` · ISR 5 phút (nhanh) · ảnh có alt · Lighthouse SEO 100.
**AEO (trả lời trực tiếp):** mỗi bài có "Tóm tắt nhanh" ngay đầu, mục lục, câu hỏi thường gặp dạng hỏi–đáp ngắn · `speakable`.
**GEO (AI trích dẫn):** `llms.txt`, `llms-full.txt`, cho phép GPTBot / ClaudeBot / PerplexityBot · schema Organization, WebSite, BlogPosting, FAQPage, BreadcrumbList, Service (trang khu vực), Product · thông tin nhà cung cấp rõ ràng.
**CRO:** form 2 trường ở mọi trang (chân trang), form đầy đủ ở `/lien-he` và từng trang khu vực · nút Zalo/điện thoại nổi · CTA giữa bài và cuối bài · nút mua trên trang sản phẩm.
**Không làm:** đánh giá/sao giả, địa chỉ cửa hàng giả tại Đồng Nai, cam kết giao hàng hoặc bảo hành chưa được xưởng xác nhận, nội dung trùng lặp giữa các trang khu vực.

## 6. Dòng chảy khách hàng và dữ liệu
Form / đơn hàng → `POST /api/orders` → lưu DB (xem ở `/admin`) → **chuyển tiếp tới ASAMA** qua `ASAMA_LEAD_WEBHOOK_URL` (nếu cấu hình) → xưởng gọi lại khách.

## 7. Cấu trúc thư mục
```
src/
├─ app/
│  ├─ layout.tsx                 html, JSON-LD Organization + WebSite
│  ├─ (store)/                   mọi trang bán hàng (navbar, footer, nút nổi)
│  │  ├─ page.tsx                trang chủ
│  │  ├─ mu-bao-hiem/…           danh mục, sản phẩm
│  │  ├─ khu-vuc/ , khu-vuc/[slug]
│  │  ├─ blog/ , blog/[slug]
│  │  ├─ lien-he/ , gioi-thieu/
│  ├─ admin/                     đăng nhập + bảng điều khiển (noindex)
│  ├─ api/{orders,cms/posts,admin/auth}
│  ├─ sitemap.ts robots.ts llms*.txt icon.png favicon.ico
├─ components/{layout,home,product,contact,seo,ui,admin}
├─ db/ schema.ts index.ts seed-data.ts local-pages-content.ts posts-content.ts posts-extra.ts apply-content.ts
├─ lib/ site-config.ts schema-jsonld.ts security.ts rate-limit.ts lead-forward.ts
public/images/{banners,studio,…}
docs/SITE-STRUCTURE.md
```

## 8. Việc cần làm trước khi chạy thật
1. Đặt tên miền, gán `NEXT_PUBLIC_SITE_URL`.
2. Tạo cơ sở dữ liệu Turso riêng cho website này, gán `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` (không dùng chung DB của ASAMA).
3. Gán `ADMIN_API_KEY` (mật khẩu dài), `ADMIN_SESSION_SECRET`.
4. Gán `ASAMA_LEAD_WEBHOOK_URL` (+ token) để form chuyển về ASAMA.
5. Nhập sản phẩm thật và giá thật, rồi bật `showPriceInSchema` trong `site-config.ts`.
6. Gửi `sitemap.xml` lên Google Search Console, tạo Google Business Profile chỉ khi có địa điểm thật tại Đồng Nai.
