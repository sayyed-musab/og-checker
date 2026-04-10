import type { OGData } from "@/types/og";
import Image from "next/image";

interface Props {
  og: OGData;
  domain: string;
  resolvedImageUrl: string | null;
}

function truncate(str: string | null, max: number): string {
  if (!str) return "";
  return str.length > max ? str.slice(0, max).trimEnd() + "..." : str;
}

export default function TwitterCard({ og, domain, resolvedImageUrl }: Props) {
  const title = og.twitterTitle || og.title || og.htmlTitle || "No title found";
  const description =
    og.twitterDescription || og.description || og.metaDescription || "";
  const image = og.twitterImage || resolvedImageUrl;
  const isLargeCard =
    !og.twitterCard || og.twitterCard === "summary_large_image";

  return (
    <div className="flex flex-col gap-2 mx-auto">
      <div className="flex items-center gap-2">
        <Image src={"/social-icons/x.svg"} width={20} height={20} alt="X" />
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
          X / Twitter
        </p>
      </div>

      <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white max-w-125">
        {/* Image */}
        {image && isLargeCard ? (
          <div className="w-full aspect-[1.91/1] bg-gray-100 overflow-hidden">
            <img
              src={image}
              alt="OG preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                if (target.parentElement) {
                  target.parentElement.innerHTML =
                    '<div class="w-full h-full flex items-center justify-center"><p class="text-xs text-gray-400">Image failed to load</p></div>';
                }
              }}
            />
          </div>
        ) : (
          <div className="w-full aspect-[1.91/1] bg-gray-100 flex items-center justify-center">
            <p className="text-xs text-gray-400">No image</p>
          </div>
        )}

        {/* Body */}
        <div className="px-3 py-2 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-0.5">{domain}</p>
          <p className="text-sm font-semibold text-gray-900 leading-snug">
            {truncate(title, 70)}
          </p>
          {description && (
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">
              {truncate(description, 125)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
