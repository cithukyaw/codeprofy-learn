import { formatPrice, hasClassDiscount } from "@/lib/formatter.utils";

type ClassPriceProps = {
  price: bigint;
  discountPrice?: bigint | null;
  className?: string;
  originalClassName?: string;
  discountedClassName?: string;
};

export default function ClassPrice({
  price,
  discountPrice,
  className = "",
  originalClassName = "line-through text-slate-400",
  discountedClassName = "",
}: ClassPriceProps) {
  if (hasClassDiscount(price, discountPrice)) {
    return (
      <span className={className}>
        <span className={originalClassName}>{formatPrice(price)}</span>
        <span className={discountedClassName || "ml-2"}>{formatPrice(discountPrice)}</span>
      </span>
    );
  }

  return <span className={className}>{formatPrice(price)}</span>;
}
