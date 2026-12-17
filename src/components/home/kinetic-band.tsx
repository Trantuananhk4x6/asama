import { Ticker } from "@/components/ui/reveal";

const PROMISES = ["Giao mũ toàn quốc", "Đồng hành cùng doanh nghiệp", "Tem CR chuẩn QCVN", "In logo theo yêu cầu"];

/** Dải cam kết chạy ngang, nền giấy để nối êm từ hero xuống nội dung. */
export function KineticBand() {
  return (
    <div className="border-b border-ink/15 bg-paper text-ink">
      <Ticker items={PROMISES} className="display-xl py-5 text-[clamp(1.7rem,3.2vw,2.8rem)] leading-[1.3]!" />
    </div>
  );
}
