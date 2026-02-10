"use client";

import Image from "next/image";
import Link from "next/link";

interface RecipeCardProps {
  id: string;
  title: string;
  imageUrl?: string | null;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  tags: string[];
  onSave?: () => void;
  showSaveButton?: boolean;
  onAddToPlan?: () => void;
}

export default function RecipeCard({
  id,
  title,
  imageUrl,
  prepTimeMinutes,
  cookTimeMinutes,
  servings,
  tags,
  onSave,
  showSaveButton,
  onAddToPlan,
}: RecipeCardProps) {
  const totalTime = prepTimeMinutes + cookTimeMinutes;

  return (
    <div className="card-interactive group animate-fade-in flex flex-col">
      <Link href={`/recipes/${id}`} className="flex-1">
        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-300">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
        <div className="p-3.5">
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
            {title}
          </h3>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
            {totalTime > 0 && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {totalTime}m
              </span>
            )}
            {servings > 0 && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                {servings}
              </span>
            )}
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="badge text-2xs">
                  {tag}
                </span>
              ))}
              {tags.length > 2 && (
                <span className="text-2xs text-gray-400">+{tags.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </Link>
      {(showSaveButton || onAddToPlan) && (
        <div className="px-3.5 pb-3.5 flex gap-2 mt-auto">
          {showSaveButton && onSave && (
            <button onClick={onSave} className="btn-primary text-xs flex-1 !py-2">
              Save
            </button>
          )}
          {onAddToPlan && (
            <button onClick={onAddToPlan} className="btn-secondary text-xs flex-1 !py-2">
              Add to Plan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
